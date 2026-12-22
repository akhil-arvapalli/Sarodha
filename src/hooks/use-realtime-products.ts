"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { isPreviewCatalogue } from "@/lib/preview-catalogue";
import type { Product } from "@/lib/types";

// Subscribes to live Supabase changes on `products` so stock & price
// update instantly everywhere without a page refresh. The initial
// server-rendered list is used until the first realtime payload arrives,
// so no cascading setState runs in an effect body.
export function useRealtimeProducts(initial: Product[]): Product[] {
  const [products, setProducts] = useState<Product[]>(initial);

  // Compare by content, not by array identity: callers pass a fresh array
  // on every render (e.g. `[product]`), and an identity check would set
  // state in a loop.
  const incomingKey = initial
    .map((p) => `${p.id}:${p.price}:${p.stock}:${p.compare_price ?? ""}`)
    .join("|");

  // Keep in sync when the server sends a fresh initial list (e.g. after
  // navigation). Adjusting state during render is the sanctioned pattern
  // for a changed input; it re-renders before committing, so the DOM is
  // never left showing stale products.
  const [lastKey, setLastKey] = useState(incomingKey);
  if (lastKey !== incomingKey) {
    setLastKey(incomingKey);
    setProducts(initial);
  }

  // The sample catalogue (local previews with no database) has nothing to
  // subscribe to; connecting would only fill the console with socket errors.
  const preview = isPreviewCatalogue(initial);

  useEffect(() => {
    if (preview) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const fetchLatest = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      if (!error && data) setProducts(data as Product[]);
    };

    // One checkout changes several product rows at once, and every open
    // page hears each change. Waiting a moment turns that burst into a
    // single reload of the list per page.
    let pending: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(pending);
      pending = setTimeout(fetchLatest, 350);
    };

    const channel = supabase
      .channel("realtime-products")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        refresh
      )
      .subscribe();

    return () => {
      clearTimeout(pending);
      supabase.removeChannel(channel);
    };
  }, [preview]);

  return products;
}
