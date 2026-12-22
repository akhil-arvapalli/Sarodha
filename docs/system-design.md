# Sarodha: system design

How the shop is put together and why. The first half is the high-level
design (the parts and how they talk). The second half is the low-level design
(tables, functions, routes and the exact order of events at checkout). The
last section lists what is deliberately left open.

The source of truth is the code. Where this document and the code disagree,
the code is right and this document needs fixing. The files to check are named
in each section.

---

## 1. High-level design

### 1.1 What the system does

A florist in Bengaluru sells bouquets for same-day delivery. A customer
browses, adds to a cart, pays through Razorpay and gets a confirmation. Stock
is small and real (six of one bouquet, three of another), so two rules shape
everything else:

1. **Never sell a bouquet that is not on the bench.** Stock is reserved before
   payment starts and given back if payment does not happen.
2. **Never take a price from the browser.** Totals are worked out in the
   database from its own prices.

The owner manages products, orders and event enquiries in an admin area.

### 1.2 The parts

```mermaid
flowchart LR
  subgraph Browser
    UI[Storefront pages<br/>cart in localStorage]
    ADM[Admin pages]
  end

  subgraph Vercel["Next.js on Vercel"]
    SSR[Server-rendered pages]
    API[Route handlers<br/>/api/*]
  end

  subgraph Supabase
    PG[(Postgres<br/>tables + functions + RLS)]
    AUTH[Auth]
    RT[Realtime]
  end

  RZP[Razorpay]

  UI -->|page requests| SSR
  UI -->|checkout, verify, cancel| API
  UI -->|sign in| AUTH
  UI <-->|live stock| RT
  ADM -->|read/write under RLS| PG
  SSR -->|anon key: catalogue| PG
  SSR -->|service key: one order, my orders| PG
  API -->|service key: money and stock functions| PG
  API -->|create order| RZP
  UI -->|pay in Razorpay's window| RZP
  RZP -->|webhook: payment captured| API
  PG --> RT
```

| Part | Job | Trust |
|---|---|---|
| Browser | Shows the shop, holds the cart, opens the payment window | Not trusted. Anything it sends is checked again. |
| Next.js server | Renders pages, runs the seven route handlers | Trusted. Holds the service-role key and the Razorpay secrets. |
| Postgres | Stores everything and runs the money and stock rules as functions | The final authority. |
| Supabase Auth | Sign-in for customers and admins | Proves *which account*, not *whose phone*. See 3.2. |
| Supabase Realtime | Pushes product changes to open pages | Read-only, filtered by row-level security. |
| Razorpay | Takes the money | Trusted only through signatures. |

### 1.3 The three keys

| Key | Where it lives | What it can do |
|---|---|---|
| Supabase anon key | Browser and server | Read active products and categories. Insert a decoration enquiry. Nothing on orders. |
| Supabase service-role key | Server only (`src/lib/supabase-admin.ts`, marked `server-only`) | Everything, bypassing row-level security. Only used to call the functions in 2.3 and to read orders for their owner. |
| Razorpay key secret and webhook secret | Server only | Create payment orders, verify payment signatures. |

### 1.4 Design decisions

| Decision | Why | Cost |
|---|---|---|
| Money and stock rules live in Postgres functions, not in route handlers | One transaction, one lock, one place to audit. A bug in a route cannot oversell. | Logic is in SQL, which is harder to unit test from JavaScript. |
| Stock is reserved when checkout starts, not when payment lands | A customer who is paying must not lose the bouquet to someone faster. | Unpaid checkouts hold stock for a while. See 3.3. |
| The cart lives in the browser (`localStorage`) | No account needed to shop, nothing to store server-side. | Cart prices can go stale. They are display-only; the server reprices. |
| Guest checkout is allowed | Fewer steps to a first order. | A guest's order is reachable only by its link. See 3.2. |
| Orders belong to an account id, not a phone number | A phone number can be claimed by anyone who registers it. | Guest orders do not appear in an account's history. |
| Admin is a row in `admin_emails` | One check (`is_admin()`), used by the page guard and by row-level security, so they cannot disagree. | Adding an admin needs a line of SQL. |

---

## 2. Low-level design

### 2.1 Data model

File: `supabase/schema.sql` (one idempotent file; safe to re-run).

