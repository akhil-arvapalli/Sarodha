// Unit tests for the pure logic in src/lib. Run with `npm test`.
//
// They use Node's built-in test runner and import the TypeScript sources
// directly (Node 22.18+ strips the types), so there is nothing to install.
// Database rules are tested separately in supabase/tests/behaviour.sql.

import test from "node:test";
import assert from "node:assert/strict";

import { formatINR, DELIVERY_FEE, FREE_DELIVERY_ABOVE } from "../src/lib/format.ts";
import { formatPhone, getAccountPhone, getLoginPhone, syntheticEmail } from "../src/lib/phone.ts";
import { bouquetFlower, flowerFor } from "../src/lib/flower-kind.ts";
import { rateLimit } from "../src/lib/rate-limit.ts";
import { storyBloom } from "../src/lib/story-bloom.ts";

test("prices are stored in paise and shown in whole rupees", () => {
  assert.equal(formatINR(129900), "₹1,299");
  assert.equal(formatINR(0), "₹0");
  assert.equal(formatINR(54900), "₹549");
});

test("delivery constants match the rule in supabase/schema.sql (place_order)", () => {
  // schema.sql: v_delivery := case when v_subtotal >= 99900 then 0 else 4900 end
  assert.equal(DELIVERY_FEE, 4900);
  assert.equal(FREE_DELIVERY_ABOVE, 99900);
});

test("a sign-in phone comes from the login email", () => {
  const user = { email: syntheticEmail("9876543210"), user_metadata: {} };
  assert.equal(getLoginPhone(user), "9876543210");
  assert.equal(formatPhone("9876543210"), "+91 98765 43210");
});

test("profile metadata can never change which phone an account signs in as", () => {
  // Any signed-in user can rewrite their own metadata from the browser. This
  // is the order-history leak: the old code trusted this field.
  const attacker = {
    email: syntheticEmail("9000000001"),
    user_metadata: { phone: "9876543210" },
  };
  assert.equal(getLoginPhone(attacker), "9000000001");

  const metadataOnly = { email: "someone@example.com", user_metadata: { phone: "9876543210" } };
  assert.equal(getLoginPhone(metadataOnly), "");
  // ...while the display helper may still show it, for pre-filling forms
  assert.equal(getAccountPhone(metadataOnly), "9876543210");
});

test("an unconfirmed phone on the account is not trusted either", () => {
  const unconfirmed = { phone: "919876543210", email: "x@example.com", user_metadata: {} };
  assert.equal(getLoginPhone(unconfirmed), "");
  const confirmed = { ...unconfirmed, phone_confirmed_at: "2026-01-01T00:00:00Z" };
  assert.equal(getLoginPhone(confirmed), "9876543210");
});

test("the cursor flower is read from the product name", () => {
  assert.deepEqual(flowerFor("Deep Red Rose Hand-tie"), { kind: "rose", color: "#d42a41" });
  assert.equal(flowerFor("White Tulip Wrap")?.kind, "tulip");
  assert.equal(flowerFor("Orange Gerbera Posy")?.kind, "daisy");
  assert.equal(flowerFor("Sunrise Mixed Bouquet")?.kind, "bouquet");
  // the first colour word wins
  assert.equal(flowerFor("Red and Yellow Roses")?.color, "#d42a41");
  // names that mention no flower
  assert.equal(flowerFor("Occasions"), null);
  assert.equal(bouquetFlower("Something New").kind, "rose");
});

test("the rate limiter allows a burst up to the limit, then refuses", () => {
  const key = `test:${Math.random()}`;
  assert.equal(rateLimit(key, 3, 60_000), true);
  assert.equal(rateLimit(key, 3, 60_000), true);
  assert.equal(rateLimit(key, 3, 60_000), true);
  assert.equal(rateLimit(key, 3, 60_000), false);
  // another caller is unaffected
  assert.equal(rateLimit(`${key}:other`, 3, 60_000), true);
});

test("story bloom is clamped to 0..1 and only reports real changes", () => {
  const seen = [];
  const stop = storyBloom.subscribe((v) => seen.push(v));
  storyBloom.set(0.5);
  storyBloom.set(0.5); // unchanged: no second call
  storyBloom.set(7);
  storyBloom.set(-3);
  stop();
  storyBloom.set(0.25); // after unsubscribing: not seen
  assert.deepEqual(seen, [0, 0.5, 1, 0]);
  storyBloom.set(0);
});

// ---------------- WhatsApp order message ----------------
{
  const { buildOrderMessage, whatsappUrl } = await import("../src/lib/whatsapp-order.ts");

  test("order message lists every line, the totals and only the details given", () => {
    const text = buildOrderMessage(
      "Sarodha",
      [
        { name: "Deep Red Rose Hand-tie", qty: 2, price: 74900 },
        { name: "Pink Tulip Bunch", qty: 1, price: 99900 },
      ],
      0,
      { name: " Asha ", address: "12 Example Road", when: "", note: undefined },
    );
    assert.match(text, /^Hello Sarodha, I would like to order:/);
    assert.match(text, /• 2 × Deep Red Rose Hand-tie — ₹1,498/);
    assert.match(text, /• 1 × Pink Tulip Bunch — ₹999/);
    assert.match(text, /Subtotal: ₹2,497\nDelivery: Free\nTotal: ₹2,497/);
    assert.match(text, /Name: Asha\nDeliver to: 12 Example Road$/);
    assert.doesNotMatch(text, /When:|Card message:/);
  });

  test("order message adds the delivery fee to the total", () => {
    const text = buildOrderMessage("Sarodha", [{ name: "Posy", qty: 1, price: 50000 }], 4900);
    assert.match(text, /Delivery: ₹49\nTotal: ₹549$/);
  });

  test("whatsapp link keeps only the digits of the number and encodes the text", () => {
    const url = whatsappUrl("+91 98765-43210", "a b\n&c");
    assert.equal(url, "https://wa.me/919876543210?text=a%20b%0A%26c");
  });
}

