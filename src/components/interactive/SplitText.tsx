"use client";

// Imported directly, not through next/dynamic. A lazily loaded wrapper is a
// different component from its fallback, so React threw away everything inside
// it and rebuilt it once the chunk arrived: content blinked out just after the
// page loaded and a click in that moment was lost.
import RawSplitText from "@/components/react-bits/SplitText/SplitText";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * SplitText — words rise into place once.
 *
 * Reduced motion: the raw component is not rendered at all. The wrapper
 * renders the plain text in the same tag and classes, so the layout is
 * identical and nothing animates.
 */


export function SplitText({
  text,
  className = "",
  tag = "h1",
  delay = 0,
  duration = 0.9,
  splitType = "words",
  effect = "rise",
  trigger = "load",
  textAlign = "left",
}: {
  text: string;
  className?: string;
  tag?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  duration?: number;
  splitType?: "chars" | "words" | "lines" | "words, chars";
  effect?: "rise" | "fade" | "blur" | "flip" | "pop" | "skew" | "wave";
  trigger?: "view" | "load" | "hover" | "click";
  textAlign?: "left" | "center" | "right";
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    const Tag = tag;
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <RawSplitText
      text={text}
      className={className}
      tag={tag}
      delay={delay}
      duration={duration}
      splitType={splitType}
      effect={effect}
      trigger={trigger}
      // The raw component defaults to centred and writes it inline, where it
      // beats any Tailwind class. Headings here are left-aligned.
      textAlign={textAlign}
    />
  );
}
