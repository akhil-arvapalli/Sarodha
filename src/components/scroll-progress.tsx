"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { scrollToY, scrollToYImmediate } from "@/components/smooth-scroll";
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

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function getMaxScroll(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

/**
 * Slim, edge-docked vertical scrollbar dressed with a blooming lotus thumb.
 *
 * - Resting state: nearly invisible hairline tucked along the right viewport
 *   edge (`opacity: 0.12`, no pill box, no floating percentage badge).
 * - Hover / focus / drag state: smoothly reveals a narrow frosted edge rail,
 *   the draggable lotus thumb, and (on `/`) clickable story/section labels.
 * - Supports real click-on-track and click-and-drag scrubbing through Lenis
 *   without text selection or sluggish lag.
 * - On touch / `< lg` viewports: renders only a quiet non-interactive hairline.
 */
export function ScrollProgress() {
  const trackRef = useRef<HTMLDivElement>(null);
  const desktopFillRef = useRef<HTMLDivElement>(null);
  const mobileFillRef = useRef<HTMLDivElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);
  const restDotRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const shownRef = useRef(0);
  const bloomRef = useRef(0);

  const [hasStory, setHasStory] = useState(false);
  const [activeId, setActiveId] = useState<StoryMilestoneId>("farm");
  const [nearEdge, setNearEdge] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const paintRatio = useCallback((ratio: number) => {
    const clamped = clamp01(ratio);
    const snap = storyRailBridge.get();
    const bloomTarget = snap.hasStory ? Math.max(bloomRef.current, clamped * 0.35) : clamped;

    if (desktopFillRef.current) {
      desktopFillRef.current.style.transform = `scaleY(${clamped})`;
    }
    if (mobileFillRef.current) {
      mobileFillRef.current.style.transform = `scaleY(${clamped})`;
    }
    if (restDotRef.current) {
      restDotRef.current.style.top = `${clamped * 100}%`;
    }
    if (scrubberRef.current) {
      scrubberRef.current.style.top = `${clamped * 100}%`;
      scrubberRef.current.style.setProperty("--rail-bloom", String(bloomTarget));
    }
  }, []);

  const scrubToClientY = useCallback(
    (clientY: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.height <= 0) return;
      const ratio = clamp01((clientY - rect.top) / rect.height);
      const maxScroll = getMaxScroll();
      shownRef.current = ratio;
      paintRatio(ratio);
      scrollToYImmediate(ratio * maxScroll);
    },
    [paintRatio],
  );

  useEffect(() => {
    let raf = 0;
    let lastActive: StoryMilestoneId = "farm";

    const getPageProgress = () => {
      const max = getMaxScroll();
      return max > 0 ? clamp01(window.scrollY / max) : 0;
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
      // While dragging, stick 1:1 to pointer updates with zero smoothing lag.
      shownRef.current =
        still || draggingRef.current ? target : shownRef.current + (target - shownRef.current) * 0.24;

      paintRatio(shownRef.current);

      const nextActive = resolveActive();
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveId(nextActive);
      }

      if (!still && !draggingRef.current && Math.abs(target - shownRef.current) > 0.001) {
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
      bloomRef.current = val;
      schedule();
    });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const close = window.innerWidth - e.clientX <= 52;
      setNearEdge((prev) => (prev === close ? prev : close));
    };

    const onPointerLeaveWindow = () => {
      if (!draggingRef.current) setNearEdge(false);
    };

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
      document.body.style.userSelect = "";
    };
  }, [paintRatio]);

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    draggingRef.current = true;
    setDragging(true);
    document.body.style.userSelect = "none";
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientY(e.clientY);
  };

  const handleTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubToClientY(e.clientY);
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    document.body.style.userSelect = "";
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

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

  const revealed = hovered || focused || nearEdge || dragging;

  return (
    <>
      {/* Mobile / touch compact non-interactive hairline */}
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

      {/* Desktop edge hit-zone + slim auto-hidden draggable scrollbar */}
      <nav
        aria-label="Page scrollbar"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          if (!draggingRef.current) setHovered(false);
        }}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
        className="fixed right-0 top-1/2 z-[60] hidden h-[min(68vh,28rem)] w-12 -translate-y-1/2 items-center justify-end lg:flex"
      >
        {/* Resting state: thin hairline + tiny dot tucked against the right edge */}
        <div
          aria-hidden
          className={`pointer-events-none absolute right-2 top-1/2 h-48 w-[2px] -translate-y-1/2 rounded-full bg-ink/50 transition-opacity duration-300 ease-[var(--ease-petal)] motion-reduce:transition-none ${
            revealed ? "opacity-0" : "opacity-[0.12]"
          }`}
        >
          <div
            ref={restDotRef}
            className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-marigold"
            style={{ top: "0%" }}
          />
        </div>

        {/* Revealed state: compact edge-docked frosted strip (no wide capsule) */}
        <div
          data-revealed={revealed}
          className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-l-2xl border-y border-l border-ink/12 bg-jasmine/80 py-3 pl-2.5 pr-2 backdrop-blur-md transition-[opacity,transform] duration-250 ease-[var(--ease-petal)] motion-reduce:transition-none ${
            revealed
              ? "pointer-events-auto translate-x-0 opacity-100"
              : "pointer-events-none translate-x-2 opacity-0"
          }`}
        >
          {hasStory && (
            <ol className="flex flex-col items-end gap-3 text-right">
              {HOME_MILESTONES.map((m) => {
                const active = activeId === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      tabIndex={revealed ? 0 : -1}
                      onClick={() => handleJump(m)}
                      className={`group flex items-center gap-1.5 px-0.5 text-[11px] font-semibold tracking-wide transition-colors ${
                        active ? "text-accent" : "text-ink-3 hover:text-ink"
                      }`}
                    >
                      <span>{m.label}</span>
                      <span
                        aria-hidden
                        className={`h-1 w-1 rounded-full transition-transform ${
                          active ? "scale-150 bg-accent" : "bg-ink/25 group-hover:bg-marigold"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Real click-and-drag scrollbar track + lotus thumb */}
          <div
            ref={trackRef}
            role="presentation"
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={`relative flex h-48 w-6 shrink-0 touch-none items-center justify-center ${
              dragging ? "cursor-grabbing" : "cursor-pointer"
            }`}
          >
            {/* Track hairline */}
            <div className="relative h-full w-[3px] rounded-full bg-ink/15">
              <div
                ref={desktopFillRef}
                className="h-full w-full origin-top rounded-full bg-marigold"
                style={{ transform: "scaleY(0)" }}
              />
            </div>

            {/* Draggable blooming lotus handle */}
            <div
              ref={scrubberRef}
              aria-hidden
              className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 motion-reduce:transition-none ${
                dragging ? "scale-110 cursor-grabbing" : "cursor-grab hover:scale-110"
              }`}
              style={{ top: "0%", "--rail-bloom": "0" } as CSSProperties}
            >
              <svg viewBox="-15 -15 30 30" width="22" height="22" className="block overflow-visible">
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
