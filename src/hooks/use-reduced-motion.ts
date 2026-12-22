"use client";

import { useSyncExternalStore } from "react";

/**
 * SSR-safe prefers-reduced-motion hook.
 *
 * Returns false during server render, the answer for nearly every visitor,
 * so the server and the browser build the same page and nothing has to be
 * rebuilt after loading. (It used to return true: every animated wrapper then
 * rendered its plain fallback first and swapped to the real thing a moment
 * later, remounting its children.) A visitor who does prefer reduced motion
 * gets the one swap instead, and the CSS in globals.css already holds all
 * animation still for them from the first paint.
 */

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
