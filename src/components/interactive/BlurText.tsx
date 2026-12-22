"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * BlurText — text resolves from blur to sharp.
 *
 * Reduced motion: render the plain text, no animation.
 */

const RawBlurText = dynamic(() => import("@/components/react-bits/BlurText/BlurText"), {
  ssr: false,
});

export function BlurText({
  text,
  className = "",
  delay = 0,
  animateBy = "words",
  effect = "blur",
  trigger = "load",
}: {
  text: string;
  className?: string;
  delay?: number;
  animateBy?: "words" | "letters";
  effect?: "blur" | "zoom" | "tilt" | "focus" | "drift";
  trigger?: "view" | "load" | "hover" | "click";
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <p className={className}>{text}</p>;
  }

  return (
    <RawBlurText
      text={text}
      className={className}
      delay={delay}
      animateBy={animateBy}
      effect={effect}
      trigger={trigger}
    />
  );
}
