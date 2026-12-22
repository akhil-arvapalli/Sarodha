# Sarodha — flower studio storefront, Bengaluru

Next.js 16 (App Router) · Tailwind v4 · GSAP · Web Audio · Supabase and Razorpay (optional)

A scroll-driven story that opens from the logo's lotus, a veena you can play,
a shop and cart, and orders sent by WhatsApp. What is specific to Sarodha is
described in **[`docs/site-reference.md`](docs/site-reference.md)**.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

It runs straight away with sample bouquets and needs no accounts. The cart
offers two ways to order, WhatsApp and online payment (`ORDER_MODE` in
`src/lib/site-config.ts`, currently `"both"`; set it to `"whatsapp"` or
`"online"` to keep just one). WhatsApp ordering works as soon as the real
number is in that file, along with the phone, email and address.

Online payment is not connected yet: sections 1 to 4 below set it up. Until
then the "Pay online" choice in the cart shows a note instead of a checkout.

---

## 1. Fastest way to go live (no local install needed)

Local `npm install` can be slow or hang on some networks. You don't need it to deploy:

1. Push this folder to a GitHub repo.
2. Go to **vercel.com → Add New → Project → import the repo**. Vercel installs and builds in the cloud.
3. Add the environment variables (section 3) in the Vercel project settings, then **Deploy**.
4. Open `https://YOUR-SITE/api/health` — it tells you exactly what is still missing.
   Once everything is set it only says `healthy: true`; sign in as admin first to see the full report.

## 2. Database setup (Supabase) — once

1. Create a project at supabase.com.
2. **SQL Editor → paste all of `supabase/schema.sql` → Run.**
   Safe to re-run any time; it also upgrades an older (v1) database.
3. **Authentication → Users → Add user** with your admin email + password.
4. In the SQL editor, allow that email into the admin panel:
   ```sql
   insert into public.admin_emails (email) values ('you@example.com');  -- lowercase
   ```
5. **Project Settings → API** → copy the URL, anon key, and service_role key.

## 3. Environment variables

Copy `.env.example`. Required:

| Variable | Where |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | same page. **Server only, never expose** |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay → Settings → API Keys (use `rzp_test_` first) |
| `RAZORPAY_WEBHOOK_SECRET` | any long random string you choose (see 4) |
| `CRON_SECRET` *(optional)* | any long random string |
| `NEXT_PUBLIC_SITE_URL` *(optional)* | your domain, used by sitemap/robots |

## 4. Razorpay webhook (important)

If a customer pays and then closes the tab, only the webhook can confirm that order.

Razorpay Dashboard → **Settings → Webhooks → Add**:
- URL: `https://YOUR-SITE/api/razorpay-webhook`
- Secret: the same value as `RAZORPAY_WEBHOOK_SECRET`
- Events: `payment.captured`, `order.paid`

## 5. Run locally (optional)

```bash
nvm use            # Node 20+ (see .nvmrc)
npm install
cp .env.example .env.local   # fill it in
npm run dev        # http://localhost:3000
```

**If `npm install` hangs:** `npm cache clean --force`, delete `node_modules` and `package-lock.json`
is NOT needed (the lockfile is correct) — try `npm install --prefer-offline`, switch network/VPN,
disable antivirus real-time scanning on the project folder (Windows), or use `pnpm install`.
Or just deploy through GitHub → Vercel (section 1).

---

## How it works (system design)

The full design, with diagrams of the data model, the checkout sequence and the order states,
is in **[`docs/system-design.md`](docs/system-design.md)**. Short version:

```
Browser ──► Next.js (Vercel) ──► Supabase Postgres
   │             │  ▲                 ▲
   │             │  └── Razorpay ─────┘ (webhook)
   └── Realtime stock updates ─────────┘
```

**Security model**
- The browser can only *read* the active catalogue and *submit* decoration enquiries. It cannot touch orders at all.
- Every money/stock action is a Postgres function callable **only by the server** (service role):
  `place_order`, `attach_razorpay_order`, `mark_order_paid`, `cancel_unpaid_order`, `expire_stale_orders`.
- Prices and totals are **always recomputed in the database**. The browser's cart prices are display-only.
- A payment is bound to the Razorpay order created for *that* order; a valid payment for a cheaper order can't be replayed.
- Admin = a row in `public.admin_emails`. The UI gate and the database row-level-security use the same check, and it fails closed.

**Checkout flow**
1. `POST /api/checkout` → validates → `place_order` (locks stock, 15-min hold, 20 once the payment window opens) → creates the Razorpay order for the DB total → binds it.
   If anything fails after stock is reserved, the hold is released immediately.
2. Razorpay modal opens. Closing it calls `/api/cancel-order` (stock returns).
3. On success: `/api/verify-payment` (signature) **and** `/api/razorpay-webhook` both mark the order paid. Both are idempotent.
4. Abandoned unpaid orders expire automatically: whenever someone starts a checkout, whenever the catalogue is loaded (at most once a minute), and in a daily cron at `/api/cron/expire-orders`.
5. If a payment arrives after the hold expired, stock is re-reserved; if it's gone, the order is flagged for you in the admin note.

**Routes**

| Route | Purpose |
|---|---|
| `/` `/shop` `/product/[id]` `/decorations` `/contact` | storefront |
| `/cart` `/checkout` `/order-success` | purchase flow |
| `/login` `/account` | phone-based customer accounts + order history (orders placed while signed in; matched on account, not phone) |
| `/admin/*` | dashboard, products, orders, enquiries (guarded by `proxy.ts` + server check + RLS) |
| `/api/checkout` `/api/verify-payment` `/api/razorpay-webhook` `/api/cancel-order` | payments |
| `/api/check-phone` | account lookup (rate-limited) |
| `/api/cron/expire-orders` | releases stale holds (needs `CRON_SECRET`) |
| `/api/health` | deployment self-check |
| `/robots.txt` `/sitemap.xml` | SEO |

## Customising

All business details live in **`src/lib/site-config.ts`**: phone, email, WhatsApp, hours, social links,
reviews, proof numbers. Social icons, reviews and stats stay hidden until you fill them with real values.
Every value marked `PLACEHOLDER` there must be replaced before launch.

## Tests

- `npm test` — unit tests for the logic in `src/lib` (needs Node 22.18 or newer; nothing to install).
- `npm run lint` and `npm run typecheck`.
- `npm run test:e2e` — browser tests (pages, navigation, the story, shop, cart, phone) against the dev server.
  `npm run test:e2e:prod` runs them against a production build; `npm run test:perf` measures freezes.
  They use the Edge already on Windows and download nothing.
- `supabase/tests/behaviour.sql` — checks of the money/stock/permission rules. Run it by hand against a
  **scratch** Postgres (not your live Supabase project) after loading `schema.sql`.
- `.github/workflows/ci.yml` runs lint, types, unit tests and a build on every push once the project is on GitHub.

**After pulling changes to `supabase/schema.sql`, run the whole file again** in the Supabase SQL editor.
It is safe to re-run and it is how new columns and rules reach your database.

## Before you take real money — checklist
- [ ] `schema.sql` run, admin email inserted, `/api/health` shows `healthy: true`
- [ ] Razorpay in **test mode**: make a test purchase, close the tab mid-payment, confirm the webhook marks it paid
- [ ] Webhook secret set; switch to live keys last
- [ ] Real phone/email/social links in `site-config.ts`
- [ ] Real product photos uploaded (`image_url` in Admin → Products)
