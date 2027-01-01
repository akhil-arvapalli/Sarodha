import type { Product } from "@/lib/types";

export interface WorkerPublicProduct {
  id: number;
  sku: string;
  name: string;
  slug: string;
  stock: number;
  animation_key: string;
  image_url?: string | null;
  updated_at?: string;
}

const FETCH_TIMEOUT_MS = 4_000;

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Fetch live active products from the Cloudflare Workers + D1 inventory API.
 * Always bypasses Next.js caching so stock counts stay live on /shop.
 */
export async function fetchWorkerProducts(): Promise<WorkerPublicProduct[]> {
  const baseUrl = process.env.NEXT_PUBLIC_INVENTORY_API_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) return [];

  try {
    const res = await fetch(`${baseUrl}/api/products`, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`fetchWorkerProducts: HTTP ${res.status}`);
      return [];
    }
    const data = (await res.json()) as { products?: unknown };
    return Array.isArray(data.products) ? (data.products as WorkerPublicProduct[]) : [];
  } catch (err) {
    console.error("fetchWorkerProducts:", err instanceof Error ? err.message : err);
    return [];
  }
}

/**
 * Merge live stock, name, sku, slug, and animation_key from D1 with local/Supabase
 * storefront metadata (price, description, image_url, category_id, badges).
 */
export function mergeWorkerProducts(
  remoteProducts: WorkerPublicProduct[],
  metadataCatalog: Product[],
): Product[] {
  const bySku = new Map<string, Product>();
  const bySlug = new Map<string, Product>();
  const byNameSlug = new Map<string, Product>();

  for (const item of metadataCatalog) {
    if (item.sku) {
      const key = item.sku.trim().toUpperCase();
      if (!bySku.has(key)) bySku.set(key, item);
    }
    if (item.slug) {
      const key = item.slug.trim().toLowerCase();
      if (!bySlug.has(key)) bySlug.set(key, item);
    }
    const nameKey = toSlug(item.name);
    if (nameKey && !byNameSlug.has(nameKey)) byNameSlug.set(nameKey, item);
  }

  return remoteProducts.map((remote) => {
    const skuKey = remote.sku.trim().toUpperCase();
    const slugKey = remote.slug.trim().toLowerCase();
    const meta =
      bySlug.get(slugKey) ??
      bySku.get(skuKey) ??
      byNameSlug.get(toSlug(remote.name)) ??
      null;

    return {
      id: meta?.id ?? `d1-${remote.id}`,
      category_id: meta?.category_id ?? null,
      sku: remote.sku,
      slug: remote.slug,
      animation_key: remote.animation_key,
      name: remote.name,
      description: meta?.description ?? "Freshly tied at the Sarodha bench today.",
      price: meta?.price ?? 0,
      compare_price: meta?.compare_price ?? null,
      stock: remote.stock,
      image_url: remote.image_url?.trim() ? remote.image_url.trim() : (meta?.image_url ?? ""),
      is_active: true,
      is_bestseller: meta?.is_bestseller ?? false,
      is_featured: meta?.is_featured ?? false,
    };
  });
}
