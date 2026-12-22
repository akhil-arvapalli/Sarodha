"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * ElasticSlider — the category filter on the shop grid.
 *
 * The slider's elastic edge is the tell that it is a real control rather
 * than a row of tabs. It sits above the product grid and drives the category
 * selection.
 *
 * Reduced motion: the raw slider is not rendered. The caller is expected to
 * fall back to a plain list of buttons in that case, so this returns null
 * and the page renders its own fallback.
 */

const RawElasticSlider = dynamic(
  () => import("@/components/react-bits/ElasticSlider/ElasticSlider"),
  { ssr: false }
);

export function ElasticSlider({
  value,
  maxValue,
  onChange,
  labels,
  className = "",
}: {
  value: number;
  maxValue: number;
  onChange: (value: number) => void;
  labels: string[];
  className?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return null;
  }

  return (
    <div className={className}>
      <RawElasticSlider
        value={value}
        maxValue={maxValue}
        onChange={onChange}
        isStepped
        stepSize={1}
        valuePosition="top"
        ticks={false}
        thumb
        formatValue={(v) => labels[v] ?? ""}
        // The raw component ships speaker icons at each end. A florist's
        // category filter does not need volume controls.
        leftIcon={null}
        rightIcon={null}
        // Token colours, not the raw component's defaults (which include a
        // raw #ffffff thumb).
        trackColor="var(--color-line)"
        rangeColor="var(--color-accent)"
        thumbColor="var(--color-surface)"
        ariaLabel="Product category"
      />
    </div>
  );
}
