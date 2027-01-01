"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { flowerFromKey, type FlowerKind } from "@/lib/flower-kind";
import { storyBloom } from "@/lib/story-bloom";

/**
 * The pointer is a flower bud. Over anything that can be clicked it opens
 * into a small lotus; over a bouquet it opens into that bouquet's
 * own flower in its own colour (a rose first grows on its stem, seen from the
 * side, then turns to face you and opens), or for a mixed bouquet a tiny wrapped
 * bouquet that gathers its flowers (elements say which with `data-flower` and
 * `data-flower-color`). Over the home page story it is a single flower that
 * opens as the page scrolls: a bud in the field, full bloom at the door.
 *
 * Only for a mouse or trackpad, and not with reduced motion: on a touch
 * screen there is no pointer to dress. Text fields keep the normal text
 * cursor, because a flower is a poor tool for placing a caret.
 */

export type Kind = FlowerKind | "bloom";
type Target = { kind: Kind; color: string; n: number };

const INK = "#2e0a18";
export const ACCENT = "#c2185f";
const LOTUS_PALE = "#f7a9c4";
/** A lotus petal: pointed, rooted at 0,0 and rising to the tip. */
const LOTUS_PETAL = "M0 0C-4.8 -4 -4.6 -10.5 0 -15.5C4.6 -10.5 4.8 -4 0 0Z";
const MARIGOLD = "#f6b233";
export const KINDS: Kind[] = ["rose", "tulip", "daisy", "marigold", "bouquet"];

const CLICKABLE = "a, button, select, summary, label, [role='button']";
const TEXT_FIELD =
  "input:not([type='checkbox'], [type='radio'], [type='button'], [type='submit'], [type='range']), textarea, [contenteditable='true'], iframe";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(FINE), window.matchMedia(REDUCED)];
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}
const wantsCursor = () => window.matchMedia(FINE).matches && !window.matchMedia(REDUCED).matches;

const petal = (i: number, extra?: CSSProperties) => ({ "--i": i, ...extra }) as CSSProperties;
const ring = (count: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => offset + (360 / count) * i);

