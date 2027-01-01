/**
 * Lightweight client-side bridge between the home page FlowerStory timeline
 * and the vertical hover-reveal side scroll rail. Keeps zero extra React
 * state inside the GSAP scrub loop.
 */

export type StoryMilestoneId = "farm" | "studio" | "road" | "door" | "bench" | "events";

export interface StoryRailSnapshot {
  /** Normalized progress within the story (0..1), or -1 if outside/unmounted. */
  storyProgress: number;
  /** Active chapter index (0=Farm, 1=Studio, 2=Road, 3=Door, -1=intro). */
  chapterIndex: number;
  /** Scroll range of the story ScrollTrigger in document Y pixels. */
  startY: number;
  endY: number;
  /** Whether a FlowerStory instance is mounted on the current page. */
  hasStory: boolean;
}

type Listener = (snapshot: StoryRailSnapshot) => void;

const EMPTY: StoryRailSnapshot = {
  storyProgress: -1,
  chapterIndex: -1,
  startY: 0,
  endY: 0,
  hasStory: false,
};

let snapshot: StoryRailSnapshot = { ...EMPTY };
let jumpHandler: ((chapterIndex: number) => void) | null = null;
const listeners = new Set<Listener>();

export const storyRailBridge = {
  get(): StoryRailSnapshot {
    return snapshot;
  },
  update(next: Partial<StoryRailSnapshot>): void {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((fn) => fn(snapshot));
  },
  reset(): void {
    snapshot = { ...EMPTY };
    jumpHandler = null;
    listeners.forEach((fn) => fn(snapshot));
  },
  registerJump(fn: ((chapterIndex: number) => void) | null): void {
    jumpHandler = fn;
  },
  jumpToChapter(chapterIndex: number): boolean {
    if (!jumpHandler) return false;
    jumpHandler(chapterIndex);
    return true;
  },
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    fn(snapshot);
    return () => {
      listeners.delete(fn);
    };
  },
};
