"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let instance: Lenis | null = null;

/** Scroll to a y position, through Lenis when it is running. */
export function scrollToY(y: number, duration = 1.4) {
  if (instance) instance.scrollTo(y, { duration });
  else window.scrollTo({ top: y });
}

/** Jump instantly to a y position (used while dragging the scrollbar thumb). */
export function scrollToYImmediate(y: number) {
  if (instance) instance.scrollTo(y, { immediate: true });
  else window.scrollTo({ top: y, behavior: "auto" });
}

/**
 * Lenis smooth scrolling wired into GSAP ScrollTrigger.
 * Skipped entirely when the visitor prefers reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    instance = lenis;
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return <>{children}</>;
}
