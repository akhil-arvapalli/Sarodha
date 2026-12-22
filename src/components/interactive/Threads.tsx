"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Threads — one low-opacity canvas field.
 *
 * The one background effect on the site. It sits behind the home process
 * section at very low opacity so it is felt rather than seen.
 *
 * Reduced motion: the canvas is not rendered at all.
 */

const RawThreads = dynamic(() => import("@/components/react-bits/Threads/Threads"), {
  ssr: false,
});

export function Threads({
  color = [27, 23, 20],
  className = "",
  lineCount = 26,
  speed = 0.22,
  amplitude = 0.6,
  distance = 90,
  opacity = 0.04,
}: {
  color?: [number, number, number];
  className?: string;
  lineCount?: number;
  speed?: number;
  amplitude?: number;
  distance?: number;
  opacity?: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return null;
  }

  return (
    <div className={`thread-field ${className}`} aria-hidden="true">
      <RawThreads
        color={color}
        lineCount={lineCount}
        speed={speed}
        amplitude={amplitude}
        distance={distance}
        opacity={opacity}
        enableMouseInteraction={false}
      />
    </div>
  );
}
