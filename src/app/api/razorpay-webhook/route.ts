import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { adminDb } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/**
 * Razorpay → us. Confirms payments even if the customer closed the tab
 * before the browser could call /api/verify-payment.
 *
 * Setup (Razorpay Dashboard → Settings → Webhooks):
 *   URL:    https://YOUR-DOMAIN/api/razorpay-webhook
 *   Events: payment.captured, order.paid
 *   Secret: same value as RAZORPAY_WEBHOOK_SECRET
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  try {
    if (!signature || !verifyWebhookSignature(raw, signature)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ ok: false, error: "webhook not configured" }, { status: 503 });
  }

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } } };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (event.event !== "payment.captured" && event.event !== "order.paid") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const pay = event.payload?.payment?.entity;
  if (!pay?.id || !pay.order_id) return NextResponse.json({ ok: true, ignored: true });

  const db = adminDb();
  const { data: order, error } = await db
    .from("orders")
    .select("id,total,payment_status")
    .eq("razorpay_order_id", pay.order_id)
    .maybeSingle();

  if (error) {
    console.error("webhook lookup failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 }); // Razorpay will retry
  }
  if (!order) return NextResponse.json({ ok: true, ignored: "unknown order" });
  if (order.payment_status === "paid") return NextResponse.json({ ok: true, already: true });

  if (typeof pay.amount === "number" && pay.amount !== order.total) {
    console.error("webhook amount mismatch", { order: order.id, paid: pay.amount, expected: order.total });
    return NextResponse.json({ ok: true, ignored: "amount mismatch" });
  }

  const { error: payErr } = await db.rpc("mark_order_paid", {
    p_order_id: order.id,
    p_razorpay_order_id: pay.order_id,
    p_razorpay_payment_id: pay.id,
  });
  if (payErr) {
    console.error("webhook mark_order_paid failed:", payErr.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
