/**
 * The site's instrument. A plucked string is synthesised in the browser
 * (Karplus–Strong: a burst of noise fed round a short delay line, which is
 * how a real string decays), so there are no audio files to download.
 *
 * Sound is OFF until the visitor turns it on. Nothing here makes a sound, or
 * even creates an audio context, before that.
 *
 * Notes are the five of raga Mohanam (Sa Ri Ga Pa Dha) across two octaves.
 * A pentatonic scale has no clashing pair, so any strings plucked in any
 * order sit together.
 */

const SA = 146.83; // D3, a common pitch for the veena's main string
const RATIOS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
export const SWARAS = ["Sa", "Ri", "Ga", "Pa", "Dha"] as const;

/** Frequency of scale step `i` (0 = Sa; 5 = the Sa above; and so on). */
export function noteHz(i: number): number {
  const n = RATIOS.length;
  const octave = Math.floor(i / n);
  return SA * RATIOS[((i % n) + n) % n] * 2 ** octave;
}

const KEY = "sarodha-sound";
let enabled = false;
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
const cache = new Map<number, AudioBuffer>();
const listeners = new Set<() => void>();

function render(context: AudioContext, hz: number): AudioBuffer {
  const sr = context.sampleRate;
  const seconds = 2.6;
  const buffer = context.createBuffer(1, Math.floor(sr * seconds), sr);
  const data = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(sr / hz));
  const line = new Float32Array(period);
  // The pluck: noise, smoothed once so the attack is a thumb, not a pick.
  let prev = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    prev = 0.55 * prev + 0.45 * white;
    line[i] = prev;
  }
  const damping = 0.9965 - Math.min(0.004, hz / 200000);
  let k = 0;
  for (let i = 0; i < data.length; i++) {
    const next = (k + 1) % period;
    const v = line[k];
    line[k] = damping * 0.5 * (v + line[next]);
    data[i] = v;
    k = next;
  }
  // A veena's bridge is curved, which is what gives it that buzz. A touch of
  // soft clipping stands in for it; then fade the tail so it never clicks.
  const fade = Math.floor(sr * 0.25);
  for (let i = 0; i < data.length; i++) {
    let v = Math.tanh(data[i] * 1.6) * 0.8;
    const left = data.length - i;
    if (left < fade) v *= left / fade;
    data[i] = v;
  }
  return buffer;
}

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    out = ctx.createGain();
    out.gain.value = 0.5;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 5200;
    out.connect(lowpass).connect(ctx.destination);
  }
  return ctx;
}

let lastAt = 0;

/** Pluck scale step `i`. Silent unless sound is on. `force` 0–1 is how hard. */
export function pluck(i: number, force = 0.8): void {
  if (!enabled) return;
  const c = context();
  if (!c || !out) return;
  if (c.state === "suspended") void c.resume();
  // a strum can cross many strings in one frame; keep them a hair apart
  const at = Math.max(c.currentTime, lastAt + 0.012);
  lastAt = at;
  const hz = noteHz(i);
  let buffer = cache.get(hz);
  if (!buffer) {
    buffer = render(c, hz);
    cache.set(hz, buffer);
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const gain = c.createGain();
  gain.gain.value = Math.min(1, Math.max(0.15, force)) * 0.7;
  src.connect(gain).connect(out);
  src.start(at);
}

export function soundOn(): boolean {
  return enabled;
}

/** Must be called from a click or key press: browsers only start audio then. */
export function setSound(on: boolean): void {
  enabled = on;
  try {
    window.localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* private mode: the choice just lasts for this page */
  }
  if (on) {
    const c = context();
    if (c && c.state === "suspended") void c.resume();
    // Sa, Pa, upper Sa: the open strings, so turning it on is an answer
    pluck(0, 0.7);
    window.setTimeout(() => pluck(3, 0.6), 150);
    window.setTimeout(() => pluck(5, 0.7), 300);
  }
  listeners.forEach((fn) => fn());
}

/** The visitor's earlier choice. Audio still waits for their next click. */
export function restoreSound(): void {
  try {
    enabled = window.localStorage.getItem(KEY) === "1";
  } catch {
    enabled = false;
  }
  listeners.forEach((fn) => fn());
}

export function subscribeSound(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