/** One flower, drawn around 0,0. Each petal opens from its base on mount. */
export function Petals({ kind, color }: { kind: Kind; color: string }) {
  const stroke = { stroke: INK, strokeWidth: 1 };

  if (kind === "bouquet") {
    // A mixed bouquet is not one flower, so the cursor gathers one: the kraft
    // wrap opens first and three heads hop into it one after another. The
    // first head takes the bouquet's own colour.
    const heads = [
      { x: 0, y: -10.5, fill: color },
      { x: -6.6, y: -5, fill: "#fff8ec" },
      { x: 6.6, y: -5, fill: "#f9cf3a" },
    ];
    return (
      <>
        <path className="fc-heart" d="M-8 -1q-7 -3 -6 -10q6 2 8 8Z" fill="#2f7a4f" {...stroke} />
        <path className="fc-heart" d="M8 -1q7 -3 6 -10q-6 2 -8 8Z" fill="#2f7a4f" {...stroke} />
        {heads.map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${h.y})`}>
            <g className="fc-hop" style={petal(i)}>
              <circle r="5.6" fill={h.fill} {...stroke} />
              <circle r="1.9" fill={INK} opacity="0.35" />
            </g>
          </g>
        ))}
        <path className="fc-wrap" d="M-10 -2L10 -2L3 17L-3 17Z" fill="#c9a274" strokeLinejoin="round" {...stroke} />
        <path className="fc-wrap" d="M-10 -2L0.5 6L10 -2" fill="none" strokeLinejoin="round" {...stroke} />
        <circle className="fc-heart" cy="11" r="2.4" fill={ACCENT} {...stroke} />
      </>
    );
  }

  if (kind === "tulip") {
    const shape = "M0 10C-8 5 -7 -8 0 -14C7 -8 8 5 0 10Z";
    return (
      <>
        <path className="fc-petal" style={petal(0, { "--to": "-30deg" } as CSSProperties)} d={shape} fill={color} {...stroke} />
        <path className="fc-petal" style={petal(1, { "--to": "30deg" } as CSSProperties)} d={shape} fill={color} {...stroke} />
        <path className="fc-petal" style={petal(2)} d={shape} fill={color} {...stroke} />
      </>
    );
  }

  if (kind === "daisy") {
    return (
      <>
        {ring(10).map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <ellipse className="fc-petal" style={petal(i)} cy="-9.5" rx="2.6" ry="7" fill={color} {...stroke} />
          </g>
        ))}
        <circle className="fc-heart" r="4.4" fill={MARIGOLD} {...stroke} />
      </>
    );
  }

  if (kind === "marigold") {
    return (
      <>
        {ring(8).map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <circle className="fc-petal" style={petal(i)} cy="-9" r="4.7" fill={color} {...stroke} />
          </g>
        ))}
        {ring(6, 30).map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <circle className="fc-petal" style={petal(i + 4, { filter: "brightness(0.86)" })} cy="-5" r="3.7" fill={color} {...stroke} />
          </g>
        ))}
        <circle className="fc-heart" r="3" fill={color} {...stroke} />
      </>
    );
  }

  if (kind === "rose") {
    return (
      <>
        {/* First the rose is seen from the side: a stem rises from the
            pointer, two leaves open on it and a bud swells at the top. */}
        <g className="fc-side">
          <path
            className="fc-stem"
            d="M0 27C2.4 19 -2.2 11 0 3"
            pathLength={1}
            fill="none"
            stroke="#2f8a68"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path className="fc-leaf" style={petal(0, { transformOrigin: "0% 85%" })} d="M0.4 17q8 -8 13 -2q-6 6 -13 2Z" fill="#3fa37f" {...stroke} />
          <path className="fc-leaf" style={petal(1, { transformOrigin: "100% 85%" })} d="M-0.4 22q-8 -8 -13 -2q6 6 13 2Z" fill="#2f8a68" {...stroke} />
          <g className="fc-budhead">
            <path d="M0 4.5C-7.4 1.5 -7.4 -8 0 -13.5C7.4 -8 7.4 1.5 0 4.5Z" fill={color} {...stroke} />
            <path d="M-2.4 -9.5q5 4 1.6 12M2.6 -7q-2 3 -1.2 7" fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
            <path d="M-6 0.5q1.5 4.5 6 4.5q4.5 0 6 -4.5q-3 2.6 -6 2.6q-3 0 -6 -2.6Z" fill="#2f8a68" {...stroke} />
          </g>
        </g>
        {/* Then it turns to face you and opens, petal by petal. */}
        <g className="fc-late">
          {ring(5).map((a, i) => (
            <g key={a} transform={`rotate(${a})`}>
              <ellipse className="fc-petal" style={petal(i)} cy="-7" rx="6.6" ry="7.4" fill={color} {...stroke} />
            </g>
          ))}
          {ring(3, 36).map((a, i) => (
            <g key={a} transform={`rotate(${a})`}>
              <ellipse className="fc-petal" style={petal(i + 4, { filter: "brightness(0.84)" })} cy="-3.6" rx="4.3" ry="4.7" fill={color} {...stroke} />
            </g>
          ))}
          <circle className="fc-heart" r="2.3" fill={color} style={{ filter: "brightness(0.7)" }} {...stroke} />
        </g>
      </>
    );
  }

  return (
    <>
      {/* the house flower: a lotus, outer ring first, then the paler inner one */}
      {ring(8).map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <path className="fc-petal" style={petal(i)} d={LOTUS_PETAL} fill={color} {...stroke} />
        </g>
      ))}
      {ring(5, 36).map((a, i) => (
        <g key={a} transform={`rotate(${a}) scale(0.62)`}>
          <path className="fc-petal" style={petal(i + 5)} d={LOTUS_PETAL} fill={LOTUS_PALE} {...stroke} />
        </g>
      ))}
      <circle className="fc-heart" r="2.6" fill={MARIGOLD} {...stroke} />
    </>
  );
}

/** Back to front, so the upright petal is drawn last and sits on top. */
const STORY_PETALS = [180, -135, 135, -90, 90, -45, 45, 0];

/**
 * The flower shown over the story. Nothing here animates on its own: every
 * petal's angle is a CSS function of `--story-bloom`, which the story sets
 * from the scroll position, so it opens and closes with the scroll.
 */
function StoryFlower() {
  return (
    <g className="fc-story">
      {STORY_PETALS.map((a, i) => (
        <path
          key={a}
          className="fc-sp"
          style={{ "--a": a, "--s": i * 0.035 } as CSSProperties}
          d={LOTUS_PETAL}
          fill={i % 2 ? ACCENT : LOTUS_PALE}
          stroke={INK}
          strokeWidth="1"
        />
      ))}
      <circle className="fc-sheart" r="3" fill={MARIGOLD} stroke={INK} strokeWidth="1" />
      {/* a few petals let go once the bouquet has been handed over */}
      {[0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} className="fc-fall" style={petal(i)} rx="2.6" ry="4" fill={ACCENT} />
      ))}
    </g>
  );
}

export function FlowerCursor() {
  const enabled = useSyncExternalStore(subscribe, wantsCursor, () => false);
  const [target, setTarget] = useState<Target | null>(null);
  const [shown, setShown] = useState(false);
  const [down, setDown] = useState(false);
  const [story, setStory] = useState(false);
  const el = useRef<HTMLDivElement>(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  // a short glide, tight enough that the flower never feels behind the hand
  const sx = useSpring(x, { stiffness: 1400, damping: 70, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 1400, damping: 70, mass: 0.35 });
  const placed = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("flower-cursor");

    let over: Element | null = null;
    let inField = false;
    let inside = false;
    let lastX = 0;
    let lastY = 0;
    let n = 0;

    const stopBloom = storyBloom.subscribe((v) => {
      const node = el.current;
      if (!node) return;
      node.style.setProperty("--story-bloom", String(v));
      node.dataset.done = String(v >= 1);
    });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      inside = true;
      lastX = e.clientX;
      lastY = e.clientY;
      x.set(e.clientX);
      y.set(e.clientY);
      if (!placed.current) {
        // first sighting: appear under the pointer, do not fly in from a corner
        placed.current = true;
        sx.jump(e.clientX);
        sy.jump(e.clientY);
      }
      setShown(!inField);
    };

    // Decide what the pointer is over. Runs when the pointer crosses into an
    // element and again while the page scrolls under a pointer that is still.
    const inspect = (under: Element) => {
      inField = !!under.closest(TEXT_FIELD);
      if (inField) setShown(false);
      setStory(!!under.closest("[data-stage]"));

      const flower = under.closest("[data-flower], [data-animation-key]");
      const hit = flower ?? under.closest(CLICKABLE);
      if (hit === over) return;
      over = hit;
      if (!hit) return setTarget(null);

      const resolved = flowerFromKey(flower?.getAttribute("data-animation-key"));
      const named = (flower?.getAttribute("data-flower") as Kind | null) ?? resolved?.kind ?? null;
      setTarget({
        kind: named && KINDS.includes(named) ? named : "bloom",
        color: flower?.getAttribute("data-flower-color") ?? resolved?.color ?? ACCENT,
        n: ++n,
      });
    };

    const onOver = (e: PointerEvent) => {
      if (e.target instanceof Element) inspect(e.target);
    };

    let queued = false;
    const onScroll = () => {
      if (queued || !inside) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const under = document.elementFromPoint(lastX, lastY);
        if (!under) return;
        inspect(under);
        setShown(!inField);
      });
    };

    const onLeave = () => {
      inside = false;
      setShown(false);
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      root.classList.remove("flower-cursor");
      stopBloom();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, x, y, sx, sy]);

  if (!enabled) return null;

  return (
    <motion.div
      ref={el}
      aria-hidden
      data-shown={shown}
      data-open={!!target || story}
      data-down={down}
      className="fc pointer-events-none fixed left-0 top-0 z-[200]"
      style={{ x: sx, y: sy }}
    >
      <svg viewBox="-24 -24 48 48" width="64" height="64" className="fc-svg -ml-8 -mt-8 block overflow-visible">
        {/* the bud: what the pointer is when it is over nothing in particular */}
        <g className="fc-bud">
          <path d="M0 -6.5C4.6 -3.4 4.8 2.8 0 6.5C-4.8 2.8 -4.6 -3.4 0 -6.5Z" fill={ACCENT} stroke="#fff8ec" strokeWidth="1.6" />
          <path d="M0 6.5C-2.6 5.6 -4.2 3.4 -4.4 1.2M0 6.5C2.6 5.6 4.2 3.4 4.4 1.2" fill="none" stroke="#1c6a55" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <AnimatePresence>
          {target && (
            <motion.g
              key={target.n}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.16, ease: "easeIn" }}
            >
              {/* the plain bloom stays small so it does not cover a button's label */}
              <g className={target.kind === "bloom" ? "fc-small" : undefined}>
                <Petals kind={target.kind} color={target.color} />
              </g>
            </motion.g>
          )}
        </AnimatePresence>
        {story && !target && <StoryFlower />}
      </svg>
    </motion.div>
  );
}
