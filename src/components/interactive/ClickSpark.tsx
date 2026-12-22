"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawClickSpark from "@/components/react-bits/ClickSpark/ClickSpark";
import type { CSSProperties, ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * ClickSpark — a small accent spark at the pointer on click.
 *
 * Confirms that a tap registered. Used on "Add to cart" only.
 *
 * Reduced motion: the spark layer is not rendered.
 */


export function ClickSpark({
  children,
  className = "",
  style,
  sparkColor = "#8a2436",
  sparkSize = 9,
  sparkCount = 8,
  duration = 480,
  shape = "line",
  glow = 0,
  layer = "front",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  sparkColor?: string;
  sparkSize?: number;
  sparkCount?: number;
  duration?: number;
  shape?: "line" | "streak" | "dot" | "star";
  glow?: number;
  layer?: "front" | "back";
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <RawClickSpark
      className={className}
      // The raw component hardcodes w-full / h-full on its root, which overflows
      // when it sits inside a flex row. Inline styles beat those utilities.
      style={{ width: "auto", height: "auto", ...style }}
      sparkColor={sparkColor}
      sparkSize={sparkSize}
      sparkCount={sparkCount}
      duration={duration}
      shape={shape}
      glow={glow}
      layer={layer}
    >
      {children}
    </RawClickSpark>
  );
}
