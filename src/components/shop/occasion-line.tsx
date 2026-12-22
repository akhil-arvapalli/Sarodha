"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import RotatingText from "@/components/react-bits/RotatingText/RotatingText";

const OCCASIONS = [
  "a birthday",
  "an anniversary",
  "saying sorry",
  "a new baby",
  "no reason at all",
];

/** "Flowers for …", with the reason changing every couple of seconds. */
export function OccasionLine() {
  // Each change re-measures the line. Once the heading has scrolled away
  // there is nobody to see it, so the rotation stops until it comes back.
  const line = useRef<HTMLParagraphElement>(null);
  const onScreen = useInView(line);

  return (
    <p
      ref={line}
      className="flex flex-wrap items-center gap-x-[0.3em] gap-y-1 font-display text-[clamp(1.5rem,1.1rem+1.8vw,2.375rem)] leading-tight text-ink">
      Flowers for
      <RotatingText
        texts={OCCASIONS}
        effect="slide"
        highlight
        highlightColor="var(--color-marigold)"
        auto={onScreen}
        rotationInterval={2400}
        staggerDuration={0.018}
        pauseOnHover
        mainClassName="text-ink"
      />
    </p>
  );
}
