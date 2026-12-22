"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { formatINR } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast-provider";

/**
 * Phones only. On a product page the add-to-cart box is a full swipe below
 * the photo, so this bar keeps the price and the button within reach at the
 * bottom of the screen. It steps aside while the real box (`[data-buy-box]`)
 * is on screen, so there are never two add buttons in view, and again at the
 * footer so it does not sit on top of it.
 */
export function MobileBuyBar({ product }: { product: Product }) {
  const { add } = useCart();
  const { toast } = useToast();
  const [show, setShow] = useState(false);
  const [added, setAdded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const out = product.stock <= 0;

  useEffect(() => {
    const box = document.querySelector("[data-buy-box]");
    if (!box) return;
    const footer = document.querySelector("footer");
    const onScreen = new Map<Element, boolean>();
    const watcher = new IntersectionObserver((entries) => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      setShow(!onScreen.get(box) && !(footer && onScreen.get(footer)));
    });
    watcher.observe(box);
    if (footer) watcher.observe(footer);
    return () => watcher.disconnect();
  }, []);

  // toasts read this to move up out of the bar's way (see .toast-stack)
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.buyBar = show ? "on" : "off";
    return () => {
      delete root.dataset.buyBar;
    };
  }, [show]);

  const handleAdd = () => {
    if (add(product)) {
      toast(`${product.name} added to cart`);
      flyToCart(button.current);
      setAdded(true);
      setTimeout(() => setAdded(false), 1100);
    } else {
      toast(out ? "This item is out of stock" : "No more stock available", "error");
    }
  };

  return (
    <div
      data-buy-bar
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-[var(--ease-petal)] md:hidden ${
        show ? "translate-y-0" : "translate-y-[140%]"
      }`}
    >
      <div className="mx-auto flex max-w-md items-center gap-3 rounded-full border-[1.5px] border-ink bg-jasmine py-2 pl-5 pr-2 shadow-[0_4px_0_0_var(--color-ink)]">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold leading-tight text-ink-2">{product.name}</p>
          <p className="font-display text-[1.375rem] leading-none text-accent">{formatINR(product.price)}</p>
        </div>
        <button
          ref={button}
          onClick={handleAdd}
          disabled={out}
          className={`flex h-12 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-ink px-5 text-[15px] font-bold transition-colors disabled:border-line-strong disabled:bg-surface-2 disabled:text-ink-3 ${
            added ? "bg-ok text-white" : "bg-marigold text-ink"
          }`}
        >
          {out ? (
            "Sold out"
          ) : added ? (
            <>
              <Check className="h-5 w-5" aria-hidden /> Added
            </>
          ) : (
            "Add to cart"
          )}
        </button>
      </div>
    </div>
  );
}
