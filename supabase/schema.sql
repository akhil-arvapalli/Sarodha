-- ============================================================
-- SARODHA — Database schema (Supabase / Postgres)  ·  v2 (hardened)
--
-- Run this ENTIRE file in: Supabase Dashboard → SQL Editor.
-- It is safe to run on a fresh project AND to re-run on an existing
-- one (every statement is idempotent), so it also upgrades v1 databases.
--
-- AFTER running it, add your admin email(s):
--   insert into public.admin_emails (email) values ('you@example.com');
-- (then create that same user in Supabase → Authentication → Users)
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- TABLES
-- ------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort int not null default 0
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price int not null check (price >= 0),
  compare_price int check (compare_price is null or compare_price >= 0),
  stock int not null default 0 check (stock >= 0),
  image_url text not null default '',
  is_active boolean not null default true,
  is_bestseller boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  pincode text not null,
  notes text,
  items jsonb not null,
  subtotal int not null check (subtotal >= 0),
  delivery_fee int not null default 0 check (delivery_fee >= 0),
  total int not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending','paid','processing','shipped','delivered','cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','paid','failed','refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- v2 columns (added safely on existing databases)
alter table public.orders add column if not exists expires_at timestamptz;
alter table public.orders add column if not exists stock_released boolean not null default false;
alter table public.orders add column if not exists admin_note text;
alter table public.orders add column if not exists phone_digits text
  generated always as (right(regexp_replace(phone, '\D', '', 'g'), 10)) stored;

-- v3: the account that placed the order. Set by the server from the verified
-- session (never from the request body) and used for "my orders". Order
-- history is NOT matched on phone: a phone number can be claimed by anyone
-- who registers it, an account id cannot. Null for guest checkouts.
alter table public.orders add column if not exists user_id uuid
  references auth.users(id) on delete set null;

create table if not exists public.decoration_queries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  event_type text not null,
  event_date date,
  budget text,
  details text,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

-- Spam / abuse guards on the one table the public can write to directly
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'decoration_queries_sane') then
    alter table public.decoration_queries add constraint decoration_queries_sane check (
      char_length(name) between 2 and 80
      and phone ~ '^[0-9]{10,13}$'
      and (email is null or char_length(email) <= 120)
      and char_length(event_type) <= 40
      and (budget is null or char_length(budget) <= 60)
      and (details is null or char_length(details) <= 2000)
    ) not valid;
  end if;
end $$;

-- Admin allow-list: the single source of truth for "who is an admin".
create table if not exists public.admin_emails (
  email text primary key check (email = lower(email))
);

-- ------------------------------------------------------------
-- INDICES
-- ------------------------------------------------------------
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active) where is_active = true;
create index if not exists idx_orders_created on public.orders(created_at desc);
create index if not exists idx_orders_phone_digits on public.orders(phone_digits);
create index if not exists idx_orders_rzp on public.orders(razorpay_order_id) where razorpay_order_id is not null;
create index if not exists idx_orders_expiry on public.orders(expires_at)
  where status = 'pending' and payment_status = 'unpaid';
create index if not exists idx_orders_user on public.orders(user_id, created_at desc)
  where user_id is not null;
-- One Razorpay payment can pay for one order only. mark_order_paid() already
-- guarantees this under a row lock; the index makes it a rule of the data.
create unique index if not exists uq_orders_rzp_payment on public.orders(razorpay_payment_id)
  where razorpay_payment_id is not null;

