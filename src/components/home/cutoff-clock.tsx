"use client";

import { useEffect, useState } from "react";

const CUTOFF_HOUR = 14; // 2 PM, India time
const IST_OFFSET_MIN = 330;

/** Minutes left until today's 2 PM cut-off in IST; negative once it has passed. */
function minutesLeft(now: Date): number {
  const utcMin = now.getUTCHours() * 60 + now.getUTCMinutes();
  const istMin = (utcMin + IST_OFFSET_MIN) % 1440;
  return CUTOFF_HOUR * 60 - istMin;
}

/**
 * Live countdown to the same-day cut-off. Renders nothing until mounted so
 * the server and the browser never disagree about the time.
 */
export function CutoffClock() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(minutesLeft(new Date()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 20_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const open = left !== null && left > 0;
  const h = left !== null ? Math.floor(Math.max(0, left) / 60) : 0;
  const m = left !== null ? Math.max(0, left) % 60 : 0;

  return (
    <div
      className={`inline-flex min-h-[4.5rem] items-center gap-4 rounded-[24px] border-[1.5px] border-ink px-5 py-3 transition-colors ${
        left === null ? "bg-surface" : open ? "bg-marigold-soft" : "bg-surface-2"
      }`}
      aria-live="polite"
    >
      {left === null ? (
        <span className="text-[15px] text-ink-2">Order before 2 PM for delivery today.</span>
      ) : open ? (
        <>
          <span className="font-display text-[2.25rem] leading-none tabular-nums text-ink">
            {h > 0 && `${h}h `}
            {String(m).padStart(h > 0 ? 2 : 1, "0")}m
          </span>
          <span className="max-w-[14ch] text-[14px] font-semibold leading-tight text-ink-2">
            left to order for delivery today
          </span>
        </>
      ) : (
        <span className="max-w-[30ch] text-[15px] leading-snug text-ink-2">
          <strong className="text-ink">Today&rsquo;s rider has left.</strong> Order
          now and it is first out tomorrow morning.
        </span>
      )}
    </div>
  );
}
