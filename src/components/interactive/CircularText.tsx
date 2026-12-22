"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawCircularText from "@/components/react-bits/CircularText/CircularText";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * CircularText — a ring of type that turns slowly.
 *
 * Wraps the 3D rose on the home cover, carrying the studio address.
 *
 * Reduced motion: the ring is not rendered, the rose stands alone.
 */


export function CircularText({
  text,
  className = "",
  size = 300,
  fontSize = 10,
  color = "#6f6559",
  spinDuration = 34,
  direction = "clockwise",
  letterSpacing = 2.4,
  repeat = 2,
  fill = true,
}: {
  text: string;
  className?: string;
  size?: number;
  fontSize?: number;
  color?: string;
  spinDuration?: number;
  direction?: "clockwise" | "counterclockwise";
  letterSpacing?: number;
  repeat?: number;
  /** Spread the text evenly around the circle instead of measuring it. */
  fill?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return null;
  }

  return (
    <div className={`pointer-events-none overflow-hidden ${className}`}>
      <RawCircularText
        text={text}
        size={size}
        fontSize={fontSize}
        color={color}
        spinDuration={spinDuration}
        direction={direction}
        letterSpacing={letterSpacing}
        repeat={repeat}
        fill={fill}
      />
    </div>
  );
}