```mermaid
erDiagram
  CATEGORIES ||--o{ PRODUCTS : groups
  AUTH_USERS ||--o{ ORDERS : "placed (user_id, null for guests)"
  PRODUCTS }o..o{ ORDERS : "copied into items (no FK)"
  ADMIN_EMAILS }o..|| AUTH_USERS : "allow-list by email"

  CATEGORIES {
    uuid id PK
    text name
    text slug UK
  }
  PRODUCTS {
    uuid id PK
    uuid category_id FK
    text name
    int price "paise, >= 0"
    int compare_price "paise"
    int stock ">= 0"
    bool is_active
    bool is_bestseller
    bool is_featured
  }
  ORDERS {
    uuid id PK "also the access token for guests"
    text order_number UK
    uuid user_id FK "nullable"
    text phone
    text phone_digits "generated, last 10 digits"
    jsonb items "snapshot of lines and prices"
    int subtotal "paise"
    int delivery_fee "paise"
    int total "paise"
    text status
    text payment_status
    text razorpay_order_id
    text razorpay_payment_id UK
    timestamptz expires_at "end of the stock hold"
    bool stock_released
    text admin_note
  }
  DECORATION_QUERIES {
    uuid id PK
    text name
    text phone
    text event_type
    text status "new, contacted, closed"
  }
  ADMIN_EMAILS {
    text email PK
  }
```

Notes on the model:

- **All money is in paise** (integers). ₹1,299 is stored as `129900`.
- **`orders.items` is a snapshot**: name, price, quantity and photo are copied
  at the moment of ordering. Later price changes or product deletions do not
  rewrite history. There is no foreign key from order lines to products.
- **`orders.user_id`** is set by the server from the session. It is the only
  thing "my orders" is matched on.
- **`razorpay_payment_id` is unique**: one payment can pay one order.

### 2.2 Who can touch what (row-level security)

| Table | Public (anon or signed-in customer) | Admin | Server (service role) |
|---|---|---|---|
| categories | read | all | all |
| products | read where `is_active` | all | all |
| orders | **nothing** | read, update | all |
| decoration_queries | insert with `status = 'new'` only | read, update | all |
| admin_emails | nothing | nothing | all |

Orders have no public policy at all. A customer never reads the orders table
directly; the server reads it for them after checking who they are.

### 2.3 Database functions

All are `security definer` with a pinned `search_path`, and all except
`is_admin()` can be called **only by the service role**.

| Function | What it does | Safety property |
|---|---|---|
| `place_order(...)` | Validates input, expires stale holds, reprices the cart, locks products in id order, decrements stock, inserts the order with a 15-minute hold | Atomic. Two buyers cannot both get the last item. |
| `attach_razorpay_order(order, rzp_order)` | Binds a Razorpay order to ours and extends the hold to 20 minutes | Only works on an unpaid pending order. |
| `mark_order_paid(order, rzp_order, rzp_payment)` | Marks paid. If the hold had expired, re-reserves stock or flags the order for the owner | Idempotent under a row lock. Rejects a payment made for a different Razorpay order. |
| `cancel_unpaid_order(order)` | Sets an unpaid pending order to cancelled | Cannot cancel a paid order. |
| `expire_stale_orders()` | Cancels up to 200 unpaid orders whose hold has ended | `skip locked`, so concurrent callers do not block. |
| `release_order_stock(order)` | Puts an order's quantities back | Exactly once, guarded by `stock_released`. Run by a trigger on any move to `cancelled`. |
| `phone_account_exists(digits)` | Is there an account for this number | Read-only. |
| `is_admin()` | Is the caller's email in `admin_emails` | The single admin check. |

### 2.4 Order states

```mermaid
stateDiagram-v2
  [*] --> pending: place_order (stock reserved, unpaid)
  pending --> processing: mark_order_paid (paid)
  pending --> cancelled: window closed / hold expired / setup failed
  cancelled --> processing: paid after expiry (stock re-reserved, or flagged)
  processing --> shipped: admin
  shipped --> delivered: admin
  processing --> cancelled: admin
  cancelled --> [*]
  delivered --> [*]
```

`status` is the fulfilment state above. `payment_status` runs separately:
`unpaid → paid`, with `failed` and `refunded` available to the admin. Any move
into `cancelled` while unpaid returns the stock, once.

