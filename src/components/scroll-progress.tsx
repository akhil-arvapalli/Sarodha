"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { scrollToY } from "@/components/smooth-scroll";
import { storyBloom } from "@/lib/story-bloom";
import { storyRailBridge, type StoryMilestoneId } from "@/lib/story-rail";

interface Milestone {
  id: StoryMilestoneId;
  label: string;
  chapterIndex?: number;
  selector?: string;
}

const HOME_MILESTONES: Milestone[] = [
  { id: "farm", label: "Farm", chapterIndex: 0 },
  { id: "studio", label: "Studio", chapterIndex: 1 },
  { id: "road", label: "Road", chapterIndex: 2 },
  { id: "door", label: "Door", chapterIndex: 3 },
  { id: "bench", label: "Bench", selector: "#bench" },
  { id: "events", label: "Events", selector: "#events" },
];

const LOTUS_PETAL_D = "M0 0C-3.4 -3.2 -3.2 -8.2 0 -11.5C3.2 -8.2 3.4 -3.2 0 0Z";
const PETAL_ANGLES = [-120, -75, -35, 35, 75, 120, 0] as const;

/**
 * Quiet vertical side scroll rail replacing the top horizontal bar.
 *
 * - On `lg+` viewports it rests almost invisible on the right edge (hairline
 *   track at ~0.15 opacity with a tiny petal dot). Hovering, focusing, or
 *   moving the pointer near the right edge smoothly reveals the full track,
 *   story/page milestone labels, and the blooming lotus scrubber.
 * - On touch / smaller screens it shows only a compact, non-interactive edge
 *   hairline so it never crowds the header or intercepts taps.
 */
