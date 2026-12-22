"use client";

import { useEffect, useRef } from "react";
import { pluck, SWARAS } from "@/lib/veena";
import { SoundToggle, useSound } from "@/components/sound-toggle";

const N = 6;
const NAMES = [...SWARAS, "Sa"];
type StringState = { amp: number; at: number; xp: number };

/** Where string `i` rests, as a fraction of the band's height. */
const rest = (i: number) => (i + 0.75) / (N + 0.5);

/**
 * Six strings stretched across the page. Crossing one with the pointer (or
 * tapping it) plucks it: the string swings the way a plucked string does, a
 * triangle that settles into its harmonics, and sounds its note if the
 * visitor has turned sound on. The names down the side are buttons, so the
 * strings can be played from the keyboard too.
 */
export function VeenaStrings() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const play = useRef<(i: number, xp?: number, force?: number) => void>(() => {});
  const on = useSound();

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!el || !cv || !g) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const strings: StringState[] = Array.from({ length: N }, () => ({ amp: 0, at: 0, xp: 0.5 }));
    let W = 0;
    let H = 0;
    let raf = 0;
    let lastY: number | null = null;
    let lastT = 0;

    const draw = (now: number) => {
      raf = 0;
      g.clearRect(0, 0, W, H);
      let live = false;
      for (let i = 0; i < N; i++) {
        const s = strings[i];
        const age = (now - s.at) / 1000;
        const a = still ? 0 : s.amp * Math.exp(-age * 2.1);
        const moving = a > 0.12;
        if (moving) live = true;
        const y0 = rest(i) * H;
        const speed = 24 + i * 5;
        g.beginPath();
        for (let k = 0; k <= 72; k++) {
          const x = k / 72;
          let d = 0;
          if (moving) {
            // Fourier series of a string pulled to a point at xp and let go
            for (let n = 1; n <= 5; n++) {
              d += (Math.sin(n * Math.PI * s.xp) / (n * n)) * Math.sin(n * Math.PI * x) * Math.cos(n * speed * age);
            }
          }
          const y = y0 + a * d * 1.3;
          if (k) g.lineTo(x * W, y);
          else g.moveTo(0, y);
        }
        const w = 3 - i * 0.36;
        if (a > 1) {
          // the blur of a string still moving
          g.globalAlpha = Math.min(0.22, a / 70);
          g.lineWidth = w + a * 0.55;
          g.strokeStyle = "#ffd98a";
          g.stroke();
        }
        g.globalAlpha = 1;
        g.lineWidth = w;
        g.strokeStyle = "#f6b233";
        g.stroke();
      }
      if (live) raf = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };

    const hit = (i: number, xp = 0.5, force = 0.8) => {
      const s = strings[i];
      s.amp = 8 + force * 24;
      s.at = performance.now();
      s.xp = Math.min(0.92, Math.max(0.08, xp));
      pluck(i, force);
      kick();
    };
    play.current = hit;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const y = e.clientY - r.top;
      const now = performance.now();
      if (lastY !== null) {
        const v = Math.abs(y - lastY) / Math.max(1, now - lastT);
        for (let i = 0; i < N; i++) {
          const sy = rest(i) * H;
          if ((lastY - sy) * (y - sy) < 0) hit(i, (e.clientX - r.left) / r.width, Math.min(1, 0.35 + v * 0.45));
        }
      }
      lastY = y;
      lastT = now;
    };
    const onLeave = () => {
      lastY = null;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      const r = el.getBoundingClientRect();
      const y = e.clientY - r.top;
      let best = 0;
      let dist = Infinity;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(rest(i) * H - y);
        if (d < dist) {
          dist = d;
          best = i;
        }
      }
      if (dist < 44) hit(best, (e.clientX - r.left) / r.width, 0.9);
    };

    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <section aria-labelledby="strings-title" className="relative overflow-hidden bg-carbon-2 text-jasmine">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-4 pt-16 sm:px-6 lg:pt-24">
        <div>
          <h2 id="strings-title" className="text-title font-display leading-[0.98]">
            There is a veena in our lotus.
          </h2>
          <p className="mt-4 max-w-md text-lead leading-snug text-jasmine/75">
            <span className="hidden [@media(hover:hover)]:inline">Run your pointer across the strings.</span>
            <span className="[@media(hover:hover)]:hidden">Tap a string.</span>{" "}
            {on ? "Five notes of raga Mohanam, so nothing you play can clash." : "Turn the sound on to hear it."}
          </p>
        </div>
        <SoundToggle
          label
          className="inline-flex min-h-12 items-center gap-2.5 rounded-full border-[1.5px] border-marigold px-5 text-[15px] font-semibold text-marigold transition-colors hover:bg-marigold hover:text-ink aria-pressed:bg-marigold aria-pressed:text-ink"
        />
      </div>

      <div ref={wrap} className="strings relative mt-8 h-[260px] w-full touch-pan-y sm:h-[340px]">
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        {/* the bridge and the nut */}
        <span aria-hidden className="absolute inset-y-6 left-0 w-2 rounded-r bg-marigold-deep sm:left-[4.25rem]" />
        <span aria-hidden className="absolute inset-y-6 right-0 w-2 rounded-l bg-marigold-deep" />
        <ul>
          {NAMES.map((name, i) => (
            <li key={i} className="absolute left-0 hidden -translate-y-1/2 sm:block" style={{ top: `${rest(i) * 100}%` }}>
              <button
                type="button"
                onClick={() => play.current(i, 0.3, 0.85)}
                aria-label={`Pluck ${name}${i === 5 ? ", the upper one" : ""}`}
                className="flex h-9 w-[4.25rem] items-center justify-center rounded-r-full bg-carbon text-[13px] font-semibold text-marigold transition-colors hover:bg-marigold hover:text-ink"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
