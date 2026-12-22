"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawMagnet from "@/components/react-bits/Magnet/Magnet";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Magnet — the element is pulled a few pixels toward the pointer.
 *
 * Used on the hero primary action only.
 *
 * Reduced motion: no pointer tracking, the child renders untouched.
 */


export function Magnet({
  children,
  className = "",
  magnetStrength = 2,
  maxOffset = 14,
  padding = 0,
  wrapperClassName = "",
}: {
  children: ReactNode;
  className?: string;
  magnetStrength?: number;
  maxOffset?: number;
  padding?: number;
  wrapperClassName?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <span className={`inline-block ${wrapperClassName}`}>{children}</span>;
  }

  return (
    <RawMagnet
      className={className}
      wrapperClassName={wrapperClassName}
      magnetStrength={magnetStrength}
      maxOffset={maxOffset}
      padding={padding}
      disabled={false}
    >
      {children}
    </RawMagnet>
  );
}
