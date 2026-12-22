import { expect, test } from "@playwright/test";
import { expectScrollable, scrollY, settle, watchErrors, wheel } from "./helpers";

// Moving between pages: every link responds, every page starts at the top,
// and every page can be scrolled afterwards. Smooth scrolling keeps its own
// idea of where the page is, so "arrive on a new page and the wheel does
// nothing" is exactly the kind of bug this file exists to catch.

const nav = (page: import("@playwright/test").Page, name: string) =>
  page.locator('header nav[aria-label="Main navigation"]').getByRole("link", { name, exact: true });

test("header links work in sequence and each page scrolls", async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto("/");
  const stops: Array<[string, RegExp]> = [
    ["Shop", /\/shop$/],
    ["Decorations", /\/decorations$/],
    ["Contact", /\/contact$/],
    ["Home", /\/$/],
  ];
  for (const [name, url] of stops) {
    // the header tucks away on the way down; a nudge up brings it back
    await wheel(page, -200);
    const started = Date.now();
    await nav(page, name).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator("h1").first()).toBeVisible();
    console.log(`  → ${name}: ${Date.now() - started}ms`);
    await expect.poll(() => scrollY(page), { message: `${name} should open at the top` }).toBe(0);
    await expectScrollable(page);
  }
  expect(problems).toEqual([]);
});

test("leaving mid-scroll does not drag the next page down", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(640, 400);
  // deep into the story, then leave while the scroll is still gliding
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 500);
  await page.waitForTimeout(250);
  await page.mouse.wheel(0, -300);
  await nav(page, "Shop").click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.locator("h1")).toHaveText(/The shop/i);
  await settle(page);
  // it must still be at the top a moment later, not creeping back down
  await page.waitForTimeout(800);
  expect(await scrollY(page)).toBe(0);
  await expectScrollable(page);
});

test("back and forward keep working", async ({ page }) => {
  await page.goto("/shop");
  await nav(page, "Contact").click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/shop$/);
  await expect(page.locator("h1")).toHaveText(/The shop/i);
  await expectScrollable(page);
  await page.goForward();
  await expect(page).toHaveURL(/\/contact$/);
  await expectScrollable(page);
});

test("the logo and the footer link both lead somewhere that scrolls", async ({ page }) => {
  await page.goto("/shop");
  await page.getByRole("link", { name: "Sarodha, home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expectScrollable(page);
  await page.goto("/contact");
  await page.locator("footer").getByRole("link", { name: /Shop today/ }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await expect.poll(() => scrollY(page)).toBe(0);
  await expectScrollable(page);
});
