import { NextRequest } from "next/server";
import { adminDb } from "@/lib/supabase-admin";
import { clientIp, fail, ok, readJson, UUID_RE } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** Customer closed the payment window: release the reserved stock now.
 *  Only ever affects orders that are still unpaid. */
export async function POST(request: NextRequest) {
  if (!rateLimit(`cancel:${clientIp(request)}`, 20, 60_000)) return fail("Too many requests.", 429);
  const b = (await readJson(request)) as { orderId?: unknown } | null;
  const orderId = typeof b?.orderId === "string" ? b.orderId : "";
  if (!UUID_RE.test(orderId)) return fail("Invalid order.");

  const { data, error } = await adminDb().rpc("cancel_unpaid_order", { p_order_id: orderId });
  if (error) {
    console.error("cancel_unpaid_order failed:", error.message);
    return fail("Could not cancel the order.", 500);
  }
  return ok({ cancelled: data === true });
}
