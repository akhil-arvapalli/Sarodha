"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast-provider";
import { useRealtimeProducts } from "@/hooks/use-realtime-products";
import { ClickSpark } from "@/components/interactive/ClickSpark";
import type { Product } from "@/lib/types";

export function AddToCartBox({ product }: { product: Product }) {
  const products = useRealtimeProducts([product]);
  const live = products.find((p) => p.id === product.id) ?? product;
  const { add } = useCart();
  const { toast } = useToast();
  const [qty, setQty] = useState(1);
  const out = live.stock <= 0;

  const handleAdd = () => {
    const ok = add(live, qty);
    if (ok) toast(`${qty} × ${live.name} added to cart`);
    else
      toast(
        out ? "This item is out of stock" : "Not enough stock available",
        "error"
      );
  };

  const stockLine = out
    ? "Sold out"
    : live.stock <= 5
      ? `Only ${live.stock} left`
      : `${live.stock} available`;

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-full border-[1.5px] border-ink">
          <button
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="flex h-11 w-11 items-center justify-center text-ink-2 transition-colors hover:text-ink disabled:opacity-40"
            disabled={qty <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden />
          </button>
          <span className="w-9 text-center font-medium text-ink">{qty}</span>
          <button
            onClick={() => setQty(Math.min(live.stock, qty + 1))}
            className="flex h-11 w-11 items-center justify-center text-ink-2 transition-colors hover:text-ink disabled:opacity-40"
            disabled={qty >= live.stock}
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>

        <ClickSpark className="flex-1" sparkSize={9} sparkCount={9}>
          <button
            onClick={handleAdd}
            disabled={out}
            className="btn-accent w-full disabled:cursor-not-allowed"
          >
            {out ? "Out of stock" : "Add to cart"}
          </button>
        </ClickSpark>
      </div>

      {/* stock state is a sentence, never a dot */}
      <p className="mt-3.5 text-[13px] text-ink-2">
        {stockLine}
        {out ? " — check back soon." : " in the studio right now."}
      </p>
    </div>
  );
}
