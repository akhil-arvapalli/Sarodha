import { NextRequest } from "next/server";
import { adminDb } from "@/lib/supabase-admin";
import { createRazorpayOrder } from "@/lib/razorpay";
import { clientIp, fail, mapDbError, ok, readJson, UUID_RE } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { missingEnv } from "@/lib/env";
import { createServerSupabase } from "@/lib/admin-auth";
import { linkOrderToUser } from "@/lib/orders-server";

export const dynamic = "force-dynamic";

type Body = {
  customer?: Record<string, unknown>;
  items?: { product_id?: unknown; qty?: unknown }[];
};

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/**
 * One server-side step that:
 *   1. re-prices the cart from the database (never trusts the browser),
 *   2. reserves stock atomically,
 *   3. creates the Razorpay order for the DB-computed total,
 *   4. binds that payment to this order.
 * If any step after (2) fails, the reservation is released immediately.
 */
export async function POST(request: NextRequest) {
  if (missingEnv().length > 0) {
    return fail("Checkout is not configured yet. Please contact us.", 503);
  }
  if (!rateLimit(`checkout:${clientIp(request)}`, 10, 60_000)) {
    return fail("Too many attempts. Please wait a minute and try again.", 429);
  }

  const body = (await readJson(request)) as Body | null;
  if (!body || typeof body !== "object" || !Array.isArray(body.items)) {
    return fail("Invalid request.");
  }

  const c = body.customer ?? {};
  const items = body.items.slice(0, 20).map((i) => ({
    product_id: typeof i.product_id === "string" ? i.product_id : "",
    qty: Number(i.qty),
  }));
  if (
    items.length === 0 ||
    items.some((i) => !UUID_RE.test(i.product_id) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10)
  ) {
    return fail("Your cart has an invalid item. Please refresh and try again.");
  }

  const db = adminDb();
  const { data, error } = await db.rpc("place_order", {
    p_customer_name: str(c.name, 80),
    p_phone: str(c.phone, 20),
    p_email: str(c.email, 120) || null,
    p_address: str(c.address, 300),
    p_city: str(c.city, 60),
    p_pincode: str(c.pincode, 6),
    p_notes: str(c.notes, 500) || null,
    p_items: items,
  });

  if (error || !data) {
    const mapped = mapDbError(error?.message ?? "");
    if (mapped.status === 500) console.error("place_order failed:", error?.message);
    return fail(mapped.error, mapped.status);
  }

  const order = data as { order_id: string; order_number: string; total: number };

  // If the buyer is signed in, the order goes into that account's history.
  // The id comes from the verified session cookie, never from the request body.
  try {
    const session = await createServerSupabase();
    const { data: auth } = await session.auth.getUser();
    if (auth.user) await linkOrderToUser(order.order_id, auth.user.id);
  } catch (e) {
    console.error("checkout could not read the session:", e instanceof Error ? e.message : e);
  }

  try {
    const rzp = await createRazorpayOrder(order.total, order.order_number, {
      app_order_id: order.order_id,
    });
    const { data: attached, error: attachErr } = await db.rpc("attach_razorpay_order", {
      p_order_id: order.order_id,
      p_razorpay_order_id: rzp.id,
    });
    if (attachErr || attached !== true) throw new Error("attach failed");

    return ok({
      orderId: order.order_id,
      orderNumber: order.order_number,
      razorpayOrder: { id: rzp.id, amount: rzp.amount, currency: rzp.currency },
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    console.error("checkout payment setup failed:", e instanceof Error ? e.message : e);
    // give the stock straight back so the cart isn't "stuck"
    await db.rpc("cancel_unpaid_order", { p_order_id: order.order_id });
    return fail("We couldn't start the payment. Please try again.", 502);
  }
}
