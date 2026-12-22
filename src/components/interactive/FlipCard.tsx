"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * FlipCard — a card that turns on hover or click.
 *
 * Used on the shop grid: the front shows the bouquet, the back shows the
 * stock and the composition. A florist's card should tell you what is in the
 * bunch, not just what it costs.
 *
 * The raw component ships a glare by default; it is turned off here because a
 * glare is a glow, and the brief allows no glow.
 *
 * Reduced motion: the back is not reachable, so only the front renders and
 * the information it carries must also be on the front.
 */

const RawFlipCard = dynamic(
  () => import("@/components/react-bits/FlipCard/FlipCard"),
  { ssr: false }
);

export function FlipCard({
  front,
  back,
  className = "",
  flipOnClick = false,
  draggable = false,
}: {
  front: ReactNode;
  back: ReactNode;
  className?: string;
  flipOnClick?: boolean;
  draggable?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{front}</div>;
  }

  return (
    <RawFlipCard
      className={`flip-card ${className}`}
      front={front}
      back={back}
      axis="y"
      flipOnClick={flipOnClick}
      draggable={draggable}
      tilt={false}
      glare={false}
      hoverScale={1}
      shadow={false}
      // The card sizes itself from its front face rather than a fixed box.
      width={undefined}
      height={undefined}
    />
  );
}
