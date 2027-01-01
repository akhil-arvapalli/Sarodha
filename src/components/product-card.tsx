"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { flyToCart } from "@/lib/fly-to-cart";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";
import { resolveProductFlower } from "@/lib/flower-kind";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast-provider";
import { ProductMedia } from "@/components/product-media";
import { ClickSpark } from "@/components/interactive/ClickSpark";
import { pluck } from "@/lib/veena";

export function ProductCard({
  product,
  priority = false,
  note,
}: {
  product: Product;
  /** Its place on the bench. With sound on, pointing at the card plucks that note. */
  note?: number;
  /** Load the photo eagerly: set for cards in the first visible row. */
  priority?: boolean;
}) {
  const { add } = useCart();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const card = useRef<HTMLElement>(null);
  // Prefer explicit D1 animation_key so renaming or re-rendering never breaks the cursor bloom
  const flower = resolveProductFlower(product);
  const out = product.stock <= 0;
  const low = !out && product.stock <= 5;
  const hasDiscount =
    !!product.compare_price && product.compare_price > product.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    setAdding(true);
    const ok = add(product);
    if (ok) {
      toast(`${product.name} added to cart`);
      const photo = card.current?.querySelector("[data-photo]") ?? null;
      flyToCart(photo, photo?.querySelector("img")?.currentSrc);
    } else
      toast(
        out ? "This item is out of stock" : "No more stock available",
        "error"
      );
    setTimeout(() => setAdding(false), 900);
  };

  return (
    <article
      ref={card}
      data-flower={flower.kind}
      data-flower-color={flower.color}
      data-animation-key={flower.animationKey}
      className="group relative"
      onPointerEnter={(e) => {
        if (note !== undefined && e.pointerType === "mouse") pluck(note % 10, 0.45);
      }}
    >
      <div className="relative">
      <Link
        href={`/product/${product.id}`}
        data-photo
        className="relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-surface-2"
        aria-label={product.name}
      >
        <ProductMedia
          product={product}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          priority={priority}
          className={`transition-transform duration-700 ease-[var(--ease-petal)] group-hover:scale-[1.06] ${out ? "opacity-60 grayscale" : ""}`}
        />
        <span className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {product.is_bestseller && (
            <span className="rounded-full bg-jasmine px-3 py-1 text-[12px] font-bold text-ink">
              Bestseller
            </span>
          )}
          {low && (
            <span className="rounded-full bg-accent px-3 py-1 text-[12px] font-bold text-white">
              Only {product.stock} left
            </span>
          )}
          {out && (
            <span className="rounded-full bg-ink px-3 py-1 text-[12px] font-bold text-jasmine">
              Sold out
            </span>
          )}
        </span>
      </Link>

        {/* The add button sits on the photo. It is a round plus until the
            card is hovered or focused, then it opens out to say what it does. */}
        <div className="absolute bottom-3 right-3">
        <ClickSpark sparkSize={8} sparkCount={8}>
          <button
            onClick={handleAdd}
            disabled={out || adding}
            aria-label={`Add ${product.name} to cart`}
            className={`flex h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-ink px-[0.6rem] text-[14px] font-bold shadow-[0_3px_0_0_var(--color-ink)] transition-[transform,background-color,box-shadow] duration-300 ease-[var(--ease-petal)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_var(--color-ink)] active:translate-y-0.5 active:shadow-[0_1px_0_0_var(--color-ink)] disabled:cursor-not-allowed ${
              adding
                ? "bg-ok text-white"
                : "bg-marigold text-ink disabled:border-line-strong disabled:bg-surface-2 disabled:text-ink-3 disabled:shadow-none"
            }`}
          >
            <span
              className={`grid transition-[grid-template-columns] duration-300 ease-[var(--ease-petal)] ${
                out ? "grid-cols-[0fr]" : "grid-cols-[0fr] group-focus-within:grid-cols-[1fr] group-hover:grid-cols-[1fr]"
              }`}
            >
              <span className="overflow-hidden whitespace-nowrap">
                <span className="pl-1.5 pr-1.5">{adding ? "Added" : "Add to cart"}</span>
              </span>
            </span>
            {adding ? (
              <Check className="h-5 w-5 shrink-0" aria-hidden />
            ) : (
              <Plus className="h-5 w-5 shrink-0" aria-hidden />
            )}
          </button>
        </ClickSpark>
        </div>
      </div>

      {/* every bouquet hangs on a brass string, which hums when you point at it */}
      <span aria-hidden className="card-string" />

      <div className="mt-3">
        <div className="min-w-0">
          <h3 className="font-product text-product leading-[1.15] text-ink">
            <Link
              href={`/product/${product.id}`}
              className="transition-colors hover:text-accent"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-[15px]">
            <span className="font-bold text-ink">{formatINR(product.price)}</span>
            {hasDiscount && (
              <span className="text-[13px] text-ink-3 line-through">
                {formatINR(product.compare_price as number)}
              </span>
            )}
            {!out && !low && (
              <span className="text-[13px] text-ink-3">
                {product.stock} on the bench
              </span>
            )}
          </p>
        </div>
      </div>
    </article>
  );
}