-- ------------------------------------------------------------
-- REALTIME (instant stock/price updates on the storefront)
-- ------------------------------------------------------------
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['products','orders','decoration_queries'] loop
      if not exists (
        select 1 from pg_publication_tables
         where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;

-- ------------------------------------------------------------
-- updated_at trigger
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = public, pg_temp
as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();
drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- ADMIN CHECK
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1
      from auth.users u
      join public.admin_emails a on a.email = lower(u.email)
     where u.id = auth.uid()
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.decoration_queries enable row level security;
alter table public.admin_emails enable row level security;   -- no policies: service role only

-- remove every policy this file (or v1) ever created, then recreate cleanly
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname from pg_policies
     where schemaname = 'public'
       and tablename in ('categories','products','orders','decoration_queries')
  loop
    execute format('drop policy if exists %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- Public catalogue (only active products are visible to the public)
create policy "catalog_read_categories" on public.categories
  for select using (true);
create policy "catalog_read_products" on public.products
  for select using (is_active = true or public.is_admin());

-- Public may ONLY submit decoration enquiries (as 'new'); nothing else is writable
create policy "enquiry_insert" on public.decoration_queries
  for insert to anon, authenticated with check (status = 'new');

-- NOTE: there is deliberately NO public insert/select policy on orders.
-- Orders are created only by place_order() through the server (service role).

-- Admin (email in admin_emails) manages everything
create policy "admin_all_categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_all_products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_read_orders" on public.orders
  for select to authenticated using (public.is_admin());
create policy "admin_update_orders" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin_read_queries" on public.decoration_queries
  for select to authenticated using (public.is_admin());
create policy "admin_update_queries" on public.decoration_queries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------
-- STOCK RELEASE (cancelled / expired orders give stock back, exactly once)
-- ------------------------------------------------------------
create or replace function public.release_order_stock(p_order_id uuid)
returns void
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_line jsonb;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.stock_released then
    return;
  end if;

  -- products are always touched in id order (as in place_order), so two
  -- transactions can never wait on each other's rows
  for v_line in
    select e.value from jsonb_array_elements(v_order.items) e
     order by (e.value->>'product_id')::uuid
  loop
    update public.products
       set stock = stock + coalesce((v_line->>'qty')::int, 0)
     where id = (v_line->>'product_id')::uuid;
  end loop;

  update public.orders set stock_released = true where id = p_order_id;
end $$;

-- Any route into 'cancelled' (admin button, expiry, failed payment) releases stock once.
create or replace function public.on_order_cancelled()
returns trigger language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if new.status = 'cancelled' and old.status is distinct from 'cancelled'
     and new.payment_status <> 'paid' and not new.stock_released then
    perform public.release_order_stock(new.id);
  end if;
  return null;
end $$;

drop trigger if exists trg_order_cancelled on public.orders;
create trigger trg_order_cancelled after update of status on public.orders
  for each row execute function public.on_order_cancelled();

-- ------------------------------------------------------------
-- EXPIRE STALE UNPAID ORDERS (frees reserved stock)
-- ------------------------------------------------------------
create or replace function public.expire_stale_orders()
returns int
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_count int;
begin
  with stale as (
    select id from public.orders
     where status = 'pending' and payment_status = 'unpaid'
       and expires_at is not null and expires_at < now()
     order by expires_at
     limit 200
     for update skip locked
  ), upd as (
    update public.orders o set status = 'cancelled'
      from stale where o.id = stale.id
    returning o.id
  )
  select count(*) into v_count from upd;
  return v_count;
end $$;

-- ------------------------------------------------------------
-- PLACE ORDER (atomic: validate → lock stock → deduct → insert)
-- Called ONLY by the Next.js server with the service-role key.
-- ------------------------------------------------------------
-- drop the v1 signature-compatible function so grants reset cleanly
drop function if exists public.place_order(text, text, text, text, text, text, text, jsonb);

create or replace function public.place_order(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_city text,
  p_pincode text,
  p_notes text,
  p_items jsonb              -- [{ "product_id": uuid, "qty": int }]
)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_digits text := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  v_order_id uuid;
  v_order_number text;
  v_subtotal int := 0;
  v_delivery int;
  v_total int;
  v_row record;
  v_price int;
  v_stock int;
  v_name text;
  v_img text;
  v_lines jsonb := '[]'::jsonb;
  v_pending int;
begin
  -- ---- input validation (server also validates; DB is the last line of defence)
  if char_length(trim(coalesce(p_customer_name, ''))) not between 2 and 80 then raise exception 'INVALID_NAME'; end if;
  if v_digits !~ '^[0-9]{10}$' then raise exception 'INVALID_PHONE'; end if;
  if p_email is not null and p_email <> '' and (char_length(p_email) > 120 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'INVALID_EMAIL'; end if;
  if char_length(trim(coalesce(p_address, ''))) not between 5 and 300 then raise exception 'INVALID_ADDRESS'; end if;
  if char_length(trim(coalesce(p_city, ''))) not between 2 and 60 then raise exception 'INVALID_CITY'; end if;
  if coalesce(p_pincode, '') !~ '^[0-9]{6}$' then raise exception 'INVALID_PINCODE'; end if;
  if p_notes is not null and char_length(p_notes) > 500 then raise exception 'INVALID_NOTES'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'CART_EMPTY';
  end if;

  -- free stock held by abandoned checkouts before we try to reserve
  perform public.expire_stale_orders();

  -- abuse guard: too many open (unpaid) orders from one phone
  select count(*) into v_pending from public.orders
   where phone_digits = v_digits and status = 'pending' and payment_status = 'unpaid'
     and created_at > now() - interval '30 minutes';
  if v_pending >= 3 then raise exception 'TOO_MANY_PENDING'; end if;

  -- merge duplicate lines and lock products in a fixed order (no deadlocks)
  for v_row in
    select (e->>'product_id')::uuid as pid, sum(coalesce((e->>'qty')::int, 0))::int as qty
      from jsonb_array_elements(p_items) e
     group by 1
     order by 1
  loop
    if v_row.pid is null or v_row.qty <= 0 or v_row.qty > 10 then
      raise exception 'INVALID_QTY';
    end if;

    select price, stock, name, image_url into v_price, v_stock, v_name, v_img
      from public.products
     where id = v_row.pid and is_active = true
       for update;

    if v_name is null then raise exception 'PRODUCT_NOT_FOUND'; end if;
    if v_stock < v_row.qty then raise exception 'OUT_OF_STOCK: %', v_name; end if;

    update public.products set stock = stock - v_row.qty where id = v_row.pid;

    v_lines := v_lines || jsonb_build_object(
      'product_id', v_row.pid, 'name', v_name, 'price', v_price,
      'qty', v_row.qty, 'image_url', v_img
    );
    v_subtotal := v_subtotal + (v_price * v_row.qty);
  end loop;

  -- delivery: flat ₹49 (4900 paise), free from ₹999 (99900 paise)
  v_delivery := case when v_subtotal >= 99900 then 0 else 4900 end;
  v_total := v_subtotal + v_delivery;

  -- unique, readable order number (retry on the rare collision)
  for i in 1..5 loop
    v_order_number := 'ARK' || to_char(now(), 'YYMMDD') || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
    begin
      insert into public.orders (
        order_number, customer_name, phone, email, address, city, pincode, notes,
        items, subtotal, delivery_fee, total, expires_at
      ) values (
        v_order_number, trim(p_customer_name), v_digits, nullif(trim(coalesce(p_email, '')), ''),
        trim(p_address), trim(p_city), p_pincode, nullif(trim(coalesce(p_notes, '')), ''),
        -- a short first hold: it only has to cover opening the payment window
        v_lines, v_subtotal, v_delivery, v_total, now() + interval '15 minutes'
      ) returning id into v_order_id;
      exit;
    exception when unique_violation then
      if i = 5 then raise; end if;
    end;
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id, 'order_number', v_order_number,
    'subtotal', v_subtotal, 'delivery_fee', v_delivery, 'total', v_total
  );
end $$;

-- ------------------------------------------------------------
-- ATTACH RAZORPAY ORDER (server only): binds the payment to this order
-- and extends the hold while the customer pays.
-- ------------------------------------------------------------
create or replace function public.attach_razorpay_order(
  p_order_id uuid, p_razorpay_order_id text
)
returns boolean
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare n int;
begin
  update public.orders
     set razorpay_order_id = p_razorpay_order_id,
         expires_at = now() + interval '20 minutes'
   where id = p_order_id and status = 'pending' and payment_status = 'unpaid';
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- ------------------------------------------------------------
-- CANCEL AN UNPAID ORDER (customer closed the payment window)
-- ------------------------------------------------------------
create or replace function public.cancel_unpaid_order(p_order_id uuid)
returns boolean
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare n int;
begin
  update public.orders set status = 'cancelled'
   where id = p_order_id and status = 'pending' and payment_status = 'unpaid';
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- ------------------------------------------------------------
-- MARK ORDER PAID (server only, after signature / webhook verification)
-- Idempotent, bound to the Razorpay order created for this order, and
-- safe if the payment lands after the hold expired.
-- ------------------------------------------------------------
drop function if exists public.mark_order_paid(uuid, text, text);

create or replace function public.mark_order_paid(
  p_order_id uuid,
  p_razorpay_order_id text,
  p_razorpay_payment_id text
)
returns text
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_line jsonb;
  v_ok boolean := true;
  v_note text;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;

  if v_order.payment_status = 'paid' then
    return 'already_paid';
  end if;

  if v_order.razorpay_order_id is null or v_order.razorpay_order_id <> p_razorpay_order_id then
    raise exception 'RAZORPAY_ORDER_MISMATCH';
  end if;

  -- paid after we had already cancelled it and returned the stock: try to re-reserve
  if v_order.status = 'cancelled' and v_order.stock_released then
    for v_line in
      select e.value from jsonb_array_elements(v_order.items) e
       order by (e.value->>'product_id')::uuid
    loop
      if (select stock from public.products where id = (v_line->>'product_id')::uuid for update)
         < coalesce((v_line->>'qty')::int, 0) then
        v_ok := false;
      end if;
    end loop;

    if v_ok then
      for v_line in
        select e.value from jsonb_array_elements(v_order.items) e
         order by (e.value->>'product_id')::uuid
      loop
        update public.products set stock = stock - coalesce((v_line->>'qty')::int, 0)
         where id = (v_line->>'product_id')::uuid;
      end loop;
      update public.orders set stock_released = false where id = p_order_id;
    else
      v_note := 'PAID AFTER EXPIRY - stock no longer available. Fulfil manually or refund.';
    end if;
  end if;

  update public.orders
     set payment_status = 'paid',
         status = 'processing',
         razorpay_payment_id = p_razorpay_payment_id,
         admin_note = coalesce(v_note, admin_note),
         expires_at = null
   where id = p_order_id;

  return case when v_note is null then 'paid' else 'paid_needs_attention' end;
end $$;

-- ------------------------------------------------------------
-- LOOKUP: does a customer account exist for this phone? (server only)
-- ------------------------------------------------------------
create or replace function public.phone_account_exists(p_digits text)
returns boolean
language sql stable security definer
set search_path = public, auth, pg_temp
as $$
  select exists (
    select 1 from auth.users u
     where lower(u.email) = p_digits || '@phone.sarodha.in'
        or right(regexp_replace(coalesce(u.phone, ''), '\D', '', 'g'), 10) = p_digits
  );
$$;

-- ------------------------------------------------------------
-- FUNCTION PERMISSIONS
-- Money / stock / account functions are callable ONLY by the server.
-- ------------------------------------------------------------
revoke all on function public.release_order_stock(uuid) from public, anon, authenticated;
revoke all on function public.expire_stale_orders() from public, anon, authenticated;
revoke all on function public.place_order(text,text,text,text,text,text,text,jsonb) from public, anon, authenticated;
revoke all on function public.attach_razorpay_order(uuid,text) from public, anon, authenticated;
revoke all on function public.cancel_unpaid_order(uuid) from public, anon, authenticated;
revoke all on function public.mark_order_paid(uuid,text,text) from public, anon, authenticated;
revoke all on function public.phone_account_exists(text) from public, anon, authenticated;

grant execute on function public.release_order_stock(uuid) to service_role;
grant execute on function public.expire_stale_orders() to service_role;
grant execute on function public.place_order(text,text,text,text,text,text,text,jsonb) to service_role;
grant execute on function public.attach_razorpay_order(uuid,text) to service_role;
grant execute on function public.cancel_unpaid_order(uuid) to service_role;
grant execute on function public.mark_order_paid(uuid,text,text) to service_role;
grant execute on function public.phone_account_exists(text) to service_role;

-- ------------------------------------------------------------
-- SEED DATA (only when the catalogue is empty; replace images with real photos)
-- ------------------------------------------------------------
insert into public.categories (name, slug, sort) values
  ('Bouquets', 'bouquets', 1),
  ('Roses', 'roses', 2),
  ('Occasions', 'occasions', 3)
on conflict (slug) do nothing;

do $seed$
begin
  if not exists (select 1 from public.products) then
insert into public.products (name, category_id, description, price, compare_price, stock, image_url, is_bestseller, is_featured) values
  ('Blushing Pink Roses Bouquet', (select id from public.categories where slug='bouquets'), 'A lush arrangement of 20 fresh pink roses wrapped in premium Korean paper with a satin ribbon.', 79900, 99900, 12, 'https://images.pexels.com/photos/736230/pexels-photo-736230.jpeg?auto=compress&cs=tinysrgb&w=800', true, true),
  ('Red Rose Elegance', (select id from public.categories where slug='roses'), 'Two dozen hand-picked red roses – the classic way to say I love you.', 109900, 129900, 8, 'https://images.pexels.com/photos/7196011/pexels-photo-7196011.jpeg?auto=compress&cs=tinysrgb&w=800', true, true),
  ('Pastel Dream Mix', (select id from public.categories where slug='bouquets'), 'Carnations, baby’s breath and seasonal blooms in soft pastel tones.', 64900, 79900, 15, 'https://images.pexels.com/photos/1254165/pexels-photo-1254165.jpeg?auto=compress&cs=tinysrgb&w=800', false, true),
  ('White Serenity Lilies', (select id from public.categories where slug='occasions'), 'Oriental lilies with eucalyptus greens – graceful and fragrant.', 89900, null, 6, 'https://images.pexels.com/photos/1126963/pexels-photo-1126963.jpeg?auto=compress&cs=tinysrgb&w=800', false, false),
  ('Birthday Blooms Box', (select id from public.categories where slug='occasions'), 'A designer flower box with mixed blooms – perfect for birthdays and anniversaries.', 99900, 119900, 10, 'https://images.pexels.com/photos/1429128/pexels-photo-1429128.jpeg?auto=compress&cs=tinysrgb&w=800', false, true),
  ('Sunflower Sunshine', (select id from public.categories where slug='bouquets'), 'Five bright sunflowers with foliage – guaranteed to make someone’s day.', 74900, null, 9, 'https://images.pexels.com/photos/1425717/pexels-photo-1425717.jpeg?auto=compress&cs=tinysrgb&w=800', false, false),
  ('Lavender Love Bouquet', (select id from public.categories where slug='bouquets'), 'Purple statice, roses and limonium in a dreamy lavender palette.', 69900, 89900, 14, 'https://images.pexels.com/photos/132682/pexels-photo-132682.jpeg?auto=compress&cs=tinysrgb&w=800', false, false),
  ('Grand 50 Rose Bouquet', (select id from public.categories where slug='roses'), 'Fifty premium red roses – our most extravagant statement piece.', 249900, 299900, 4, 'https://images.pexels.com/photos/1263986/pexels-photo-1263986.jpeg?auto=compress&cs=tinysrgb&w=800', true, false)
;
  end if;
end
$seed$;