export function ScrollProgress() {
  const desktopFillRef = useRef<HTMLDivElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);
  const restDotRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [hasStory, setHasStory] = useState(false);
  const [activeId, setActiveId] = useState<StoryMilestoneId>("farm");
  const [nearEdge, setNearEdge] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    let raf = 0;
    let shown = 0;
    let bloom = 0;
    let lastActive: StoryMilestoneId = "farm";

    const getPageProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const resolveActive = (): StoryMilestoneId => {
      const snap = storyRailBridge.get();
      if (!snap.hasStory) return "farm";
      const eventsEl = document.getElementById("events");
      const benchEl = document.getElementById("bench");
      const probeY = window.scrollY + window.innerHeight * 0.42;

      if (eventsEl && probeY >= eventsEl.offsetTop) return "events";
      if (benchEl && probeY >= benchEl.offsetTop) return "bench";
      const ids: StoryMilestoneId[] = ["farm", "studio", "road", "door"];
      return snap.chapterIndex >= 0 ? (ids[snap.chapterIndex] ?? "door") : "farm";
    };

    const render = () => {
      raf = 0;
      const target = getPageProgress();
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      shown = still ? target : shown + (target - shown) * 0.22;

      const snap = storyRailBridge.get();
      const bloomTarget = snap.hasStory ? Math.max(bloom, target * 0.35) : target;
      const clampedShown = Math.min(1, Math.max(0, shown));
      const pct = Math.round(target * 100);

      if (desktopFillRef.current) {
        desktopFillRef.current.style.transform = `scaleY(${clampedShown})`;
      }
      if (mobileFillRef.current) {
        mobileFillRef.current.style.transform = `scaleY(${clampedShown})`;
      }
      if (restDotRef.current) {
        restDotRef.current.style.top = `${clampedShown * 100}%`;
      }
      if (scrubberRef.current) {
        scrubberRef.current.style.top = `${clampedShown * 100}%`;
        scrubberRef.current.style.setProperty("--rail-bloom", String(bloomTarget));
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${pct}%`;
      }

      const nextActive = resolveActive();
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveId(nextActive);
      }

      if (!still && Math.abs(target - shown) > 0.001) {
        raf = requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const stopStory = storyRailBridge.subscribe((snap) => {
      setHasStory(snap.hasStory);
      schedule();
    });

    const stopBloom = storyBloom.subscribe((val) => {
      bloom = val;
      schedule();
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const close = window.innerWidth - e.clientX <= 76;
      setNearEdge((prev) => (prev === close ? prev : close));
    };

    const onPointerLeaveWindow = () => setNearEdge(false);

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeaveWindow);

    return () => {
      cancelAnimationFrame(raf);
      stopStory();
      stopBloom();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeaveWindow);
    };
  }, []);

  const handleJump = (milestone: Milestone) => {
    if (milestone.chapterIndex !== undefined) {
      if (storyRailBridge.jumpToChapter(milestone.chapterIndex)) return;
    }
    if (milestone.selector) {
      const target = document.querySelector<HTMLElement>(milestone.selector);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 24;
        scrollToY(Math.max(0, y));
      }
    }
  };

  const revealed = hovered || focused || nearEdge;

  return (
    <>
      {/* Mobile / touch compact indicator (non-overlapping, pointer-events-none) */}
      <div
        aria-hidden
        className="pointer-events-none fixed right-1.5 top-1/2 z-40 h-28 w-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/15 lg:hidden"
      >
        <div
          ref={mobileFillRef}
          className="h-full w-full origin-top rounded-full bg-marigold/80"
          style={{ transform: "scaleY(0)" }}
        />
      </div>

      {/* Desktop hover/proximity-reveal vertical rail */}
      <nav
        aria-label="Page scroll rail"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
        className="fixed right-0 top-1/2 z-[60] hidden h-[min(70vh,28rem)] w-16 -translate-y-1/2 items-center justify-end pr-2.5 lg:flex"
      >
        {/* Resting state: hairline track + tiny petal dot (almost invisible) */}
        <div
          aria-hidden
          className={`pointer-events-none absolute right-3 top-1/2 h-44 w-[2px] -translate-y-1/2 rounded-full bg-ink/60 transition-opacity duration-300 ease-[var(--ease-petal)] motion-reduce:transition-none ${
            revealed ? "opacity-0" : "opacity-[0.15]"
          }`}
        >
          <div
            ref={restDotRef}
            className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-marigold"
            style={{ top: "0%" }}
          />
        </div>

        {/* Revealed state: expanded rail with milestones and blooming flower scrubber */}
        <div
          data-revealed={revealed}
          className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border border-ink/15 bg-jasmine/90 px-3 py-4 shadow-[0_12px_30px_-14px_rgba(46,10,24,0.3)] backdrop-blur-md transition-[opacity,transform] duration-300 ease-[var(--ease-petal)] motion-reduce:transition-none ${
            revealed
              ? "pointer-events-auto translate-x-0 opacity-100"
              : "pointer-events-none translate-x-2 opacity-0"
          }`}
        >
          {hasStory ? (
            <ol className="flex flex-col items-end gap-3.5 text-right">
              {HOME_MILESTONES.map((m) => {
                const active = activeId === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      tabIndex={revealed ? 0 : -1}
                      onClick={() => handleJump(m)}
                      className={`group flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[12px] font-semibold tracking-wide transition-colors ${
                        active ? "text-accent" : "text-ink-3 hover:text-ink"
                      }`}
                    >
                      <span>{m.label}</span>
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full transition-transform ${
                          active ? "scale-125 bg-accent" : "bg-ink/20 group-hover:bg-marigold"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <span
              ref={pctRef}
              className="min-w-[2.4rem] text-right text-[11px] font-bold tabular-nums text-ink-2"
            >
              0%
            </span>
          )}

          {/* Track + marigold fill + blooming lotus scrubber */}
          <div className="relative h-44 w-[2px] shrink-0 rounded-full bg-ink/15">
            <div
              ref={desktopFillRef}
              className="h-full w-full origin-top rounded-full bg-marigold"
              style={{ transform: "scaleY(0)" }}
            />
            <div
              ref={scrubberRef}
              aria-hidden
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: "0%", "--rail-bloom": "0" } as CSSProperties}
            >
              <svg viewBox="-16 -16 32 32" width="24" height="24" className="block overflow-visible">
                {PETAL_ANGLES.map((angle, i) => (
                  <path
                    key={angle}
                    d={LOTUS_PETAL_D}
                    fill={i === PETAL_ANGLES.length - 1 ? "#c2185f" : "#f7a9c4"}
                    stroke="#2e0a18"
                    strokeWidth="0.9"
                    style={
                      {
                        transformOrigin: "0 0",
                        transform: `rotate(calc(${angle}deg * (0.28 + 0.72 * var(--rail-bloom)))) scale(calc(0.62 + 0.38 * var(--rail-bloom)))`,
                      } as CSSProperties
                    }
                  />
                ))}
                <circle r="2.2" fill="#f6b233" stroke="#2e0a18" strokeWidth="0.8" />
              </svg>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
