"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { formatINR } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import type { Product } from "@/lib/types";
import { resolveProductFlower } from "@/lib/flower-kind";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast-provider";
import { ProductMedia } from "@/components/product-media";
import { Seal } from "@/components/seal";

/**
 * The large card at the head of the shop: the one bouquet the florist would
 * hand you first. It shows what the small cards leave out, the description
 * and a full-width add button, and fills two columns and two rows of the grid.
 */
export function ProductFeature({ product }: { product: Product }) {
  const { add } = useCart();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const card = useRef<HTMLElement>(null);
  // Prefer explicit D1 animation_key so renaming or re-rendering never breaks the cursor bloom
  const flower = resolveProductFlower(product);
  const low = product.stock > 0 && product.stock <= 5;
  const hasDiscount = !!product.compare_price && product.compare_price > product.price;
  const href = `/product/${product.id}` as const;

  const handleAdd = () => {
    setAdding(true);
    if (add(product)) {
      toast(`${product.name} added to cart`);
      const photo = card.current?.querySelector("[data-photo]") ?? null;
      flyToCart(photo, photo?.querySelector("img")?.currentSrc);
    } else {
      toast("No more stock available", "error");
    }
    setTimeout(() => setAdding(false), 900);
  };

  return (
    <article
      ref={card}
      data-flower={flower.kind}
      data-flower-color={flower.color}
      data-animation-key={flower.animationKey}
      className="group flex h-full flex-col overflow-hidden rounded-[32px] border-[1.5px] border-ink bg-jasmine shadow-[0_6px_0_0_var(--color-ink)]"
    >
      <Link
        href={href}
        data-photo
        aria-label={product.name}
        className="relative block aspect-[4/3] overflow-hidden bg-surface-2 md:aspect-auto md:min-h-[18rem] md:flex-1"
      >
        <div className="absolute inset-0">
          <ProductMedia
            product={product}
            sizes="(max-width: 768px) 100vw, 580px"
            priority
            className="transition-transform duration-700 ease-[var(--ease-petal)] group-hover:scale-[1.04]"
          />
        </div>
        {/* a turning seal; a plain label when motion is reduced */}
        <Seal text="Florist’s pick ✿ " className="absolute left-3 top-3 origin-top-left scale-[0.7] motion-reduce:hidden sm:left-4 sm:top-4 sm:scale-100" />
        <span className="absolute left-4 top-4 hidden rounded-full border-[1.5px] border-ink bg-marigold px-3.5 py-1.5 text-[13px] font-bold text-ink motion-reduce:inline-block">
          Florist&rsquo;s pick today
        </span>
        <span className="sr-only motion-reduce:hidden">Florist&rsquo;s pick today</span>
      </Link>

      <div className="flex flex-col gap-5 border-t-[1.5px] border-ink p-5 sm:p-6">
        <div>
          <h3 className="font-display text-[clamp(1.75rem,1.35rem+1.5vw,2.5rem)] leading-[1.02] text-ink">
            <Link href={href} className="transition-colors hover:text-accent">
              {product.name}
            </Link>
          </h3>
          {product.description && (
            <p className="mt-2.5 max-w-[46ch] text-[1rem] leading-snug text-ink-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="font-display text-[2rem] leading-none text-accent">
              {formatINR(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[15px] text-ink-3 line-through">
                {formatINR(product.compare_price as number)}
              </span>
            )}
            <span className={`text-[14px] font-semibold ${low ? "text-accent" : "text-ink-3"}`}>
              {low ? `Only ${product.stock} left` : `${product.stock} on the bench`}
            </span>
          </p>
          <button onClick={handleAdd} disabled={adding} className="btn-accent min-w-[10.5rem]">
            {adding ? (
              <>
                <Check className="h-5 w-5" aria-hidden /> Added
              </>
            ) : (
              "Add to cart"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
