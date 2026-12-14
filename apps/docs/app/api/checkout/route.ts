import { NextRequest, NextResponse } from "next/server";
import {
  attachOrderPaymentId,
  createOrder,
  fulfillOrder,
} from "../../../lib/license-store";
import { TEMPLATES } from "../../data/templates";

const PRICE_USD = 39;
const PRICE_RUB = 3850;
const PLATEGA_TIMEOUT_MS = 12_000;

function extractGatewayError(
  data: Record<string, unknown> | null,
  status: number,
): string {
  if (data) {
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail.trim();
    }
    if (typeof data.title === "string" && data.title.trim()) {
      return data.title.trim();
    }
  }
  return `Failed to initialize payment gateway (HTTP ${status}).`;
}

async function requestPlategaTransaction(
  url: string,
  merchantId: string,
  secret: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  const maxAttempts = 2;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-MerchantId": merchantId,
          "X-Secret": secret,
        },
        signal: AbortSignal.timeout(PLATEGA_TIMEOUT_MS),
        body: JSON.stringify(payload),
      });

      const isTransientGatewayError =
        response.status === 502 ||
        response.status === 503 ||
        response.status === 504;

      if (!isTransientGatewayError || attempt === maxAttempts) {
        return response;
      }
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) {
        throw err;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 450));
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Payment gateway network unreachable.");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: unknown;
      currency?: unknown;
      amount?: unknown;
    };
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const requestedCurrency = body.currency === "RUB" ? "RUB" : "USD";
    const expectedAmount = requestedCurrency === "RUB" ? PRICE_RUB : PRICE_USD;

    if (
      body.amount !== undefined &&
      (typeof body.amount !== "number" ||
        !Number.isFinite(body.amount) ||
        body.amount !== expectedAmount)
    ) {
      return NextResponse.json(
        { error: "Invalid payment amount." },
        { status: 400 },
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required for license delivery." },
        { status: 400 },
      );
    }

    const plategaMerchantId = process.env.PLATEGA_MERCHANT_ID?.trim();
    const plategaSecret = (
      process.env.PLATEGA_SECRET_KEY || process.env.PLATEGA_SECRET
    )?.trim();
    const plategaApiUrl = (
      process.env.PLATEGA_API_URL ||
      "https://app.platega.io/v2/transaction/process"
    ).trim();

    if (
      (!plategaSecret || !plategaMerchantId) &&
      process.env.NODE_ENV === "production"
    ) {
      return NextResponse.json(
        { error: "Payment gateway is not configured." },
        { status: 503 },
      );
    }

    const order = await createOrder({
      customerEmail: email,
      amount: expectedAmount,
      currency: requestedCurrency,
      provider: plategaSecret && plategaMerchantId ? "platega" : "test",
    });

    const host = req.headers.get("host") || "localhost:3000";
    const protocol = req.headers.get("x-forwarded-proto") || "http";
    const siteBaseUrl =
      process.env.NODE_ENV === "development"
        ? `${protocol}://${host}`
        : (
            process.env.NEXT_PUBLIC_SITE_URL || "https://www.nexoreui.com"
          ).replace(/\/$/, "");
    const returnUrl = `${siteBaseUrl}/checkout/success?order_id=${order.orderId}`;
    const failedUrl = `${siteBaseUrl}/pricing?canceled=true`;
    const templatesCount = TEMPLATES.length;

    if (plategaSecret && plategaMerchantId) {
      try {
        const plategaRes = await requestPlategaTransaction(
          plategaApiUrl,
          plategaMerchantId,
          plategaSecret,
          {
            paymentDetails: {
              amount: expectedAmount,
              currency: requestedCurrency,
            },
            description: `NexoreUI Pro Lifetime Access (${templatesCount} Templates, Unlimited Make Exports, 2 Invites)`,
            return: returnUrl,
            failedUrl,
            payload: order.orderId,
          },
        );

        const rawText = await plategaRes.text().catch(() => "");
        let plategaData: Record<string, unknown> | null = null;
        if (rawText) {
          try {
            plategaData = JSON.parse(rawText) as Record<string, unknown>;
          } catch {
            plategaData = null;
          }
        }

        const checkoutUrl =
          plategaData?.url ||
          plategaData?.redirect ||
          plategaData?.redirectUrl ||
          plategaData?.paymentUrl ||
          plategaData?.checkoutUrl ||
          plategaData?.link;

        const transactionId =
          typeof plategaData?.transactionId === "string"
            ? plategaData.transactionId
            : typeof plategaData?.id === "string"
              ? plategaData.id
              : undefined;

        if (
          plategaRes.ok &&
          typeof checkoutUrl === "string" &&
          checkoutUrl.length > 0
        ) {
          if (transactionId) {
            await attachOrderPaymentId(order.orderId, transactionId);
          }

          return NextResponse.json({
            success: true,
            orderId: order.orderId,
            checkoutUrl,
          });
        }

        const gatewayMessage = extractGatewayError(
          plategaData,
          plategaRes.status,
        );
        console.error("[NexoreUI Checkout] Platega rejected transaction:", {
          status: plategaRes.status,
          orderId: order.orderId,
          currency: requestedCurrency,
          message: gatewayMessage,
        });
        return NextResponse.json({ error: gatewayMessage }, { status: 502 });
      } catch (gatewayErr) {
        console.error(
          "[NexoreUI Checkout] Platega request failed:",
          gatewayErr,
        );
        return NextResponse.json(
          { error: "Payment gateway temporarily unavailable. Please try again." },
          { status: 502 },
        );
      }
    }

    const fulfilled = await fulfillOrder(order.orderId);
    return NextResponse.json({
      success: true,
      testMode: true,
      orderId: order.orderId,
      checkoutUrl: returnUrl,
      licenseKey: fulfilled?.license.licenseKey,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