// ---------------- which ways of ordering a mode switches on ----------------
{
  const { orderWays, ORDER_MODE, TAKES_WHATSAPP, TAKES_ONLINE } = await import("../src/lib/site-config.ts");

  test("each order mode switches on the right ways of ordering", () => {
    assert.deepEqual(orderWays("both"), { whatsapp: true, online: true });
    assert.deepEqual(orderWays("whatsapp"), { whatsapp: true, online: false });
    assert.deepEqual(orderWays("online"), { whatsapp: false, online: true });
  });

  test("the flags the pages read follow ORDER_MODE, and at least one way is on", () => {
    assert.deepEqual({ whatsapp: TAKES_WHATSAPP, online: TAKES_ONLINE }, orderWays(ORDER_MODE));
    assert.ok(TAKES_WHATSAPP || TAKES_ONLINE);
  });
}

// ---------------- shop colours ----------------
{
  const { colourOf, flowerFromKey, resolveProductFlower } = await import("../src/lib/flower-kind.ts");

  test("a bouquet's colour is the first colour word in its name", () => {
    assert.equal(colourOf("Deep Red Rose Hand-tie")?.id, "red");
    assert.equal(colourOf("Red and Yellow Roses")?.id, "red");
    assert.equal(colourOf("Sunrise Mixed Bouquet")?.id, "orange");
    assert.equal(colourOf("White Tulip Wrap")?.label, "White");
    assert.equal(colourOf("Garden Rose Bundle"), null);
  });

  test("animation_key resolves deterministically with name fallback", () => {
    assert.deepEqual(flowerFromKey("tulip-white"), { kind: "tulip", color: "#fff8ec" });
    assert.deepEqual(flowerFromKey("marigold"), { kind: "marigold", color: "#f6b233" });
    assert.equal(flowerFromKey("unknown-key"), null);
    assert.deepEqual(
      resolveProductFlower({ name: "Renamed Bouquet", animation_key: "daisy-orange" }),
      { kind: "daisy", color: "#f7861d", animationKey: "daisy-orange" },
    );
    assert.equal(
      resolveProductFlower({ name: "Pink Tulip Bunch", animation_key: null }).animationKey,
      "tulip-pink",
    );
  });
}

// ---------------- live worker catalogue merge ----------------
{
  const { mergeWorkerProducts } = await import("../src/lib/inventory-catalogue.ts");
  const { PREVIEW_PRODUCTS } = await import("../src/lib/preview-catalogue.ts");

  test("mergeWorkerProducts keeps live stock and animation_key while enriching local metadata", () => {
    const merged = mergeWorkerProducts(
      [
        {
          id: 4,
          sku: "SAR-004",
          name: "White Tulip Wrap",
          slug: "white-tulip-wrap",
          stock: 11,
          animation_key: "tulip-white",
        },
        {
          id: 8,
          sku: "SAR-008",
          name: "Garden Rose Bundle",
          slug: "garden-rose-bundle",
          stock: 0,
          animation_key: "rose-pink",
        },
        {
          id: 99,
          sku: "SAR-099",
          name: "Brand New Lotus",
          slug: "brand-new-lotus",
          stock: 7,
          animation_key: "marigold",
        },
      ],
      PREVIEW_PRODUCTS,
    );

    assert.equal(merged.length, 3);
    assert.equal(merged[0].stock, 11);
    assert.equal(merged[0].price, 89900);
    assert.equal(merged[0].image_url, "/preview/white-tulips.jpg");
    assert.equal(merged[0].animation_key, "tulip-white");
    assert.equal(merged[1].stock, 0);
    assert.equal(merged[1].sku, "SAR-008");
    assert.equal(merged[2].id, "d1-99");
    assert.equal(merged[2].stock, 7);
    assert.equal(merged[2].animation_key, "marigold");
    assert.equal(merged[2].image_url, "");

    const overridden = mergeWorkerProducts(
      [
        {
          id: 4,
          sku: "SAR-004",
          name: "White Tulip Wrap",
          slug: "white-tulip-wrap",
          stock: 11,
          animation_key: "tulip-white",
          image_url: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=",
        },
        {
          id: 8,
          sku: "SAR-008",
          name: "Garden Rose Bundle",
          slug: "garden-rose-bundle",
          stock: 2,
          animation_key: "rose-pink",
          image_url: "",
        },
      ],
      PREVIEW_PRODUCTS,
    );
    assert.match(overridden[0].image_url, /^data:image\/webp;base64,/);
    assert.equal(overridden[1].image_url, "/preview/roses-bundle.jpg");
  });
}

// ---------------- story rail bridge ----------------
{
  const { storyRailBridge } = await import("../src/lib/story-rail.ts");

  test("storyRailBridge publishes chapter updates and forwards jumps", () => {
    const seen = [];
    const stop = storyRailBridge.subscribe((s) => seen.push(s.chapterIndex));
    storyRailBridge.update({ hasStory: true, chapterIndex: 2, storyProgress: 0.62 });

    let jumped = -1;
    storyRailBridge.registerJump((idx) => {
      jumped = idx;
    });
    assert.equal(storyRailBridge.jumpToChapter(1), true);
    assert.equal(jumped, 1);

    stop();
    storyRailBridge.reset();
    assert.equal(storyRailBridge.get().hasStory, false);
    assert.equal(storyRailBridge.jumpToChapter(0), false);
    assert.deepEqual(seen, [-1, 2]);
  });
}
