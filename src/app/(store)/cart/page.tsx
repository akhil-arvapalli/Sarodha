"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { ProductImage } from "@/components/product-image";
import { formatINR, DELIVERY_FEE, FREE_DELIVERY_ABOVE } from "@/lib/format";
import { OrderChoice } from "@/components/order-choice";

export default function CartPage() {
  const { lines, subtotal, updateQty, remove } = useCart();
  const deliveryFee =
    lines.length === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const remaining = FREE_DELIVERY_ABOVE - subtotal;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-28">
        <h1 className="font-display text-3xl leading-tight text-ink">
          Your cart is empty
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
          Nothing on the bench is spoken for yet.
        </p>
        <Link href="/shop" className="btn-primary mt-8">
          See today&rsquo;s list
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-[2.5rem] leading-tight text-ink">
        Cart
      </h1>

      {/* free delivery nudge — a sentence and a hairline rule */}
      {remaining > 0 && (
        <div className="mt-6 rounded-[28px] border-[1.5px] border-line bg-surface px-5 py-4">
          <p className="text-[14px] font-medium text-ink">
            Add {formatINR(remaining)} more for free delivery
          </p>
          <div className="mt-2.5 h-px w-full max-w-xs bg-line">
            <div
              className="h-px bg-accent transition-all duration-500"
              style={{
                width: `${Math.min(100, (subtotal / FREE_DELIVERY_ABOVE) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {lines.map((line) => (
            <div
              key={line.product_id}
              className="flex gap-4 rounded-[28px] border-[1.5px] border-line bg-surface p-4"
            >
              <Link
                href={`/product/${line.product_id}`}
                className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-surface-2"
              >
                {line.image_url && (
                  <ProductImage
                    src={line.image_url}
                    alt={line.name}
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </Link>
              <div className="flex flex-1 flex-col justify-between py-0.5">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/product/${line.product_id}`}
                    className="font-product text-[16px] leading-snug text-ink transition-colors hover:text-accent"
                  >
                    {line.name}
                  </Link>
                  <button
                    onClick={() => remove(line.product_id)}
                    className="flex h-9 w-9 items-center justify-center text-ink-3 transition-colors hover:text-accent"
                    aria-label={`Remove ${line.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border-[1.5px] border-ink">
                    <button
                      onClick={() => updateQty(line.product_id, line.qty - 1)}
                      className="flex h-11 w-11 items-center justify-center text-ink-2 transition-colors hover:text-ink"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    <span className="w-9 text-center text-sm font-medium text-ink">
                      {line.qty}
                    </span>
                    <button
                      onClick={() => updateQty(line.product_id, line.qty + 1)}
                      className="flex h-11 w-11 items-center justify-center text-ink-2 transition-colors hover:text-ink"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                  <span className="font-product text-lg text-ink">
                    {formatINR(line.price * line.qty)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-[28px] border-[1.5px] border-line bg-surface lg:sticky lg:top-28">
          <div className="border-b border-line px-6 py-4">
            <h2 className="font-product text-lg text-ink">Summary</h2>
          </div>
          <div className="px-6 py-5">
            <div className="space-y-2.5 text-[14px]">
              <div className="flex justify-between text-ink-2">
                <span>Subtotal</span>
                <span className="font-medium text-ink">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-ink-2">
                <span>Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="font-medium text-ok">Free</span>
                  ) : (
                    formatINR(deliveryFee)
                  )}
                </span>
              </div>
              {remaining > 0 && (
                <p className="text-caption text-ink-3">
                  {formatINR(remaining)} more unlocks free delivery
                </p>
              )}
              <div className="hairline" />
              <div className="flex justify-between font-display text-xl text-ink">
                <span>Total</span>
                <span>{formatINR(subtotal + deliveryFee)}</span>
              </div>
            </div>
            <OrderChoice lines={lines} deliveryFee={deliveryFee} />
          </div>
        </aside>
      </div>
    </div>
  );
}
