import { expect, test } from "@playwright/test";
import {
  describeStall,
  expectScrollable,
  installStallMeter,
  interactive,
  readStall,
  scrollY,
  settle,
  watchErrors,
  wheel,
} from "./helpers";

// The home page story: scrolled from the first frame to the last and back,
// the way a visitor does it, checking that every wheel turn moves the page
// and that the scene ends up where it should.

test("the story plays to the door and back without getting stuck", async ({ page }) => {
  await installStallMeter(page);
  const problems = watchErrors(page);
  await page.goto("/");

  const hero = page.locator("[data-hero]");
  const clock = page.locator("[data-clock]");
  const cards = page.locator("[data-card]");
  await expect(hero).toHaveAttribute("data-on", "true");
  await page.mouse.move(900, 300);
  await page.waitForTimeout(800);
  await readStall(page); // start measuring after the page has loaded

  const storyLength = await page.evaluate(
    () => (document.querySelector(".story") as HTMLElement).offsetHeight - window.innerHeight,
  );
  expect(storyLength, "the story should take several screens of scrolling").toBeGreaterThan(2000);

  // ---- down
  let y = 0;
  const seen = new Set<number>();
  for (let step = 0; y < storyLength + 300 && step < 80; step++) {
    const next = await wheel(page, 450);
    expect(next, `the page stopped moving at ${y}px`).toBeGreaterThan(y);
    y = next;
    for (let i = 0; i < 4; i++) {
      if ((await cards.nth(i).getAttribute("data-on")) === "true") seen.add(i);
    }
  }
  expect([...seen].sort(), "all four chapter captions should have shown").toEqual([0, 1, 2, 3]);
  await expect(clock).toHaveText("12:10 PM");
  // the stage has let go and the products are on screen
  await expect(page.locator("#bench h2")).toBeInViewport();
  const down = await readStall(page);
  console.log("  " + describeStall("scrolling down the story", down));

  // ---- back up
  for (let step = 0; y > 0 && step < 80; step++) {
    const next = await wheel(page, -700);
    expect(next, `the page stopped moving at ${y}px on the way up`).toBeLessThan(y);
    y = next;
  }
  await expect(hero).toHaveAttribute("data-on", "true");
  await expect(clock).toHaveText("6:00 AM");
  const up = await readStall(page);
  console.log("  " + describeStall("scrolling back up", up));

  // a freeze a visitor would call "stuck"
  expect(Math.max(down.maxGap, up.maxGap), "longest freeze while scrolling (ms)").toBeLessThan(1500);
  expect(problems).toEqual([]);
});

test("the stage stays pinned for the whole story, then releases", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(900, 300);
  const stageTop = () =>
    page.evaluate(() => Math.round(document.querySelector("[data-stage]")!.getBoundingClientRect().top));
  expect(await stageTop()).toBe(0);
  await wheel(page, 1500);
  expect(await stageTop(), "pinned mid-story").toBe(0);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await settle(page);
  expect(await stageTop(), "released after the story").toBeLessThan(0);
});

test("chapter buttons and the skip link jump, and the page still scrolls after", async ({ page }) => {
  await page.goto("/");
  await interactive(page);
  const clock = page.locator("[data-clock]");
  await page.getByRole("button", { name: "Road" }).click();
  await expect(page.locator("[data-card]").nth(2)).toHaveAttribute("data-on", "true");
  await expect(clock).not.toHaveText("6:00 AM");
  await settle(page);
  await expectScrollable(page);

  await page.getByRole("link", { name: "Skip to flowers" }).click();
  await expect(page.locator("#bench h2")).toBeInViewport();
  await settle(page);
  const before = await scrollY(page);
  await wheel(page, 400);
  expect(await scrollY(page)).toBeGreaterThan(before);
});

test("reloading in the middle of the story comes back in the same place", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(900, 300);
  await wheel(page, 1800);
  const before = await scrollY(page);
  await page.reload();
  await expect(page.locator("[data-stage]")).toBeVisible();
  await settle(page);
  // the scroll distance exists from the first paint, so the browser can put
  // the page back where it was instead of dumping the visitor at the top
  expect(Math.abs((await scrollY(page)) - before)).toBeLessThan(50);
  await expect(page.locator("[data-hero]")).toHaveAttribute("data-on", "false");
});
