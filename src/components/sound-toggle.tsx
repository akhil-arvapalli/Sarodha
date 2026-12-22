"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { restoreSound, setSound, soundOn, subscribeSound } from "@/lib/veena";

/** Whether the visitor has turned the site's strings on. */
export function useSound(): boolean {
  return useSyncExternalStore(subscribeSound, soundOn, () => false);
}

/**
 * Turns the veena on and off. Off by default: a page should not make a sound
 * nobody asked for.
 */
export function SoundToggle({ className = "", label = false }: { className?: string; label?: boolean }) {
  const on = useSound();
  useEffect(() => restoreSound(), []);
  return (
    <button
      type="button"
      onClick={() => setSound(!on)}
      aria-pressed={on}
      aria-label={on ? "Turn the strings off" : "Turn the strings on"}
      title={on ? "Sound is on" : "Sound is off"}
      className={className}
    >
      {on ? <Volume2 className="h-[18px] w-[18px]" aria-hidden /> : <VolumeX className="h-[18px] w-[18px]" aria-hidden />}
      {label && <span>{on ? "Sound on" : "Sound off"}</span>}
    </button>
  );
}
