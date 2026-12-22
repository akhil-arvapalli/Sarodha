import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/** Releases stock held by abandoned checkouts. Vercel Cron calls this with
 *  `Authorization: Bearer $CRON_SECRET`. (place_order also does this lazily,
 *  so the shop stays correct even if the cron never runs.) */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const { data, error } = await adminDb().rpc("expire_stale_orders");
  if (error) {
    console.error("expire_stale_orders failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true, expired: data });
}
