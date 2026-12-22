import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectScrollable, interactive, watchErrors, wheel } from "./helpers";

// The shop: filters, sorting, and getting a bouquet into the cart. Written
// against whatever products are there (the sample catalogue in development,
// the real one otherwise), so it reads counts and prices off the page.

const cards = (page: Page) => page.locator("article[data-flower]");
const chips = (page: Page) => page.locator(".shop-bar nav button");
const cartPill = (page: Page) => page.locator("[data-cart-pill]");

async function priceOf(card: Locator): Promise<number> {
  const text = await card.innerText();
  const match = text.match(/₹\s?([\d,]+)/);
  return match ? Number(match[1].replace(/,/g, "")) : NaN;
}

test("category chips narrow the bench to their own count", async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto("/shop");
  const total = await cards(page).count();
  expect(total, "the shop should list products").toBeGreaterThan(0);

  const chipCount = await chips(page).count();
  for (let i = 1; i < chipCount; i++) {
    const chip = chips(page).nth(i);
    const label = (await chip.innerText()).trim();
    const expected = Number(label.match(/(\d+)\s*$/)?.[1]);
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(cards(page), `"${label}" should show ${expected} bouquets`).toHaveCount(expected);
  }

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards(page)).toHaveCount(total);
  expect(problems).toEqual([]);
});

test("budget filter and price sorting do what they say", async ({ page }) => {
  await page.goto("/shop");
  const selects = page.locator("select:visible");

  await selects.nth(0).selectOption("under-800");
  const summary = page.getByText(/^\d+ bouquets? .*under ₹800/);
  await expect(summary).toBeVisible();
  // cards that were filtered out fade away first: wait until they are gone
  const cheap = Number((await summary.innerText()).match(/^\d+/)![0]);
  await expect(cards(page)).toHaveCount(cheap);
  for (let i = 0; i < cheap; i++) {
    expect(await priceOf(cards(page).nth(i))).toBeLessThan(800);
  }

  await selects.nth(0).selectOption("any");
  await selects.nth(1).selectOption("price-asc");
  // sold-out bouquets are kept at the end, so compare only what can be bought
  const inStock = page.locator("article[data-flower]:not(:has-text('Sold out'))");
  await expect(inStock.first()).toBeVisible();
  const prices: number[] = [];
  for (let i = 0; i < (await inStock.count()); i++) prices.push(await priceOf(inStock.nth(i)));
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test("a filter with no matches offers a way back", async ({ page }) => {
  await page.goto("/shop");
  const selects = page.locator("select:visible");
  await selects.nth(0).selectOption("under-800");
  const chipCount = await chips(page).count();
  let emptied = false;
  for (let i = 1; i < chipCount && !emptied; i++) {
    const label = (await chips(page).nth(i).innerText()).trim();
    if (/(^|\D)0\s*$/.test(label)) {
      await chips(page).nth(i).click();
      emptied = true;
    }
  }
  test.skip(!emptied, "every category has something under ₹800 in this catalogue");
  await expect(page.getByText("Nothing on the bench matches that.")).toBeVisible();
  await page.getByRole("button", { name: "Show everything" }).click();
  await expect(cards(page).first()).toBeVisible();
});

test("adding from a card reaches the cart", async ({ page }) => {
  const problems = watchErrors(page);
  await page.goto("/shop");
  await interactive(page);
  await expect(cartPill(page)).toHaveAttribute("aria-label", "Cart, 0 items");

  const add = page.locator("article[data-flower] button[aria-label^='Add ']:not([disabled])").first();
  const name = (await add.getAttribute("aria-label"))!.replace(/^Add | to cart$/g, "");
  await add.scrollIntoViewIfNeeded();
  await add.click();
  await expect(cartPill(page)).toHaveAttribute("aria-label", "Cart, 1 item");
  await expect(page.getByText(`${name} added to cart`)).toBeVisible();

  await cartPill(page).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText(name).first()).toBeVisible();
  expect(problems).toEqual([]);
});

test("the filter bar follows the page down and the page keeps scrolling", async ({ page }) => {
  await page.goto("/shop");
  await page.mouse.move(640, 400);
  await wheel(page, 900);
  const top = await page.evaluate(() =>
    Math.round(document.querySelector(".shop-bar")!.getBoundingClientRect().top),
  );
  expect(top, "the bar should be stuck near the top of the screen").toBeLessThan(120);
  expect(top).toBeGreaterThanOrEqual(0);
  await expectScrollable(page);
});
