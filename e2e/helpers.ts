import { expect, type Page } from "@playwright/test";

/**
 * Collects everything a visitor would never see but a developer should:
 * console errors, uncaught exceptions and requests that failed.
 */
export function watchErrors(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    // a missing favicon or the dev overlay's own chatter is not a site bug
    if (/favicon|Download the React DevTools/i.test(text)) return;
    problems.push(`console: ${text.slice(0, 300)}`);
  });
  page.on("pageerror", (err) => problems.push(`exception: ${err.message.slice(0, 300)}`));
  page.on("requestfailed", (req) => {
    const why = req.failure()?.errorText ?? "";
    // a navigation cancels whatever the previous page was still loading
    if (/ERR_ABORTED/.test(why)) return;
    problems.push(`request failed: ${req.url().slice(0, 120)} (${why})`);
  });
  return problems;
}

/**
 * Measures freezes. Must be called before the page loads.
 *
 * A page that is "stuck" is one whose main thread is busy: nothing can
 * scroll, animate or respond until it is free. Two signals catch that:
 *   - the gap between animation frames (16ms when smooth, hundreds when not)
 *   - "long tasks", single pieces of work over 50ms, as the browser reports
 */
export async function installStallMeter(page: Page) {
  await page.addInitScript(() => {
    const meter = { maxGap: 0, over100: 0, over250: 0, frames: 0, longTasks: [] as number[] };
    (window as unknown as { __stall: typeof meter }).__stall = meter;
    let last = performance.now();
    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      meter.frames++;
      if (gap > meter.maxGap) meter.maxGap = gap;
      if (gap > 100) meter.over100++;
      if (gap > 250) meter.over250++;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) meter.longTasks.push(Math.round(entry.duration));
      }).observe({ entryTypes: ["longtask"] });
    } catch {
      // long tasks are not reported in every browser
    }
  });
}

export type Stall = {
  maxGap: number;
  over100: number;
  over250: number;
  frames: number;
  longTasks: number[];
};

/** Reads the meter and starts it again from zero. */
export async function readStall(page: Page): Promise<Stall> {
  return page.evaluate(() => {
    const m = (window as unknown as { __stall: Stall }).__stall;
    const copy = { ...m, maxGap: Math.round(m.maxGap), longTasks: [...m.longTasks] };
    m.maxGap = 0;
    m.over100 = 0;
    m.over250 = 0;
    m.frames = 0;
    m.longTasks.length = 0;
    return copy;
  });
}

export function describeStall(label: string, s: Stall): string {
  const worstTask = s.longTasks.length ? Math.max(...s.longTasks) : 0;
  return `${label}: worst frame gap ${s.maxGap}ms, gaps over 100ms: ${s.over100}, over 250ms: ${s.over250}, long tasks: ${s.longTasks.length} (worst ${worstTask}ms)`;
}

/**
 * Waits until the page's scripts have taken over. Before that a click on a
 * button does nothing, on any server-rendered site; smooth scrolling marks
 * the moment by adding a class to <html>.
 */
export async function interactive(page: Page) {
  await page.waitForFunction(() => document.documentElement.classList.contains("lenis"));
}

export const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** Waits until the page has stopped moving (smooth scrolling has settled). */
export async function settle(page: Page) {
  let last = -1;
  for (let i = 0; i < 40; i++) {
    const y = await scrollY(page);
    if (y === last) return y;
    last = y;
    await page.waitForTimeout(120);
  }
  return last;
}

/** Scrolls with the mouse wheel, as a visitor does, and waits for it to settle. */
export async function wheel(page: Page, dy: number) {
  await page.mouse.wheel(0, dy);
  return settle(page);
}

/**
 * The core "is it stuck?" check: a wheel turn must actually move the page.
 * Skipped when the page is too short to scroll.
 */
export async function expectScrollable(page: Page) {
  const room = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
  );
  if (room < 200) return;
  const before = await scrollY(page);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 500);
  await expect
    .poll(() => scrollY(page), { message: "the page did not move when the wheel was turned" })
    .toBeGreaterThan(before + 100);
  await settle(page);
}
