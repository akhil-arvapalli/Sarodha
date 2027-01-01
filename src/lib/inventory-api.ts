/**
 * Minimal typed client for the Cloudflare Workers + D1 inventory API (`sarodha-api`).
 *
 * Set `NEXT_PUBLIC_INVENTORY_API_URL` in `.env.local` or Vercel Environment Variables
 * (e.g. `https://sarodha-api.<subdomain>.workers.dev`). Never embed secrets here.
 */

export type MovementReason = "online_order" | "store_sale" | "restock" | "adjustment";

export interface InventoryProduct {
  id: number;
  sku: string;
  name: string;
  slug: string;
  stock: number;
  animation_key: string;
  image_url?: string | null;
  is_active: number;
  updated_at: string;
}

export interface InventoryUser {
  id: number;
  email: string;
  role: string;
  allow_remote: number;
}

export interface InventoryMovement {
  id: number;
  product_id: number;
  product_sku: string;
  product_name: string;
  user_id: number | null;
  user_email: string | null;
  delta: number;
  reason: MovementReason;
  created_at: string;
}

export interface InventoryOverviewResponse {
  products: InventoryProduct[];
  movements: InventoryMovement[];
  meta: {
    enforce_store_ip: boolean;
    client_ip_matched: boolean;
    user: InventoryUser;
  };
}

export class InventoryApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = "api_error") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getInventoryApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_INVENTORY_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "development") {
    return "http://127.0.0.1:8787";
  }
  return "";
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = getInventoryApiBaseUrl();
  if (!baseUrl) {
    throw new InventoryApiError(
      500,
      "NEXT_PUBLIC_INVENTORY_API_URL is not configured.",
      "missing_api_url",
    );
  }

  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  const isJson = res.headers.get("Content-Type")?.toLowerCase().includes("application/json");
  const payload = isJson ? ((await res.json()) as Record<string, unknown>) : null;

  if (!res.ok) {
    const message =
      (payload && typeof payload.error === "string" && payload.error) ||
      `Request failed (${res.status})`;
    const code = (payload && typeof payload.code === "string" && payload.code) || "api_error";
    throw new InventoryApiError(res.status, message, code);
  }

  return payload as T;
}

export async function fetchPublicProducts(): Promise<Omit<InventoryProduct, "is_active">[]> {
  const data = await apiRequest<{ products: Omit<InventoryProduct, "is_active">[] }>(
    "/api/products",
  );
  return data.products;
}

export async function loginInventory(username: string, password: string): Promise<{
  user: InventoryUser;
  enforce_store_ip: boolean;
}> {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function logoutInventory(): Promise<void> {
  await apiRequest("/api/auth/logout", { method: "POST" });
}

export async function fetchCurrentUser(): Promise<{
  user: InventoryUser;
  enforce_store_ip: boolean;
}> {
  return apiRequest("/api/auth/me");
}

export async function fetchInventoryOverview(limit = 60): Promise<InventoryOverviewResponse> {
  return apiRequest(`/api/inventory?limit=${encodeURIComponent(String(limit))}`);
}

export async function createInventoryProduct(input: {
  sku: string;
  name: string;
  slug?: string;
  stock: number;
  animation_key: string;
  image_url?: string | null;
  is_active: 0 | 1;
}): Promise<InventoryProduct> {
  const data = await apiRequest<{ product: InventoryProduct }>("/api/inventory/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.product;
}

export async function updateInventoryProduct(
  id: number,
  updates: Partial<{
    sku: string;
    name: string;
    slug: string;
    animation_key: string;
    image_url: string | null;
    is_active: 0 | 1;
  }>,
): Promise<InventoryProduct> {
  const data = await apiRequest<{ product: InventoryProduct }>(`/api/inventory/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
  return data.product;
}

export async function adjustInventoryStock(input: {
  product_id: number;
  delta: number;
  reason: MovementReason;
}): Promise<InventoryProduct> {
  const data = await apiRequest<{ product: InventoryProduct }>("/api/inventory/adjust", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.product;
}

export async function deductOrderStock(
  items: Array<{ product_id: number; quantity: number }>,
): Promise<Omit<InventoryProduct, "is_active">[]> {
  const data = await apiRequest<{ products: Omit<InventoryProduct, "is_active">[] }>(
    "/api/inventory/order-deduct",
    {
      method: "POST",
      body: JSON.stringify({ items }),
    },
  );
  return data.products;
}
