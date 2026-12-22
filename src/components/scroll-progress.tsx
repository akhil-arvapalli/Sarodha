"use client";

import { useEffect, useRef } from "react";

/**
 * The page's scrollbar is hidden; this brass string along the top edge shows
 * how far down you are instead. It is a string, so it shivers when the page
 * moves under it and settles when the page stops.
 */
export function ScrollProgress() {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = path.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let amp = 0;
    let shown = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();

    const target = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, window.scrollY / max) : 0;
    };
    const frame = (now: number) => {
      raf = 0;
      const t = target();
      shown += (t - shown) * 0.2;
      amp *= 0.93;
      const x = shown * window.innerWidth;
      const bow = still ? 0 : amp * Math.sin((now / 1000) * 2 * Math.PI * 11);
      el.setAttribute("d", `M0 5 Q${x / 2} ${5 + bow * 2} ${x} 5`);
      if (Math.abs(t - shown) > 0.0005 || amp > 0.2) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      const now = performance.now();
      const v = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastT);
      lastY = window.scrollY;
      lastT = now;
      amp = Math.min(4, Math.max(amp, v * 1.5));
      if (!raf) raf = requestAnimationFrame(frame);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <svg aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[10px] w-full overflow-visible">
      <path ref={path} d="M0 5 Q0 5 0 5" fill="none" stroke="var(--color-marigold)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
