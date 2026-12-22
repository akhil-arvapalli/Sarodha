import "server-only";
import { adminDb } from "@/lib/supabase-admin";
import type { Order } from "@/lib/types";

/**
 * Order history for one signed-in customer.
 *
 * Orders belong to the ACCOUNT that placed them (`orders.user_id`, set by
 * /api/checkout from the verified session), not to a phone number. Matching
 * on phone let anyone who could claim a number, by registering it or by
 * editing their own profile, read that person's orders and address. An order
 * placed without signing in is reached through its confirmation link instead.
 *
 * `loginPhone` is used only while the database has not been upgraded yet
 * (no `user_id` column): history then falls back to the sign-in phone so the
 * page keeps working. Run supabase/schema.sql to leave that fallback behind.
 */
export async function getOrdersForUser(userId: string, loginPhone: string): Promise<Order[]> {
  const db = adminDb();
  const { data, error } = await db
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (!error) return (data ?? []) as Order[];

  // 42703 = undefined column: schema.sql has not been re-run on this database
  if (error.code !== "42703") {
    console.error("getOrdersForUser:", error.message);
    return [];
  }
  console.warn(
    "[sarodha] orders.user_id is missing, so order history is matched by phone. Run supabase/schema.sql to fix this.",
  );
  if (!/^\d{10}$/.test(loginPhone)) return [];
  const legacy = await db
    .from("orders")
    .select("*")
    .eq("phone_digits", loginPhone)
    .order("created_at", { ascending: false })
    .limit(50);
  if (legacy.error) {
    console.error("getOrdersForUser (legacy):", legacy.error.message);
    return [];
  }
  return (legacy.data ?? []) as Order[];
}

/**
 * Records which account placed an order. Best effort: a failure here must not
 * fail a checkout whose stock is already reserved, it only means the order
 * will not show in that account's history.
 */
export async function linkOrderToUser(orderId: string, userId: string): Promise<void> {
  const { error } = await adminDb().from("orders").update({ user_id: userId }).eq("id", orderId);
  if (error) console.error("linkOrderToUser:", error.message);
}
