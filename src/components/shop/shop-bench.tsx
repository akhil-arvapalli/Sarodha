"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useRealtimeProducts } from "@/hooks/use-realtime-products";
import { ProductCard } from "@/components/product-card";
import { ProductFeature } from "@/components/product-feature";
import { TiltedCard } from "@/components/interactive/TiltedCard";
import type { Category, Product } from "@/lib/types";
import { colourOf, flowerFor, type Colour } from "@/lib/flower-kind";
import { ShopNote } from "@/components/shop/shop-note";

/** Prices are stored in paise. */
const BUDGETS = [
  { id: "any", label: "Any budget", phrase: "", test: () => true },
  { id: "under-800", label: "Under ₹800", phrase: "under ₹800", test: (p: number) => p < 80_000 },
  {
    id: "800-1200",
    label: "₹800 to ₹1,200",
    phrase: "from ₹800 to ₹1,200",
    test: (p: number) => p >= 80_000 && p <= 120_000,
  },
  { id: "over-1200", label: "Over ₹1,200", phrase: "over ₹1,200", test: (p: number) => p > 120_000 },
] as const;

const SORTS = [
  { id: "pick", label: "Florist’s order" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "fewest", label: "Fewest left first" },
] as const;

type BudgetId = (typeof BUDGETS)[number]["id"];
type SortId = (typeof SORTS)[number]["id"];

/**
 * The shop: a filter bar that follows the page down, and the bench below it.
 * In the florist's own order the bench opens with one large card, the
 * bouquet they would hand you first.
 */