### 2.5 Route handlers

Files: `src/app/api/*/route.ts`. Input is validated by hand in each route and
again inside the database function.

| Route | Caller is identified by | Does | Rate limit |
|---|---|---|---|
| `POST /api/checkout` | Nobody required. Session cookie is read if present. | `place_order` → link to account → create Razorpay order → `attach_razorpay_order`. Cancels the order if payment setup fails. | 10 / min / IP |
| `POST /api/verify-payment` | Razorpay signature (HMAC of order id and payment id) | `mark_order_paid` | 30 / min / IP |
| `POST /api/razorpay-webhook` | Razorpay webhook signature (HMAC of raw body) | Checks the paid amount equals the order total, then `mark_order_paid` | none |
| `POST /api/cancel-order` | Knowing the order id | `cancel_unpaid_order` | 20 / min / IP |
| `POST /api/check-phone` | Nobody | `phone_account_exists` | 15 / min / IP |
| `GET /api/cron/expire-orders` | `Authorization: Bearer CRON_SECRET` | `expire_stale_orders` | n/a |
| `GET /api/health` | Public while setup is incomplete; admin session for the full report once healthy | Reports which settings are missing (names only) | none |

### 2.6 Checkout, step by step

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant S as Next.js server
  participant D as Postgres
  participant R as Razorpay

  B->>S: POST /api/checkout (product ids, quantities, address)
  S->>D: place_order(...)
  Note over D: reprice from DB, lock rows,<br/>stock - qty, order pending, hold 15 min
  D-->>S: order id, total
  S->>D: set orders.user_id (if signed in)
  S->>R: create order for DB total
  R-->>S: razorpay order id
  S->>D: attach_razorpay_order (hold 20 min)
  S-->>B: razorpay order id, amount, key id
  B->>R: customer pays in Razorpay's window
  alt paid
    R-->>B: payment id + signature
    B->>S: POST /api/verify-payment
    S->>D: mark_order_paid
    R->>S: webhook payment.captured (in parallel)
    S->>D: mark_order_paid (returns already_paid)
    S-->>B: ok → /order-success?id=…
  else window closed
    B->>S: POST /api/cancel-order
    S->>D: cancel_unpaid_order → trigger returns stock
  else abandoned
    Note over D: hold ends → expire_stale_orders<br/>cancels and returns stock
  end
