import Link from "next/link";
import { LiveProductGrid } from "@/components/live-product-grid";
import { FlowerStory } from "@/components/story/flower-story";
import { StoryWorld } from "@/components/story/story-world";
import { CutoffClock } from "@/components/home/cutoff-clock";
import { Occasions } from "@/components/home/occasions";
import { VeenaStrings } from "@/components/home/veena-strings";
import { getProducts } from "@/lib/data";
import { fetchWorkerProducts, mergeWorkerProducts } from "@/lib/inventory-catalogue";
import { PREVIEW_PRODUCTS, withPreviewProducts } from "@/lib/preview-catalogue";
import { FREE_DELIVERY_ABOVE } from "@/lib/format";
import { SplitText } from "@/components/interactive/SplitText";
import { CountUp } from "@/components/interactive/CountUp";
import { Magnet } from "@/components/interactive/Magnet";
import { REVIEWS, SITE } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [workerProducts, rawProducts] = await Promise.all([
    fetchWorkerProducts(),
    getProducts(),
  ]);
  const products =
    workerProducts.length > 0
      ? mergeWorkerProducts(workerProducts, [...rawProducts, ...PREVIEW_PRODUCTS])
      : withPreviewProducts(rawProducts);
  const featured = products.filter((p) => p.is_featured);
  const list = featured.length >= 4 ? [...featured, ...products.filter((p) => !p.is_featured)] : products;

  const promises = [
    { key: "cutoff", big: "2 PM", text: "Order before it and the bouquet is delivered today." },
    {
      key: "free",
      // counts up from zero when the band scrolls into view
      big: <CountUp to={FREE_DELIVERY_ABOVE / 100} prefix="₹" duration={1600} />,
      text: "Delivery is free on orders above this.",
    },
    {
      key: "live",
      big: (
        <span className="inline-flex items-center gap-[0.22em]">
          Live
          <span className="relative flex h-[0.26em] w-[0.26em]">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-70 motion-reduce:hidden" />
            <span className="relative h-full w-full rounded-full bg-accent" />
          </span>
        </span>
      ),
      text: "Stock counts are the real number of bouquets on the bench.",
    },
  ];

  return (
    <div>
      {/* the whole day of one bouquet, scrubbed by scroll */}
      <FlowerStory skipHref="#bench">
        <StoryWorld />
      </FlowerStory>

      {/* ---------------- today's bench ---------------- */}
      <section id="bench" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 pt-16 sm:px-6 lg:pb-28 lg:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <SplitText
              tag="h2"
              text="On the bench today"
              trigger="view"
              splitType="chars"
              effect="rise"
              className="text-title font-display leading-[0.98] text-ink"
            />
            <p className="mt-4 max-w-md text-lead leading-snug text-ink-2">
              Tied this morning. The count drops as the day sells.
            </p>
          </div>
          <CutoffClock />
        </div>

        <div className="mt-12">
          <LiveProductGrid initialProducts={list} categories={[]} limit={8} />
        </div>
      </section>

      {/* ---------------- the strings ---------------- */}
      <VeenaStrings />

      {/* ---------------- three promises ---------------- */}
      <section className="grain relative bg-marigold">
        <ul className="relative z-[1] mx-auto grid max-w-6xl divide-ink/25 px-4 sm:px-6 md:grid-cols-3 md:divide-x-[1.5px]">
          {promises.map((p) => (
            <li key={p.key} className="border-b-[1.5px] border-ink/25 py-9 last:border-b-0 md:border-b-0 md:px-8 md:py-14 md:first:pl-0 md:last:pr-0">
              <p className="font-wordmark text-[clamp(3rem,2rem+4vw,5rem)] leading-none text-ink">
                {p.big}
              </p>
              <p className="mt-3 max-w-[24ch] text-[1.0625rem] font-medium leading-snug text-ink">
                {p.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- reviews ---------------- */}
      {REVIEWS.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <SplitText
              tag="h2"
              text="What customers said"
              trigger="view"
              splitType="chars"
              effect="rise"
              className="text-title font-display leading-[0.98] text-ink"
            />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {REVIEWS.map((t, i) => (
              <figure
                key={t.name}
                className={`rounded-[28px] p-7 ${["bg-accent-soft", "bg-marigold-soft", "bg-leaf-soft"][i % 3]}`}
              >
                <blockquote className="font-product text-[1.25rem] leading-snug text-ink">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-5 text-[14px] font-semibold text-ink-2">
                  {t.name}
                  <span className="block font-normal text-ink-3">{t.detail}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- events ---------------- */}
      <section id="events" className="scroll-mt-24 bg-ink text-jasmine">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6">
            <SplitText
              tag="h2"
              text="We also dress whole rooms"
              trigger="view"
              splitType="chars"
              effect="rise"
              className="text-title font-display leading-[0.98]"
            />
            <p className="mt-5 max-w-md text-lead leading-snug text-jasmine/75">
              Weddings, poojas, birthdays, office desks. Tell us the date and
              the address and a stylist calls you back the same working day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Magnet>
                <Link href="/decorations" className="btn-accent">
                  Request a call back
                </Link>
              </Magnet>
              <a
                href={`tel:${SITE.phoneTel}`}
                className="btn-secondary !border-jasmine/50 !text-jasmine hover:!bg-jasmine hover:!text-ink"
              >
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Occasions />
          </div>
        </div>
      </section>
    </div>
  );
}
