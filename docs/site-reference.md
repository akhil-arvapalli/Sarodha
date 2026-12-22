# Sarodha: site reference

What this site is, how it is built, and why. Written for the owner. For the
backend in depth (database, payment sequence, security) see `system-design.md`.

Last updated: 22 December 2026.

---

## 1. What the site is

Sarodha is a flower studio in Bengaluru: hand-tied bouquets for same-day
delivery, and enquiries for event decoration. It is built on the same
foundation as the Arkiara site (same store, cart, admin and database design)
with its own identity, story and interactions.

## 2. Where the look comes from

Everything is taken from the logo.

| From the logo | On the site |
|---|---|
| The pink sky | The opening screen, the theme colour |
| The lotus line (magenta) | Main buttons, prices, focus rings (`--color-accent`) |
| The veena (rosewood) | Text and dark sections; there is no black on the site |
| The cream glow | The rim round the lotus on the opening screen |
| The lettering (Sancreek) | The wordmark and a few large figures |

Brass (`--color-marigold`) is the veena's strings, and lotus-pad green
(`--color-leaf`) is the third colour. All tokens are in `src/app/globals.css`.

**Type:** Sancreek (wordmark; it is the font embedded in the logo PDF),
Rozha One (headings), Yrsa (product names and prices), Anek Latin (text).

## 3. What is new compared with Arkiara

| Piece | File | What it does |
|---|---|---|
| The mark | `src/components/brand/mark.tsx` | The lotus and veena redrawn as SVG, each petal its own shape so it can open |
| Opening | `src/components/story/flower-story.tsx` | The logo blooms on load. Scrolling opens the petals and the camera passes through the lotus into the day |
| Bengaluru story | `src/components/story/scene-*.tsx` | Farms below Nandi Hills, the studio, a ride under pink trumpet trees and the Metro, past Vidhana Soudha and the Glass House, to a door with a toran and a kolam |
| Moving background | `story-timeline.ts` (`buildAmbient`) | The Metro crosses overhead; trumpet-tree flowers fall as the scooter passes |
| The veena | `src/lib/veena.ts` | A plucked string synthesised in the browser. No audio files. Off until the visitor turns it on |
| Strings band | `src/components/home/veena-strings.tsx` | Six strings across the home page that can be strummed with the pointer, tapped, or played from the keyboard |
| Chapter strings | `flower-story.tsx` | The story's four chapters are four strings; each hums (and sounds) when its chapter starts |
| Scroll string | `src/components/scroll-progress.tsx` | The progress line is a brass string that shivers while the page moves |
| Lotus cursor | `src/components/flower-cursor.tsx` | The pointer is a bud that opens into a lotus; over a bouquet it becomes that bouquet's flower. A rose first grows on its stem, seen from the side, then turns and opens from above |
| Toran | `src/components/shop/awning.tsx` | Mango leaves and marigolds strung across the top of the shop |
| Shop by colour | `src/components/shop/shop-bench.tsx`, `src/lib/flower-kind.ts` | A row of petal-shaped colour pills under the filter bar. Colours are read from the bouquet names, so a new bouquet joins its colour by itself |
| Made-to-order tile | `src/components/shop/shop-note.tsx` | The last place in the shop grid: "Can't see the one you want?" with a WhatsApp button. It also fills the grid's last row |
| Card strings | `src/components/product-card.tsx` | A brass string under each bouquet's photo that hums when pointed at; with sound on, each card plays its own note |
| More pickers | `src/components/story/actor-pickers.tsx` | Two more people in the field: a grower cutting marigolds, and a girl in a langa with a basket on her hip. Set `EXTRA_PICKERS.left` or `.right` to `false` to remove either |
| The scooter | `src/components/story/actor-scooter.tsx` | A pink and cream retro scooter with a cane flower box. The original yellow one is kept: change `VEHICLE` to `"classic"` to use it |
| Ordering choice | `src/components/order-choice.tsx`, `whatsapp-order.tsx` | See section 4 |

## 4. How orders are placed

Set in `src/lib/site-config.ts`:

```ts
export const ORDER_MODE = "both" as OrderMode; // "both" | "whatsapp" | "online"
```

- **`both` (current):** the cart shows a two-way choice, WhatsApp first.
- **`whatsapp`:** the cart asks for a name and address, then opens WhatsApp
  with the order written out. The shop confirms and takes payment in the
  chat. No database or payment account is needed. Sign-in and "My orders"
  are hidden.
- **`online`:** the full checkout from Arkiara: Razorpay, accounts, live
  stock holds, the admin area. Needs Supabase and Razorpay set up as in
  `README.md`.

To keep just one, change that one word. The cart, header, footer and FAQs
follow it.

Online payment is **not connected** in this copy. Until it is, choosing
"Pay online" in the cart shows a held-back button and a note instead of a
checkout that cannot finish. Decoration enquiries go to WhatsApp whenever
WhatsApp ordering is on and no database is connected.

## 5. Before launch

- **Contact details are placeholders.** Phone, WhatsApp, email, hours and
  address are all in `src/lib/site-config.ts`, marked `PLACEHOLDER`. The cart
  shows a note until the WhatsApp number is real.
- **Product photos and names are samples** (`src/lib/preview-catalogue.ts`).
- **Story wording** ("Growers cut the stems while the fields are still
  cool…", the 2 PM cut-off, free delivery above ₹999) was carried over from
  Arkiara. Change anything that is not true for Sarodha.
- **No real phone has been used.** Phone layout was checked in an emulated
  phone only.
- **The browser tests in `e2e/` have not been re-run** since the redesign;
  some will need their expectations updated.

## 6. Where things are

| Looking for | Go to |
|---|---|
| Colours, type, button styles | `src/app/globals.css` |
| Phone, email, hours, order mode | `src/lib/site-config.ts` |
| The story's drawings | `src/components/story/scene-*.tsx`, `actor-*.tsx` |
| The story's wording and timing | `flower-story.tsx`, `story-timeline.ts` |
| The notes the strings play | `src/lib/veena.ts` |
| Sample bouquets | `src/lib/preview-catalogue.ts` |
| Database and payments | `supabase/schema.sql`, `src/app/api/*`, `docs/system-design.md` |
| The logo files | `brand/` |
