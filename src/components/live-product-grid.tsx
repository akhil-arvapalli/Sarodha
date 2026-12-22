"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRealtimeProducts } from "@/hooks/use-realtime-products";
import { ProductCard } from "@/components/product-card";
import { TiltedCard } from "@/components/interactive/TiltedCard";
import type { Category, Product } from "@/lib/types";

export function LiveProductGrid({
  initialProducts,
  categories,
  limit,
}: {
  initialProducts: Product[];
  categories: Category[];
  limit?: number;
}) {
  const products = useRealtimeProducts(initialProducts);
  const [activeCat, setActiveCat] = useState<string>("all");

  const options = useMemo(
    () => [{ id: "all", name: "Everything" }, ...categories],
    [categories]
  );

  const filtered = useMemo(() => {
    let list = products;
    if (activeCat !== "all") {
      list = list.filter((p) => p.category_id === activeCat);
    }
    if (limit) list = list.slice(0, limit);
    return list;
  }, [products, activeCat, limit]);

  return (
    <div>
      {categories.length > 0 && (
        <nav aria-label="Product categories" className="mb-9 flex flex-wrap gap-2">
          {options.map((c) => {
            const active = c.id === activeCat;
            const count =
              c.id === "all"
                ? products.length
                : products.filter((p) => p.category_id === c.id).length;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCat(c.id)}
                aria-pressed={active}
                className={`relative min-h-[44px] rounded-full border-[1.5px] border-ink px-5 text-[15px] font-semibold transition-colors ${
                  active ? "text-jasmine" : "text-ink hover:bg-marigold-soft"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cat-pill"
                    className="absolute inset-[-1.5px] rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">
                  {c.name}
                  <span className={`ml-2 text-[13px] ${active ? "text-jasmine/70" : "text-ink-3"}`}>
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <TiltedCard className="block">
                <ProductCard product={p} />
              </TiltedCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-[28px] bg-surface-2 px-6 py-14 sm:px-10">
          <p className="font-display text-subtitle text-ink">
            The bench is empty here right now.
          </p>
          <p className="mt-2 max-w-md text-[15px] text-ink-2">
            Stock changes through the day. Try another category, or call us and
            we will tie one to order.
          </p>
        </div>
      )}

      {limit && products.length > limit && (
        <div className="mt-12">
          <Link href="/shop" className="btn-secondary">
            See all {products.length} bouquets
          </Link>
        </div>
      )}
    </div>
  );
}