```

What makes this safe:

- **Step 2** is the only place prices and stock are decided. The browser sends
  ids and quantities, never amounts.
- **Steps 10 and 12** can arrive in either order or together.
  `mark_order_paid` locks the order row; the second caller gets
  `already_paid`.
- **A payment for another order cannot be replayed here**: `mark_order_paid`
  requires the Razorpay order id it was given at step 8.
- **If step 6 or 8 fails**, the route cancels the order straight away so the
  stock is not stuck.
- **If the customer pays after the hold ended**, the stock is taken again if
  it is still there; otherwise the order is marked paid and flagged in
  `admin_note` for a manual decision.

### 2.7 When expired holds are released

Stock held by an unpaid checkout comes back when any of these runs
`expire_stale_orders()`:

1. Someone else starts a checkout (inside `place_order`).
2. Anyone loads the catalogue: `getProducts()` in `src/lib/data.ts` triggers
   it after the page is sent, at most once a minute per server instance.
3. The daily cron at 03:00 (`vercel.json`).

Freed stock reaches open pages through Realtime.

### 2.8 Sign-in and identity

| Who | How they sign in | How the server knows what they may see |
|---|---|---|
| Customer | Phone number + password. The phone becomes a synthetic address `<10 digits>@phone.sarodha.in`. | By **account id**. "My orders" = `orders.user_id = auth.uid()`, read by the server (`src/lib/orders-server.ts`). |
| Guest | Does not sign in | By the order id in the confirmation link (an unguessable UUID). |
| Admin | Email + password | `is_admin()`: email is in `admin_emails`. Checked in the admin layout and again by row-level security on every query. |

`src/proxy.ts` only redirects visitors with no session cookie away from
`/admin`. It is a convenience, not the guard.

### 2.9 Front-end structure

| Area | Files | Notes |
|---|---|---|
| Layout shell | `src/app/(store)/layout.tsx` | Header, footer, smooth scroll, scroll progress, flower cursor, tap bloom |
| Home story | `src/components/story/*` | Server-rendered SVG world; one GSAP timeline scrubbed by scroll; pinned with CSS `position: sticky` |
| Shop | `src/components/shop/*`, `product-card.tsx`, `product-feature.tsx` | Filters and sort are client state; products arrive server-rendered, then live over Realtime |
| Cart | `src/components/cart-provider.tsx` | React state mirrored to `localStorage` |
| Cursor | `flower-cursor.tsx`, `tap-bloom.tsx`, `src/lib/flower-kind.ts` | Reads `data-flower` on elements; the story feeds it scroll progress through `src/lib/story-bloom.ts` |
| Dev preview | `src/lib/preview-catalogue.ts` | Sample products, development only, when the database is unreachable |

---

## 3. Known gaps and accepted risks

Read this before taking real money.

### 3.1 Checks that exist

| Check | Command | Covers |
|---|---|---|
| Lint | `npm run lint` | Code style and React rules |
| Types | `npm run typecheck` | TypeScript |
| Unit tests | `npm test` | Pure logic in `src/lib` (needs Node 22.18 or newer) |
| Browser tests | `npm run test:e2e` (dev) or `npm run test:e2e:prod` | Every page, navigation, the story, shop filters, cart, phone behaviour, and that nothing is rebuilt after load |
| Freeze measurements | `npm run test:perf` | Frame gaps and long tasks on a four-times-slower processor |
| Database rules | `supabase/tests/behaviour.sql` | Money, stock and permission rules. **Run by hand** against a scratch database; nothing runs it automatically. |
| CI | `.github/workflows/ci.yml` | Lint, types, unit tests, build. Starts working once the project is on GitHub. |

The browser tests stop at the cart. Nothing tests the checkout and payment end to end, because that needs a database and Razorpay test keys.

### 3.2 Identity

- **A phone number is not proven.** There is no OTP. Anyone can register an
  account under a number they do not own. Since orders are matched on account
  id, that account sees nothing of the real owner's orders, but it does occupy
  the number. Real fix: phone OTP through Supabase Auth with an SMS provider.
- **A guest order is protected only by its link.** Anyone holding the order id
  can view the confirmation and, while it is unpaid, cancel it
  (`/api/cancel-order`). The id is a random UUID and is never listed anywhere.
- **`/api/check-phone` reveals whether a number has an account.** It is
  needed for the sign-in screen and is rate-limited per IP only.

### 3.3 Stock holds

- An unpaid checkout holds stock for 15 minutes (20 once the payment window
  opens). One phone number can hold three orders at a time. Someone cycling
  through made-up numbers could still hold stock for those minutes.
- The per-IP rate limiter (`src/lib/rate-limit.ts`) is in memory, per server
  instance. On serverless it slows abuse down; it does not stop it. A shared
  store (Redis or a database table) would.

### 3.4 Payments

- `/api/verify-payment` accepts a valid signature as paid without asking
  Razorpay whether the payment was captured. This relies on auto-capture being
  on in the Razorpay account. The webhook path does check the amount.
- `payment.failed` webhooks are ignored; a failed attempt simply leaves the
  order to expire.
- Webhook deliveries are not de-duplicated by event id. Repeats are harmless
  because `mark_order_paid` is idempotent.

### 3.5 Operations

- Catalogue reads time out after four seconds and the database is then treated as down for fifteen
  (`guardedRead` in `src/lib/data.ts`). In that window the shop renders empty instead of hanging.
  Nothing alerts anyone that this is happening.

- Logging is `console.error` only. There is no error tracking or alerting.
- There is no Content-Security-Policy header. Adding one needs testing with
  Razorpay's checkout script.
- The delivery fee rule exists twice: `src/lib/format.ts` (display) and
  `place_order` in `schema.sql` (the real charge). A unit test pins the
  JavaScript constants to the SQL values, but nothing reads the SQL itself.
- An admin can hard-delete a product. Old orders keep their snapshot, but if
  such an order is later cancelled, that line's stock has nowhere to return to.
- The Vercel cron runs once a day. A more frequent schedule needs a paid plan
  or an external scheduler.
