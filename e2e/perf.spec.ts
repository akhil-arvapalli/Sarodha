import { expect, test, type Page } from "@playwright/test";
import { describeStall, installStallMeter, readStall, settle } from "./helpers";

// Where does the site stall? These tests slow the processor down four times,
// roughly what a budget laptop or a mid-range phone has, then scroll and
// click and report the freezes. The numbers are printed for reading; the
// assertions only fail on a freeze nobody could miss.
//
// Read the output of `E2E_TARGET=prod`: the dev server does a lot of extra
// work per frame and its numbers say little about what visitors get.

const SLOWDOWN = 4;

async function throttled(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOWDOWN });
  return cdp;
}

/** Share of the main thread used over a quiet period with no input at all. */
async function idleLoad(page: Page, cdp: Awaited<ReturnType<typeof throttled>>, ms = 3000) {
  const busy = async () => {
    const { metrics } = await cdp.send("Performance.getMetrics");
    return metrics.find((m) => m.name === "TaskDuration")?.value ?? 0;
  };
  await cdp.send("Performance.enable");
  const before = await busy();
  await page.waitForTimeout(ms);
  const after = await busy();
  return Math.round(((after - before) / (ms / 1000)) * 100);
}

test("home: story scroll on a slow processor", async ({ page }) => {
  await installStallMeter(page);
  await page.goto("/");
  await page.mouse.move(900, 300);
  await page.waitForTimeout(1500);
  const cdp = await throttled(page);

  const idle = await idleLoad(page, cdp);
  console.log(`  home, doing nothing: main thread ${idle}% busy`);
  await readStall(page);

  const end = await page.evaluate(
    () => (document.querySelector(".story") as HTMLElement).offsetHeight - window.innerHeight,
  );
  // steady scrolling, a notch every 80ms, like a hand on a wheel
  for (let y = 0; y < end + 400; y += 120) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(80);
  }
  await settle(page);
  const stall = await readStall(page);
  console.log("  " + describeStall("home story, steady scroll", stall));
  expect(stall.maxGap, "longest freeze (ms)").toBeLessThan(3000);
});

test("shop: load, scroll, filter and hover on a slow processor", async ({ page }) => {
  await installStallMeter(page);
  await page.goto("/shop");
  await page.mouse.move(640, 400);
  await page.waitForTimeout(1500);
  const cdp = await throttled(page);

  const idle = await idleLoad(page, cdp);
  console.log(`  shop, doing nothing: main thread ${idle}% busy`);
  await readStall(page);

  for (let i = 0; i < 14; i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(80);
  }
  await settle(page);
  console.log("  " + describeStall("shop scroll", await readStall(page)));

  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
  const chips = page.locator(".shop-bar nav button");
  for (let i = 1; i < (await chips.count()); i++) {
    await chips.nth(i).click();
    await page.waitForTimeout(500);
  }
  await chips.first().click();
  await page.waitForTimeout(500);
  const filter = await readStall(page);
  console.log("  " + describeStall("shop filtering", filter));

  // sweep the pointer across the cards: tilt, cursor bloom, button reveal
  const cards = page.locator("article[data-flower]");
  for (let i = 0; i < Math.min(6, await cards.count()); i++) {
    const box = await cards.nth(i).boundingBox();
    if (!box) continue;
    await page.mouse.move(box.x + box.width / 2, box.y + 80, { steps: 12 });
    await page.waitForTimeout(250);
  }
  const hover = await readStall(page);
  console.log("  " + describeStall("shop hovering cards", hover));
  expect(Math.max(filter.maxGap, hover.maxGap), "longest freeze (ms)").toBeLessThan(3000);
});

test("moving between pages on a slow processor", async ({ page }) => {
  await installStallMeter(page);
  await page.goto("/");
  await page.waitForTimeout(1500);
  await throttled(page);
  const nav = (name: string) =>
    page.locator('header nav[aria-label="Main navigation"]').getByRole("link", { name, exact: true });
  for (const [name, url] of [
    ["Shop", /\/shop$/],
    ["Home", /\/$/],
    ["Shop", /\/shop$/],
    ["Contact", /\/contact$/],
  ] as const) {
    const started = Date.now();
    await nav(name).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator("h1").first()).toBeVisible();
    const took = Date.now() - started;
    await page.waitForTimeout(600);
    const stall = await readStall(page);
    console.log(`  → ${name}: ${took}ms to show; ` + describeStall("after arriving", stall));
  }
});
