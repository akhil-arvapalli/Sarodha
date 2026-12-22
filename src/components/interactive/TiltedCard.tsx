"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawTiltedCard from "@/components/react-bits/TiltedCard/TiltedCard";
import type { ReactNode } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * TiltedCard — a small 3D tilt toward the pointer.
 *
 * Used on the shop grid product cards. The card reads as a physical tray of
 * bouquets you can pick up.
 *
 * The raw component ships glare and a drop shadow by default. Both are turned
 * off here: the brief allows a hover scale and nothing else, and a glare is
 * the exact glow the brief removes. Its fixed 300px image box is also turned
 * off so the card fills whatever space the grid gives it.
 *
 * Reduced motion: the card renders flat, with no tilt.
 */


export function TiltedCard({
  children,
  className = "",
  rotateAmplitude = 5,
  perspective = 900,
  radius = 2,
}: {
  children: ReactNode;
  className?: string;
  rotateAmplitude?: number;
  perspective?: number;
  radius?: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={className} style={{ perspective }}>
        {children}
      </div>
    );
  }

  return (
    <RawTiltedCard
      // The raw component's figure is a centred flex box with a fixed-height
      // inner body. Overriding it to a plain block lets the card take the
      // height of its content instead of collapsing to zero.
      className={`tilted-card block items-stretch justify-start ${className}`}
      rotateAmplitude={rotateAmplitude}
      perspective={perspective}
      radius={radius}
      glare={0}
      shadow={0}
      parallax={0}
      scaleOnHover={1}
      floating={false}
      intro={false}
      showTooltip={false}
      containerHeight="auto"
      containerWidth="100%"
      imageHeight="auto"
      imageWidth="100%"
    >
      {children}
    </RawTiltedCard>
  );
}
