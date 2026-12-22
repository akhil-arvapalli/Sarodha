"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * CountUp — a number counts up once when it enters view.
 *
 * Written directly rather than wrapping the react-bits CountUp: the raw
 * component animates via motion's useInView and renders "0" until it mounts,
 * which left a visible 0 on the page whenever the section was already in
 * view on load. This renders the final value immediately and only counts up
 * if the element has not yet been seen.
 *
 * Reduced motion: the final value renders and nothing animates.
 */
export function CountUp({
  to,
  className = "",
  duration = 1400,
  prefix = "",
  suffix = "",
}: {
  to: number;
  className?: string;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(to);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (reduced || started) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let startTime = 0;

    const run = (now: number) => {
      if (!startTime) startTime = now;
      const t = Math.min(1, (now - startTime) / duration);
      // ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(to * eased));
      if (t < 1) {
        raf = requestAnimationFrame(run);
      } else {
        setDisplay(to);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setStarted(true);
          observer.disconnect();
          raf = requestAnimationFrame(run);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration, reduced, started]);

  const formatted = display.toLocaleString("en-IN");

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
