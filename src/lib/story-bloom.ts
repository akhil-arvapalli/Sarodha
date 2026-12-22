/**
 * How far the home page story has opened the cursor's flower: 0 is a closed
 * bud in the field, 1 is full bloom at the door. The story writes it on every
 * scroll frame and the cursor reads it, so it is a plain value with listeners
 * and never goes through React state.
 */

type Listener = (value: number) => void;

let value = 0;
const listeners = new Set<Listener>();

export const storyBloom = {
  set(next: number) {
    const v = Math.round(Math.min(1, Math.max(0, next)) * 1000) / 1000;
    if (v === value) return;
    value = v;
    listeners.forEach((fn) => fn(v));
  },
  /** Calls `fn` now with the current value and again whenever it changes. */
  subscribe(fn: Listener) {
    listeners.add(fn);
    fn(value);
    return () => {
      listeners.delete(fn);
    };
  },
};
