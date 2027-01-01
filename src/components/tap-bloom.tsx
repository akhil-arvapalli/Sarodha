"use client";

import { useEffect, useState } from "react";
import { ACCENT, KINDS, Petals, type Kind } from "@/components/flower-cursor";
import { flowerFromKey } from "@/lib/flower-kind";

/**
 * The touch-screen counterpart of the flower cursor. A phone has no pointer
 * to dress, so a flower blooms just above the spot that was tapped and then
 * drifts away: the bouquet's own flower when a bouquet is tapped, a plain
 * five-petal bloom anywhere else.
 *
 * Only a tap counts. A swipe to scroll, a long press and a mouse click do
 * not, and nothing is drawn with reduced motion.
 */

type Bloom = { id: number; x: number; y: number; kind: Kind; color: string };

const LIFETIME = 900;

export function TapBloom() {
  const [blooms, setBlooms] = useState<Bloom[]>([]);

  useEffect(() => {
    let start: { x: number; y: number; t: number; pointer: number } | null = null;
    let n = 0;
    const timers = new Set<number>();

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      start = { x: e.clientX, y: e.clientY, t: e.timeStamp, pointer: e.pointerId };
    };

    const onUp = (e: PointerEvent) => {
      const s = start;
      start = null;
      if (!s || e.pointerId !== s.pointer) return;
      const moved = Math.hypot(e.clientX - s.x, e.clientY - s.y);
      if (e.timeStamp - s.t > 450 || moved > 12) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const flower =
        e.target instanceof Element ? e.target.closest("[data-flower], [data-animation-key]") : null;
      const resolved = flowerFromKey(flower?.getAttribute("data-animation-key"));
      const named = (flower?.getAttribute("data-flower") as Kind | null) ?? resolved?.kind ?? null;
      const id = ++n;
      const bloom: Bloom = {
        id,
        x: e.clientX,
        y: e.clientY,
        kind: named && KINDS.includes(named) ? named : "bloom",
        color: flower?.getAttribute("data-flower-color") ?? resolved?.color ?? ACCENT,
      };
      // a few at most, so fast tapping cannot pile them up
      setBlooms((list) => [...list.slice(-3), bloom]);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        setBlooms((list) => list.filter((b) => b.id !== id));
      }, LIFETIME);
      timers.add(timer);
    };

    // the browser cancels the pointer when a touch turns into a scroll
    const onCancel = () => {
      start = null;
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onCancel, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return (
    <>
      {blooms.map((b) => (
        <svg
          key={b.id}
          aria-hidden
          viewBox="-24 -24 48 48"
          width="64"
          height="64"
          className="tap-bloom pointer-events-none fixed z-[200] overflow-visible"
          // sits a little above the fingertip, which is still leaving the glass
          style={{ left: b.x - 32, top: b.y - 62 }}
        >
          <Petals kind={b.kind} color={b.color} />
        </svg>
      ))}
    </>
  );
}
