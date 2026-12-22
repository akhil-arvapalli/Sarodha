import { ShopBench } from "@/components/shop/shop-bench";
import { Awning } from "@/components/shop/awning";
import { OccasionLine } from "@/components/shop/occasion-line";
import { getProducts, getCategories } from "@/lib/data";
import { withPreviewCategories, withPreviewProducts } from "@/lib/preview-catalogue";
import { CutoffClock } from "@/components/home/cutoff-clock";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Shop",
};

export default async function ShopPage() {
  const [rawProducts, rawCategories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);
  const products = withPreviewProducts(rawProducts);
  const categories = withPreviewCategories(rawCategories);

  return (
    <div>
      <Awning />
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 md:pt-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h1 className="font-display text-[clamp(2.75rem,1.5rem+5.5vw,5.75rem)] leading-[0.94] text-ink">
              The shop
            </h1>
            <div className="mt-4">
              <OccasionLine />
            </div>
            <p className="mt-3 max-w-md text-[1.0625rem] leading-snug text-ink-2">
              Every bouquet on the bench right now. Prices and counts update
              live as the day sells.
            </p>
          </div>
          <CutoffClock />
        </div>

        <ShopBench initialProducts={products} categories={categories} />
      </div>
    </div>
  );
}
