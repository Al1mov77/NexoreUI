import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { fulfillOrder } from "../../../../lib/license-store";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const incomingSecret = req.headers.get("x-secret");
    const incomingMerchantId =
      req.headers.get("x-merchantid") || req.headers.get("x-merchant-id");

    const expectedSecret =
      process.env.PLATEGA_SECRET_KEY || process.env.PLATEGA_SECRET;
    const expectedMerchantId = process.env.PLATEGA_MERCHANT_ID;

    if (!expectedSecret || !expectedMerchantId) {
      return NextResponse.json(
        { error: "Webhook credentials are not configured" },
        { status: 503 },
      );
    }

    if (!incomingSecret || !safeEqual(incomingSecret, expectedSecret)) {
      return NextResponse.json(
        { error: "Unauthorized: invalid X-Secret header" },
        { status: 401 },
      );
    }

    if (
      !incomingMerchantId ||
      !safeEqual(incomingMerchantId, expectedMerchantId)
    ) {
      return NextResponse.json(
        { error: "Unauthorized: invalid X-MerchantId header" },
        { status: 401 },
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      id?: string;
      order_id?: string;
      orderId?: string;
      payload?: string;
      status?: string;
      payment_id?: string;
      paymentId?: string;
      transaction_id?: string;
    };

    const orderId = body.payload || body.order_id || body.orderId || body.id;
    const status = (body.status || "").toLowerCase().trim();
    const paymentId =
      body.id ||
      body.payment_id ||
      body.paymentId ||
      body.transaction_id ||
      "platega_payment";

    if (!orderId) {
      return NextResponse.json(
        { error: "order_id or payload missing in webhook payload" },
        { status: 400 },
      );
    }

    if (
      status === "confirmed" ||
      status === "paid" ||
      status === "success" ||
      status === "completed"
    ) {
      const result = await fulfillOrder(orderId, paymentId);
      if (!result) {
        return NextResponse.json(
          { error: `Order ${orderId} not found` },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        orderId: result.order?.orderId || result.license.orderId,
      });
    }

    return NextResponse.json({ received: true, status });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Webhook processing error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
