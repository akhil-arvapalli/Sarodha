import { expect, test } from "@playwright/test";
import { expectScrollable, interactive, watchErrors } from "./helpers";

// Phone-only behaviour, run in an emulated Pixel 7 with touch.

test("the menu opens with all four links and they navigate", async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto("/shop");
  await interactive(page);
  await page.getByRole("button", { name: "Open menu" }).tap();
  const menu = page.locator("#mobile-nav");
  for (const name of ["Home", "Shop", "Decorations", "Contact"]) {
    await expect(menu.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(menu.getByRole("link", { name: "Shop", exact: true })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Contact", exact: true }).tap();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(menu).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("the story is shorter on a phone and nothing overflows sideways", async ({ page }) => {
  await page.goto("/");
  const m = await page.evaluate(() => ({
    screens: ((document.querySelector(".story") as HTMLElement).offsetHeight - innerHeight) / innerHeight,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  expect(m.screens).toBeGreaterThan(3.5);
  expect(m.screens).toBeLessThan(4.6);
  expect(m.overflow).toBeLessThanOrEqual(0);
  await expectScrollable(page);
});

test("the shop's sticky bar is a single row", async ({ page }) => {
  await page.goto("/shop");
  const bar = page.locator(".shop-bar");
  await expect(bar).toBeVisible();
  const height = await bar.evaluate((el) => Math.round(el.getBoundingClientRect().height));
  expect(height).toBeLessThan(80);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the product page buy bar adds to the cart", async ({ page }) => {
  await page.goto("/shop");
  const link = page.locator("article[data-flower]:not(:has-text('Sold out')) a[href^='/product/']").first();
  await link.scrollIntoViewIfNeeded();
  await link.tap();
  await expect(page).toHaveURL(/\/product\//);

  // <html> carries data-buy-bar too (the toasts read it), so name the element
  const bar = page.locator("div[data-buy-bar]");
  await expect(bar.getByRole("button", { name: "Add to cart" })).toBeInViewport();
  await bar.getByRole("button", { name: "Add to cart" }).tap();
  await expect(page.locator("[data-cart-pill]")).toHaveAttribute("aria-label", "Cart, 1 item");

  // once the full add-to-cart box is on screen, the bar steps aside
  await page.locator("[data-buy-box]").scrollIntoViewIfNeeded();
  await expect(bar).toHaveAttribute("inert", "");
});

test("a tap blooms a flower, a mouse does not get the cursor", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.locator(".fc")).toHaveCount(0);
  await interactive(page);
  const card = page.locator("article[data-flower]").nth(1);
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  // the strip of space under the card's price: on the card, on no link
  await page.touchscreen.tap(box.x + box.width - 12, box.y + box.height - 6);
  await expect(page.locator(".tap-bloom").first()).toBeAttached();
});
