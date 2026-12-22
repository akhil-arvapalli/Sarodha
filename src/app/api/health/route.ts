import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/env";
import { adminDb } from "@/lib/supabase-admin";
import { getAdminUser } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/** Deployment self-check: open /api/health after deploying.
 *  Reports only booleans / variable NAMES, never values.
 *
 *  While something is still missing, anyone sees the details, because that is
 *  when you need them and cannot sign in yet. Once the site is healthy the
 *  public answer is just `{ healthy: true }`; the full report is for a
 *  signed-in admin. */
export async function GET() {
  const missing = missingEnv();
  const webhook = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);
  const cron = Boolean(process.env.CRON_SECRET);

  let database: "ok" | "error" | "skipped" = "skipped";
  let admins = 0;
  if (!missing.includes("NEXT_PUBLIC_SUPABASE_URL") && !missing.includes("SUPABASE_SERVICE_ROLE_KEY")) {
    try {
      const db = adminDb();
      const p = await db.from("products").select("id", { count: "exact", head: true });
      const a = await db.from("admin_emails").select("email", { count: "exact", head: true });
      database = p.error || a.error ? "error" : "ok";
      admins = a.count ?? 0;
    } catch {
      database = "error";
    }
  }

  const healthy = missing.length === 0 && database === "ok";
  if (healthy && !(await getAdminUser())) {
    return NextResponse.json({ healthy: true }, { headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(
    {
      healthy,
      missingEnv: missing,
      database,
      adminEmailsConfigured: admins > 0,
      razorpayWebhookConfigured: webhook,
      cronSecretConfigured: cron,
      hint:
        database === "error"
          ? "Run supabase/schema.sql in the Supabase SQL editor."
          : admins === 0 && database === "ok"
            ? "Add an admin: insert into public.admin_emails (email) values ('you@example.com');"
            : undefined,
    },
    { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
