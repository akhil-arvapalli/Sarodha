import { NextRequest } from "next/server";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { adminDb } from "@/lib/supabase-admin";
import { clientIp, fail, ok, readJson, UUID_RE } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!rateLimit(`verify:${clientIp(request)}`, 30, 60_000)) {
    return fail("Too many requests.", 429);
  }

  const b = (await readJson(request)) as Record<string, unknown> | null;
  const orderId = typeof b?.orderId === "string" ? b.orderId : "";
  const rzpOrderId = typeof b?.razorpayOrderId === "string" ? b.razorpayOrderId : "";
  const rzpPaymentId = typeof b?.razorpayPaymentId === "string" ? b.razorpayPaymentId : "";
  const signature = typeof b?.signature === "string" ? b.signature : "";

  if (!UUID_RE.test(orderId) || !rzpOrderId || !rzpPaymentId || !signature) {
    return fail("Missing or invalid fields.");
  }

  let valid = false;
  try {
    valid = verifyPaymentSignature(rzpOrderId, rzpPaymentId, signature);
  } catch (e) {
    console.error("verify-payment config error:", e instanceof Error ? e.message : e);
    return fail("Payment verification is unavailable.", 503);
  }
  if (!valid) {
    console.error("Signature verification failed for order", orderId);
    return fail("Payment verification failed.", 400);
  }

  // The DB binds the payment to the Razorpay order we created for THIS order,
  // so a valid signature for some other (cheaper) order can't be replayed here.
  const { data, error } = await adminDb().rpc("mark_order_paid", {
    p_order_id: orderId,
    p_razorpay_order_id: rzpOrderId,
    p_razorpay_payment_id: rzpPaymentId,
  });
  if (error) {
    console.error("mark_order_paid failed:", error.message);
    const mismatch = error.message.includes("RAZORPAY_ORDER_MISMATCH");
    return fail(mismatch ? "Payment does not match this order." : "Could not confirm the order.", mismatch ? 400 : 500);
  }

  return ok({ status: data });
}
