import { NextRequest } from "next/server";
import { adminDb } from "@/lib/supabase-admin";
import { clientIp, fail, ok, readJson } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { missingEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

// Does a customer account exist for this phone? Used by the sign-in screen
// to decide between "sign in" and "create account". Rate-limited because it
// is inherently enumerable.
export async function POST(request: NextRequest) {
  if (missingEnv().length > 0) {
    return fail("Sign-in is not configured yet. Please contact us.", 503);
  }
  if (!rateLimit(`phone:${clientIp(request)}`, 15, 60_000)) {
    return fail("Too many attempts. Please wait a minute.", 429);
  }
  const body = (await readJson(request)) as { phone?: unknown } | null;
  const digits = (typeof body?.phone === "string" ? body.phone : "").replace(/\D/g, "").slice(-10);
  if (!/^\d{10}$/.test(digits)) return fail("Enter a valid 10-digit phone number");

  let data: unknown;
  let error: { message: string } | null = null;
  try {
    const result = await adminDb().rpc("phone_account_exists", { p_digits: digits });
    data = result.data;
    error = result.error;
  } catch (e) {
    console.error("phone_account_exists failed:", e instanceof Error ? e.message : e);
    return fail("Lookup failed. Please try again.", 500);
  }
  if (error) {
    console.error("phone_account_exists failed:", error.message);
    return fail("Lookup failed. Please try again.", 500);
  }
  return ok({ exists: data === true });
}
