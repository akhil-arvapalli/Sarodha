import { NextResponse } from "next/server";

export function ok(data: Record<string, unknown> = {}, init?: ResponseInit) {
  return NextResponse.json({ ok: true, ...data }, init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Parses a JSON body safely (never throws, caps size). */
export async function readJson(request: Request, maxBytes = 20_000): Promise<unknown | null> {
  try {
    const text = await request.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Maps database exception text to a customer-safe message + status. */
export function mapDbError(message: string): { status: number; error: string } {
  const code = message.split(":")[0].trim();
  const table: Record<string, [number, string]> = {
    OUT_OF_STOCK: [409, "Sorry, an item in your cart just sold out. Please refresh your cart."],
    PRODUCT_NOT_FOUND: [409, "An item in your cart is no longer available."],
    CART_EMPTY: [400, "Your cart is empty."],
    INVALID_QTY: [400, "Invalid quantity. You can order up to 10 of each item."],
    INVALID_NAME: [400, "Please enter your full name."],
    INVALID_PHONE: [400, "Enter a valid 10-digit phone number."],
    INVALID_EMAIL: [400, "Enter a valid email address."],
    INVALID_ADDRESS: [400, "Please enter a complete delivery address."],
    INVALID_CITY: [400, "Please enter your city."],
    INVALID_PINCODE: [400, "Enter a valid 6-digit pincode."],
    INVALID_NOTES: [400, "Delivery notes are too long."],
    TOO_MANY_PENDING: [429, "You have several unpaid orders open. Please complete or wait a few minutes."],
  };
  const hit = table[code];
  return hit ? { status: hit[0], error: hit[1] } : { status: 500, error: "Something went wrong. Please try again." };
}