export function ShopBench({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const products = useRealtimeProducts(initialProducts);
  const [cat, setCat] = useState<string>("all");
  const [budget, setBudget] = useState<BudgetId>("any");
  const [sort, setSort] = useState<SortId>("pick");
  const [colour, setColour] = useState<string>("any");

  const budgetRule = BUDGETS.find((b) => b.id === budget) ?? BUDGETS[0];
  const inBudget = useMemo(
    () => products.filter((p) => budgetRule.test(p.price)),
    [products, budgetRule],
  );

  // Colours are read from the bouquets' names, so a new bouquet joins its
  // colour with no extra work. Only colours actually on the bench are offered.
  const colours = useMemo(() => {
    const seen = new Map<string, Colour>();
    for (const p of products) {
      const c = colourOf(p.name);
      if (c && !seen.has(c.id)) seen.set(c.id, c);
    }
    return [...seen.values()];
  }, [products]);
  const colourNow = colours.find((c) => c.id === colour) ?? null;

  const options = useMemo(
    () => [{ id: "all", name: "Everything" }, ...categories],
    [categories],
  );

  const { list, pick } = useMemo(() => {
    const inCat = cat === "all" ? inBudget : inBudget.filter((p) => p.category_id === cat);
    const matching = colourNow ? inCat.filter((p) => colourOf(p.name)?.id === colourNow.id) : inCat;
    const inStock = matching.filter((p) => p.stock > 0);
    const soldOut = matching.filter((p) => p.stock <= 0);

    if (sort === "price-asc") inStock.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") inStock.sort((a, b) => b.price - a.price);
    if (sort === "fewest") inStock.sort((a, b) => a.stock - b.stock);

    // The large card only appears in the florist's own order, and only when
    // there are enough bouquets around it to make a bench.
    let pick: Product | null = null;
    if (sort === "pick" && inStock.length >= 3) {
      pick =
        inStock.find((p) => p.is_bestseller && p.is_featured) ??
        inStock.find((p) => p.is_bestseller) ??
        inStock[0];
    }
    const rest = pick ? inStock.filter((p) => p.id !== pick.id) : inStock;
    // sold-out bouquets always go to the end of the bench
    return { list: [...(pick ? [pick] : []), ...rest, ...soldOut], pick };
  }, [inBudget, cat, sort, colourNow]);

  const filtered = cat !== "all" || budget !== "any" || !!colourNow;
  const changed = filtered || sort !== "pick";
  const reset = () => {
    setCat("all");
    setBudget("any");
    setSort("pick");
    setColour("any");
  };

  const catName = options.find((o) => o.id === cat)?.name;
  const summary = [
    `${list.length}${colourNow ? ` ${colourNow.label.toLowerCase()}` : ""} ${list.length === 1 ? "bouquet" : "bouquets"}`,
    cat === "all" ? "on the bench" : `in ${catName}`,
    budgetRule.phrase,
  ]
    .filter(Boolean)
    .join(" ");

  const pickers = (
    <>
      <Picker label="Budget" value={budget} active={budget !== "any"} onChange={(v) => setBudget(v as BudgetId)}>
        {BUDGETS.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label}
          </option>
        ))}
      </Picker>
      <Picker label="Sort by" value={sort} active={sort !== "pick"} onChange={(v) => setSort(v as SortId)}>
        {SORTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </Picker>
    </>
  );

  return (
    <div>
      {/* On a phone only the category row follows the page down; budget and
          sort stay here at the top so the sticky bar is one row, not two. */}
      <div className="mb-3 flex gap-2 lg:hidden">{pickers}</div>

      <div className={`shop-bar z-30 ${categories.length > 0 ? "" : "max-lg:hidden"}`}>
        <div className="flex flex-col gap-2 rounded-[28px] border-[1.5px] border-ink bg-jasmine p-2 shadow-[0_4px_0_0_var(--color-ink)] lg:flex-row lg:items-center lg:justify-between">
          {categories.length > 0 && (
            <nav
              aria-label="Product categories"
              // the row fades out at the right edge on a phone, to show it scrolls
              className="flex gap-1 overflow-x-auto pr-7 [mask-image:linear-gradient(to_right,#000_calc(100%-2.25rem),transparent)] [scrollbar-width:none] lg:pr-0 lg:[mask-image:none] [&::-webkit-scrollbar]:hidden"
            >
              {options.map((c) => {
                const active = c.id === cat;
                const count =
                  c.id === "all"
                    ? inBudget.length
                    : inBudget.filter((p) => p.category_id === c.id).length;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    aria-pressed={active}
                    data-flower={flowerFor(c.name)?.kind}
                    data-flower-color={flowerFor(c.name)?.color}
                    className={`relative min-h-[44px] shrink-0 rounded-full px-4 text-[15px] font-semibold transition-colors sm:px-5 ${
                      active ? "text-jasmine" : "text-ink hover:bg-marigold-soft"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="shop-cat-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">
                      {c.name}
                      <span className={`ml-2 text-[13px] tabular-nums ${active ? "text-jasmine/70" : "text-ink-3"}`}>
                        {count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          )}

          <div className="hidden gap-2 lg:flex">{pickers}</div>
        </div>
      </div>

      {colours.length > 1 && (
        <div
          role="group"
          aria-label="Filter by colour"
          className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <span className="mr-1.5 shrink-0 text-[14px] font-semibold text-ink-2">Colour</span>
          {colours.map((c) => {
            const active = c.id === colour;
            return (
              <button
                key={c.id}
                onClick={() => setColour(active ? "any" : c.id)}
                aria-pressed={active}
                // the cursor's lotus takes the colour it is over
                data-flower="bloom"
                data-flower-color={c.hex}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] pl-2.5 pr-4 text-[14px] font-semibold transition-colors ${
                  active
                    ? "border-ink bg-ink text-jasmine"
                    : "border-line-strong bg-surface text-ink hover:border-ink"
                }`}
              >
                <svg viewBox="-11 -21 22 27" className="petal-swatch h-7 w-6" aria-hidden>
                  <path
                    d="M0 4C-9.5 -2 -9 -12.5 0 -19.5C9 -12.5 9.5 -2 0 4Z"
                    fill={c.hex}
                    stroke={active ? "var(--color-jasmine)" : "var(--color-ink)"}
                    strokeWidth="1.5"
                  />
                </svg>
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mb-7 mt-5 flex min-h-[2rem] flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p aria-live="polite" className="text-[15px] font-semibold text-ink-2">
          {summary}
        </p>
        {changed && (
          <button onClick={reset} className="link-rule text-[15px] font-semibold text-ink">
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => {
            const feature = p.id === pick?.id;
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className={feature ? "col-span-2 md:row-span-2" : undefined}
              >
                {feature ? (
                  <ProductFeature product={p} />
                ) : (
                  <TiltedCard className="block">
                    <ProductCard product={p} priority={i < 5} note={i} />
                  </TiltedCard>
                )}
              </motion.div>
            );
          })}
          {list.length > 0 && (
            <motion.div
              key="shop-note"
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <ShopNote />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {list.length === 0 && (
        <div className="rounded-[28px] bg-surface-2 px-6 py-14 sm:px-10">
          <p className="font-display text-subtitle text-ink">
            {filtered ? "Nothing on the bench matches that." : "The bench is empty right now."}
          </p>
          <p className="mt-2 max-w-md text-[15px] text-ink-2">
            {filtered
              ? "Stock changes through the day. Widen the budget or look at everything."
              : "Stock changes through the day. Call us and we will tie one to order."}
          </p>
          {filtered && (
            <button onClick={reset} className="btn-secondary mt-6">
              Show everything
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** A native select dressed as a pill: the phone's own picker is the fastest one. */
function Picker({
  label,
  value,
  active,
  onChange,
  children,
}: {
  label: string;
  value: string;
  active: boolean;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative flex-1 lg:flex-none">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full cursor-pointer appearance-none rounded-full border-[1.5px] border-ink pl-4 pr-10 text-[14.5px] font-semibold text-ink transition-colors hover:bg-marigold-soft ${
          active ? "bg-marigold" : "bg-jasmine"
        }`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" aria-hidden />
    </label>
  );
}
