"use client";

import type { ReactNode } from "react";

/**
 * Layout wrapper only. The old version faded content in on scroll, which
 * was motion without purpose and a source of layout shift. Keep the
 * component so call sites stay stable, but render plain markup.
 */
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}
