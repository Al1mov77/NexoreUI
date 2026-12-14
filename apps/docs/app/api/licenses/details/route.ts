import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/google-auth";
import {
  fulfillOrder,
  getLicenseDetailsByOrderId,
  getLicenseDetailsByKey,
  getLicensesByEmail,
  getOrderById,
} from "../../../../lib/license-store";

const CONFIRMED_PAYMENT_STATUSES = new Set([
  "confirmed",
  "paid",
  "success",
  "completed",
]);

async function reconcilePendingPlategaOrder(orderId: string) {
  const order = await getOrderById(orderId);
  if (!order || order.provider !== "platega" || !order.providerPaymentId) {
    return null;
  }

  const merchantId = process.env.PLATEGA_MERCHANT_ID?.trim();
  const secret = (
    process.env.PLATEGA_SECRET_KEY || process.env.PLATEGA_SECRET
  )?.trim();
  if (!merchantId || !secret) return null;

  try {
    const res = await fetch(
      `https://app.platega.io/transaction/${encodeURIComponent(order.providerPaymentId)}`,
      {
        method: "GET",
        headers: {
          "X-MerchantId": merchantId,
          "X-Secret": secret,
        },
        signal: AbortSignal.timeout(8_000),
      },
    );
    if (!res.ok) return null;

    const tx = (await res.json().catch(() => null)) as {
      status?: unknown;
      payload?: unknown;
    } | null;

    const txStatus =
      typeof tx?.status === "string" ? tx.status.toLowerCase().trim() : "";
    const txPayload = typeof tx?.payload === "string" ? tx.payload.trim() : "";

    if (
      CONFIRMED_PAYMENT_STATUSES.has(txStatus) &&
      (!txPayload || txPayload === orderId)
    ) {
      return await fulfillOrder(orderId, order.providerPaymentId);
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("order_id");
    const key = searchParams.get("key");
    const email = searchParams.get("email");

    if (orderId) {
      let details = await getLicenseDetailsByOrderId(orderId);
      if (!details) {
        details = await reconcilePendingPlategaOrder(orderId);
      }
      if (!details) {
        const pendingOrder = await getOrderById(orderId);
        return NextResponse.json(
          {
            error: "Order not found or not yet fulfilled",
            pending: Boolean(pendingOrder && pendingOrder.status === "pending"),
          },
          { status: 404 },
        );
      }
      return NextResponse.json(details);
    }

    if (key) {
      const details = await getLicenseDetailsByKey(key);
      if (!details) {
        return NextResponse.json(
          { error: "License key not found" },
          { status: 404 },
        );
      }
      return NextResponse.json(details);
    }

    if (email) {
      const cleanEmail = email.toLowerCase().trim();
      const user = await getCurrentUser();
      const isAuthorized = Boolean(
        user && user.email.toLowerCase().trim() === cleanEmail,
      );

      if (!isAuthorized) {
        return NextResponse.json(
          {
            error:
              "Authentication required. To view license details, please enter your License Key directly or sign in with the owner email.",
          },
          { status: 401 },
        );
      }

      const licenses = await getLicensesByEmail(cleanEmail);
      return NextResponse.json({ licenses });
    }

    return NextResponse.json(
      { error: "Provide order_id, key, or email" },
      { status: 400 },
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch license details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
