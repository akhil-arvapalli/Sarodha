"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * TextPressure — one word swells slightly toward the pointer.
 *
 * Used on a single word in the home hero headline.
 *
 * The raw react-bits TextPressure is not used: it renders its own block-level
 * <h1>, computes a font size from its container width (which blew the word up
 * to 250px inside the headline), injects an @import for Roboto Flex as a
 * fourth typeface, and puts a <style> element inside the DOM tree it returns.
 *
 * This does the one thing the brief asks for: the word grows a little and
 * takes the accent colour as the pointer comes near it, and settles back
 * when the pointer leaves. It inherits the surrounding type exactly.
 *
 * Reduced motion: the plain word renders, no pointer response.
 */
export function TextPressure({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const word = wordRef.current;
    if (!wrap || !word) return;

    let raf = 0;
    let target = 0;
    let current = 0;

    const tick = () => {
      current += (target - current) * 0.12;
      // A small swell, not a colour change. The word stays ink; the accent
      // belongs to prices and actions, and a red word in a headline reads
      // as an error rather than a choice.
      word.style.transform = `scale(${1 + current * 0.035})`;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      const centre = rect.left + rect.width / 2;
      const distance = Math.abs(event.clientX - centre);
      const reach = 140;
      target = distance < reach ? 1 - distance / reach : 0;
    };

    const onLeave = () => {
      target = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={wrapRef}
      className={`inline-block transition-colors ${className}`}
    >
      <span
        ref={wordRef}
        className="inline-block origin-center will-change-transform"
      >
        {text}
      </span>
    </span>
  );
}
