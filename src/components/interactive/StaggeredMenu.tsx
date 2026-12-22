"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";

/**
 * StaggeredMenu — the mobile navigation.
 *
 * The raw react-bits StaggeredMenu is not used: it is a full-screen overlay
 * panel with 4rem uppercase black items, a backdrop-blur panel and its own
 * toggle button, and it would fight the header it lives in.
 *
 * What is kept is the idea: the items rise into place in sequence when the
 * menu opens. Each link runs the page's own `fadeUp` animation with a small
 * delay. The header only mounts this while the menu is open, so the animation
 * has to start by itself on mount: an earlier version waited for an `open`
 * prop to change, which never happened, and left every link invisible.
 *
 * Reduced motion: `.animate-fade-up` is switched off globally, so the links
 * are simply there.
 */

export type StaggeredNavItem = { label: string; href: Route };

export function StaggeredMenu({
  items,
  open,
  onClose,
  className = "",
}: {
  items: StaggeredNavItem[];
  open: boolean;
  onClose: () => void;
  className?: string;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <nav
      id="mobile-nav"
      aria-label="Main navigation"
      className={`border-t border-line bg-paper px-4 pb-5 pt-2 md:hidden ${className}`}
    >
      {items.map((item, i) => {
        const current = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            aria-current={current ? "page" : undefined}
            className="animate-fade-up flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] leading-none text-ink last:border-b-0"
            style={{ animationDelay: `${i * 45}ms` }}
          >
            {item.label}
            {current && <span className="h-2.5 w-2.5 rounded-full bg-marigold" aria-hidden />}
          </Link>
        );
      })}
    </nav>
  );
}
