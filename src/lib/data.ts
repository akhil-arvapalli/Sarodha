import { after } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Category, Order, Product } from "@/lib/types";
import { adminDb } from "@/lib/supabase-admin";
import { supabaseConfigured } from "@/lib/env";
import { UUID_RE } from "@/lib/api";

// Public catalogue reads use the anon key (row-level security limits them
// to active products). If env vars are missing the storefront still renders
// (empty) instead of crashing; /api/health tells you what's wrong.
function readClient() {
  if (!supabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}

/**
 * Development only: is the database answering?
 *
 * With the local Supabase stack stopped, every catalogue read would retry for
 * about seven seconds and then log an error on each page load. One quick probe
 * (shared by concurrent reads, remembered for 20 seconds) lets the storefront
 * render straight away instead, and says once what is wrong. Production never
 * probes: there a failed read is still reported as an error below.
 */
const isDev = process.env.NODE_ENV === "development";
let probe: { at: number; up: Promise<boolean> } | null = null;
let warned = false;

function reachable(): Promise<boolean> {
  if (!isDev) return Promise.resolve(true);
  if (probe && Date.now() - probe.at < 20_000) return probe.up;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const up = fetch(`${url}/rest/v1/`, {
    method: "HEAD",
    cache: "no-store",
    signal: AbortSignal.timeout(1500),
  }).then(
    () => {
      warned = false;
      return true;
    },
    () => {
      if (!warned) {
        warned = true;
        console.warn(
          `[sarodha] The database at ${url} is not answering, so the storefront is showing the sample catalogue. ` +
            "Start your local Supabase stack, or point .env.local at your hosted project.",
        );
      }
      return false;
    },
  );
  probe = { at: Date.now(), up };
  return up;
}

/**
 * Gives stock back from checkouts that were started and never paid.
 *
 * The database already does this whenever someone starts a checkout, and a
 * daily cron does it too, but between those an abandoned basket kept its
 * flowers looking sold. Reading the catalogue now triggers the same clean-up,
 * at most once a minute per server instance, after the page has been sent so
 * nobody waits for it. Stock it frees reaches open pages over realtime.
 */
let lastSweep = 0;
function releaseExpiredHolds() {
  if (Date.now() - lastSweep < 60_000 || Date.now() < downUntil) return;
  lastSweep = Date.now();
  try {
    after(async () => {
      try {
        const { error } = await adminDb().rpc("expire_stale_orders");
        if (error) console.error("expire_stale_orders:", error.message);
      } catch (e) {
        console.error("expire_stale_orders:", e instanceof Error ? e.message : e);
      }
    });
  } catch {
    // not inside a request (for example while the sitemap is built): skip
  }
}

/**
 * Every catalogue read goes through here, so a database that is slow or down
 * can never hold a page hostage.
 *
 * Without this, a read against a database that does not answer hung for
 * seven to eight seconds before giving up, on every page that lists
 * products, for every visitor. Now a read gets four seconds. If it fails for
 * a network reason the database is treated as down for the next fifteen, and
 * reads in that window return at once with nothing, so pages render straight
 * away (empty, or with the sample catalogue in development) and the next
 * attempt after the pause finds out whether it is back.
 */
const READ_TIMEOUT_MS = 4_000;
const COOL_OFF_MS = 15_000;
let downUntil = 0;

type ReadResult = { data: unknown; error: { message: string } | null };

async function guardedRead<T>(
  label: string,
  fallback: T,
  query: (signal: AbortSignal) => PromiseLike<ReadResult>,
): Promise<T> {
  if (Date.now() < downUntil) return fallback;
  const networkFailure = (message: string) => /fetch failed|abort|timed? ?out|network|ECONN/i.test(message);
  try {
    const { data, error } = await query(AbortSignal.timeout(READ_TIMEOUT_MS));
    if (!error) return (data ?? fallback) as T;
    console.error(`${label}:`, error.message);
    if (networkFailure(error.message)) downUntil = Date.now() + COOL_OFF_MS;
    return fallback;
  } catch (e) {
    console.error(`${label}:`, e instanceof Error ? e.message : e);
    downUntil = Date.now() + COOL_OFF_MS;
    return fallback;
  }
}

export async function getProducts(): Promise<Product[]> {
  const db = readClient();
  if (!db || !(await reachable())) return [];
  releaseExpiredHolds();
  return guardedRead<Product[]>("getProducts", [], (signal) =>
    db
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: true })
      .abortSignal(signal),
  );
}

export async function getCategories(): Promise<Category[]> {
  const db = readClient();
  if (!db || !(await reachable())) return [];
  return guardedRead<Category[]>("getCategories", [], (signal) =>
    db.from("categories").select("*").order("sort", { ascending: true }).abortSignal(signal),
  );
}

export async function getProduct(id: string): Promise<Product | null> {
  const db = readClient();
  if (!db || !UUID_RE.test(id) || !(await reachable())) return null;
  return guardedRead<Product | null>("getProduct", null, (signal) =>
    db
      .from("products")
      .select("*")
      .eq("id", id)
      .eq("is_active", true)
      .abortSignal(signal)
      .maybeSingle(),
  );
}

/**
 * Order confirmation lookup. Orders are private (no public read policy), so
 * this runs on the server with the service key. The unguessable order UUID in
 * the URL acts as the access token, the same model most checkout pages use.
 */
export async function getOrder(id: string): Promise<Order | null> {
  if (!UUID_RE.test(id)) return null;
  try {
    const { data, error } = await adminDb()
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    return data as Order;
  } catch {
    return null;
  }
}
