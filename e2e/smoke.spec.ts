import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

// Every public page opens, shows its heading, and logs no errors.

const pages = [
  { path: "/", heading: /Cut at dawn/i },
  { path: "/shop", heading: /The shop/i },
  { path: "/decorations", heading: /.+/ },
  { path: "/contact", heading: /.+/ },
  { path: "/cart", heading: /.+/ },
  { path: "/login", heading: /.+/ },
];

for (const { path, heading } of pages) {
  test(`${path} opens without errors`, async ({ page }) => {
    const problems = watchErrors(page);
    const response = await page.goto(path);
    expect(response?.status(), `${path} status`).toBeLessThan(400);
    await expect(page.locator("h1").first()).toHaveText(heading);
    // let late scripts (effects, lazy components) run before judging
    await page.waitForTimeout(1500);
    expect(problems, `problems on ${path}`).toEqual([]);
  });
}

test("a product page opens from the shop", async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto("/shop");
  const first = page.locator("article[data-flower] a[href^='/product/']").first();
  const name = await first.getAttribute("aria-label");
  await first.click();
  await expect(page).toHaveURL(/\/product\//);
  await expect(page.locator("h1")).toHaveText(name ?? /.+/);
  await page.waitForTimeout(1000);
  expect(problems).toEqual([]);
});

test("an unknown address shows the not-found page, not a crash", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.locator("body")).toContainText(/.+/);
});

// What the server sends must be what stays. If scripts rebuild a piece of the
// page after it loads, that piece blinks out for a moment and a click on it
// is lost: the page feels stuck. The check keeps hold of the very elements
// the server rendered and asks, once scripts have run, whether they are
// still the ones on the page.
const mustSurvive = [
  { path: "/shop", what: "the first product card", selector: "article[data-flower]" },
  { path: "/shop", what: "an add-to-cart button", selector: "article[data-flower] button[aria-label^='Add ']" },
  { path: "/", what: "the main button", selector: "[data-hero] a.btn-accent" },
  { path: "/", what: "a home product card", selector: "#bench article[data-flower]" },
];

for (const { path, what, selector } of mustSurvive) {
  test(`${what} on ${path} is not rebuilt after loading`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.evaluate((sel) => {
      (window as unknown as { __kept: Element | null }).__kept = document.querySelector(sel);
    }, selector);
    await page.waitForFunction(() => document.documentElement.classList.contains("lenis"));
    await page.waitForTimeout(2000);
    const state = await page.evaluate((sel) => {
      const kept = (window as unknown as { __kept: Element | null }).__kept;
      return {
        wasThere: !!kept,
        stillOnPage: !!kept && document.contains(kept),
        stillTheOne: kept === document.querySelector(sel),
      };
    }, selector);
    expect(state).toEqual({ wasThere: true, stillOnPage: true, stillTheOne: true });
  });
}
