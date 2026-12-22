import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { formatINR, FREE_DELIVERY_ABOVE } from "@/lib/format";
import { getProduct, getProducts } from "@/lib/data";
import { AddToCartBox } from "@/components/add-to-cart-box";
import { MobileBuyBar } from "@/components/mobile-buy-bar";
import { ProductCard } from "@/components/product-card";
import { ProductMedia } from "@/components/product-media";
import { previewProduct, withPreviewProducts } from "@/lib/preview-catalogue";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type Props = PageProps<"/product/[id]">;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = (await getProduct(id)) ?? previewProduct(id);
  return { title: product?.name ?? "Flower" };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = (await getProduct(id)) ?? previewProduct(id);
  if (!product) notFound();

  const all = withPreviewProducts(await getProducts());
  // Same category first, then fill the row with anything else — a single
  // card in a four-column grid reads as a mistake.
  const sameCategory = all.filter(
    (p) => p.category_id === product.category_id && p.id !== product.id
  );
  const related = [
    ...sameCategory,
    ...all.filter(
      (p) => p.category_id !== product.category_id && p.id !== product.id
    ),
  ].slice(0, 4);

  const facts = [
    "Arranged on the morning of delivery",
    "Order by 2 PM for same-day delivery",
    `Free delivery above ${formatINR(FREE_DELIVERY_ABOVE)}`,
    "UPI, cards and netbanking via Razorpay",
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pt-12">
      {/* breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-[14px] text-ink-3">
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <Link href="/shop" className="transition-colors hover:text-ink">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span className="max-w-[40vw] truncate font-semibold text-ink">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] bg-surface-2">
            <ProductMedia
              product={product}
              sizes="(max-width: 768px) 100vw, 550px"
              priority
            />
            {product.is_bestseller && (
              <span className="absolute left-4 top-4 rounded-full bg-jasmine px-3.5 py-1.5 text-[13px] font-bold text-ink">
                Bestseller
              </span>
            )}
          </div>
        </div>

        <div className="md:pt-4">
          <h1 className="font-display text-[clamp(2.5rem,1.6rem+3.6vw,4.25rem)] leading-[0.95] text-ink">
            {product.name}
          </h1>
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-[2.5rem] leading-none text-accent">
              {formatINR(product.price)}
            </span>
            {product.compare_price &&
              product.compare_price > product.price && (
                <span className="text-lg text-ink-3 line-through">
                  {formatINR(product.compare_price)}
                </span>
              )}
          </div>

          <p className="mt-6 max-w-[46ch] text-lead leading-snug text-ink-2">
            {product.description}
          </p>

          <div data-buy-box className="mt-8 rounded-[28px] border-[1.5px] border-ink bg-surface p-5 sm:p-6">
            <AddToCartBox product={product} />
          </div>

          <ul className="mt-8 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {facts.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink-2">
                <span className="mt-[0.45em] h-2 w-2 shrink-0 rounded-full bg-marigold" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 text-title font-display leading-[0.98] text-ink">
            More from the bench
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <MobileBuyBar product={product} />
    </div>
  );
}
