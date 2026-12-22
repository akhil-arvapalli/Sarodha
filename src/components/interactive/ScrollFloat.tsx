"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * ScrollFloat — text drifts a few pixels as it enters view, once.
 *
 * Used on section headings.
 *
 * The raw react-bits ScrollFloat is not used: it hardcodes an <h2> and applies
 * a huge centred black weight to the text, which fights both the type scale
 * and the left-aligned rule. This does the one thing we want — a small
 * vertical drift on entry — without imposing a tag or a size.
 *
 * Content is only ever hidden when it is genuinely below the fold. Anything
 * already on screen, or anything the observer never reports, stays visible.
 * A hidden heading is worse than a heading that does not animate.
 *
 * Reduced motion: the children render in place, with no drift.
 */
export function ScrollFloat({
  children,
  className = "",
  distance = 12,
  duration = 0.8,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;

    // Only hide what is actually below the fold.
    const rect = el.getBoundingClientRect();
    const belowFold = rect.top > window.innerHeight;
    if (!belowFold) return;

    el.style.opacity = "0";
    el.style.transform = `translateY(${distance}px)`;

    const reveal = () => {
      el.style.transition = `opacity ${duration}s ease, transform ${duration}s cubic-bezier(0.16, 1, 0.3, 1)`;
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -10% 0px" }
    );

    observer.observe(el);

    // Safety net: never leave content hidden.
    const failsafe = window.setTimeout(() => {
      if (el.style.opacity === "0") {
        reveal();
        observer.disconnect();
      }
    }, 1200);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [reduced, distance, duration]);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
