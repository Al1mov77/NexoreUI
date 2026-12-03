import { NextRequest, NextResponse } from "next/server";
import { createOrder, fulfillOrder } from "../../../lib/license-store";

const PRICE_USD = 39;
const PRICE_RUB = 3850;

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

    const plategaMerchantId = process.env.PLATEGA_MERCHANT_ID;
    const plategaSecret =
      process.env.PLATEGA_SECRET_KEY || process.env.PLATEGA_SECRET;
    const plategaApiUrl =
      process.env.PLATEGA_API_URL ||
      "https://app.platega.io/v2/transaction/process";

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

    if (plategaSecret && plategaMerchantId) {
      try {
        const plategaRes = await fetch(plategaApiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-MerchantId": plategaMerchantId,
            "X-Secret": plategaSecret,
          },
          body: JSON.stringify({
            paymentDetails: {
              amount: expectedAmount,
              currency: requestedCurrency,
            },
            description:
              "NexoreUI Pro Lifetime Access (32+ Templates, Unlimited Make Exports, 2 Invites)",
            return: returnUrl,
            failedUrl,
            payload: order.orderId,
          }),
        });

        const plategaData = (await plategaRes.json()) as Record<
          string,
          unknown
        >;
        const checkoutUrl =
          plategaData.redirectUrl ||
          plategaData.url ||
          plategaData.paymentUrl ||
          plategaData.checkoutUrl ||
          plategaData.link;

        if (
          plategaRes.ok &&
          typeof checkoutUrl === "string" &&
          checkoutUrl.length > 0
        ) {
          return NextResponse.json({
            success: true,
            orderId: order.orderId,
            checkoutUrl,
          });
        }

        const gatewayMessage =
          typeof plategaData.message === "string"
            ? plategaData.message
            : "Failed to initialize payment gateway.";
        return NextResponse.json({ error: gatewayMessage }, { status: 502 });
      } catch {
        return NextResponse.json(
          { error: "Payment gateway network unreachable." },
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
