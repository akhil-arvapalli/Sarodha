"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawTextType from "@/components/react-bits/TextType/TextType";
import type { ElementType } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * TextType — text that types itself.
 *
 * Used on the decorations page for the callback promise, where the site
 * answers the question the visitor is really asking: how long until someone
 * rings me back.
 *
 * Reduced motion: the full text renders at once, no typing.
 */


export function TextType({
  text,
  className = "",
  as = "span",
  typingSpeed = 45,
  cursorColor = "#8a2436",
  showCursor = true,
}: {
  text: string | string[];
  className?: string;
  as?: ElementType;
  typingSpeed?: number;
  cursorColor?: string;
  showCursor?: boolean;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    const full = Array.isArray(text) ? text.join(" ") : text;
    const Tag = as;
    return <Tag className={className}>{full}</Tag>;
  }

  return (
    <RawTextType
      text={text}
      className={className}
      as={as}
      typingSpeed={typingSpeed}
      cursorColor={cursorColor}
      showCursor={showCursor}
      cursorStyle="bar"
      loop={false}
    />
  );
}
