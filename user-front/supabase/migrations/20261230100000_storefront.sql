create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  onboarding_complete boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists onboarding_complete boolean not null default true;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, full_name, onboarding_complete)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      ''
    ),
    false
  )
  on conflict (id) do update
    set full_name = case
      when public.profiles.full_name = '' then excluded.full_name
      else public.profiles.full_name
    end,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of raw_user_meta_data on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  category text not null,
  price_cents integer not null check (price_cents >= 0),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents >= price_cents),
  currency text not null default 'USD' check (char_length(currency) = 3),
  image_url text,
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recipient text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text not null default '',
  city text not null,
  region text not null,
  postal_code text not null,
  country_code text not null check (char_length(country_code) = 2),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  subtotal_cents integer not null check (subtotal_cents >= 0),
  shipping_cents integer not null check (shipping_cents >= 0),
  tax_cents integer not null check (tax_cents >= 0),
  amount_cents integer not null check (amount_cents = subtotal_cents + shipping_cents + tax_cents),
  currency text not null check (char_length(currency) = 3),
  shipping_address jsonb not null,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity between 1 and 99),
  created_at timestamptz not null default now()
);

create index if not exists cart_items_user_id_idx on public.cart_items (user_id);
create index if not exists addresses_user_id_idx on public.addresses (user_id, created_at desc);
create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create unique index if not exists orders_one_pending_per_user_idx
  on public.orders (user_id) where status = 'pending';

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Profiles are visible to their owner" on public.profiles;
create policy "Profiles are visible to their owner"
  on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Profiles are editable by their owner" on public.profiles;
create policy "Profiles are editable by their owner"
  on public.profiles for update to authenticated using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Active products are publicly readable" on public.products;
create policy "Active products are publicly readable"
  on public.products for select to anon, authenticated using (active = true);

drop policy if exists "Cart items are visible to their owner" on public.cart_items;
create policy "Cart items are visible to their owner"
  on public.cart_items for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Addresses are visible to their owner" on public.addresses;
create policy "Addresses are visible to their owner"
  on public.addresses for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Addresses are editable by their owner" on public.addresses;

drop policy if exists "Orders are visible to their owner" on public.orders;
create policy "Orders are visible to their owner"
  on public.orders for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Order items are visible to their owner" on public.order_items;
create policy "Order items are visible to their owner"
  on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders
    where orders.id = order_items.order_id and orders.user_id = auth.uid()
  ));

grant select on public.products to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.cart_items, public.addresses to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant all on public.profiles, public.products, public.cart_items, public.addresses,
  public.orders, public.order_items to service_role;

create or replace function public.add_cart_item(
  p_user_id uuid,
  p_product_id uuid,
  p_quantity integer
)
returns public.cart_items
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_stock integer;
  v_current integer;
  v_cart public.cart_items;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  if p_quantity < 1 or p_quantity > 99 then
    raise exception 'INVALID_QUANTITY';
  end if;
  if exists (
    select 1 from public.orders
    where user_id = p_user_id and status = 'pending' and expires_at > now()
  ) then
    raise exception 'CHECKOUT_ALREADY_PENDING';
  end if;

  select stock into v_stock
  from public.products
  where id = p_product_id and active = true
  for update;
  if not found then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;

  select coalesce((
    select quantity
    from public.cart_items
    where user_id = p_user_id and product_id = p_product_id
  ), 0) into v_current;
  if v_current + p_quantity > least(v_stock, 99) then
    raise exception 'INSUFFICIENT_STOCK';
  end if;

  insert into public.cart_items (user_id, product_id, quantity, updated_at)
  values (p_user_id, p_product_id, v_current + p_quantity, now())
  on conflict (user_id, product_id) do update
    set quantity = excluded.quantity, updated_at = now()
  returning * into v_cart;
  return v_cart;
end;
$$;

create or replace function public.set_cart_item(
  p_user_id uuid,
  p_product_id uuid,
  p_quantity integer
)
returns public.cart_items
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_stock integer;
  v_cart public.cart_items;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  if p_quantity < 1 or p_quantity > 99 then
    raise exception 'INVALID_QUANTITY';
  end if;
  if exists (
    select 1 from public.orders
    where user_id = p_user_id and status = 'pending' and expires_at > now()
  ) then
    raise exception 'CHECKOUT_ALREADY_PENDING';
  end if;

  select stock into v_stock
  from public.products
  where id = p_product_id and active = true
  for update;
  if not found then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;
  if p_quantity > v_stock then
    raise exception 'INSUFFICIENT_STOCK';
  end if;

  insert into public.cart_items (user_id, product_id, quantity, updated_at)
  values (p_user_id, p_product_id, p_quantity, now())
  on conflict (user_id, product_id) do update
    set quantity = excluded.quantity, updated_at = now()
  returning * into v_cart;
  return v_cart;
end;
$$;

create or replace function public.remove_cart_item(
  p_user_id uuid,
  p_product_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  if exists (
    select 1 from public.orders
    where user_id = p_user_id and status = 'pending' and expires_at > now()
  ) then
    raise exception 'CHECKOUT_ALREADY_PENDING';
  end if;
  delete from public.cart_items
  where user_id = p_user_id and product_id = p_product_id;
  return found;
end;
$$;

create or replace function public.reserve_cart_order(
  p_user_id uuid,
  p_shipping_cents integer,
  p_tax_cents integer,
  p_currency text,
  p_shipping_address jsonb
)
returns table (
  id uuid,
  order_number text,
  subtotal_cents integer,
  shipping_cents integer,
  tax_cents integer,
  amount_cents integer,
  currency text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text;
  v_subtotal bigint := 0;
  v_item record;
  v_item_count integer := 0;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  if p_shipping_cents < 0 or p_tax_cents < 0 or char_length(p_currency) <> 3 then
    raise exception 'INVALID_CHECKOUT_TOTALS';
  end if;
  if jsonb_typeof(p_shipping_address) <> 'object'
     or not (p_shipping_address ?& array[
       'recipient', 'phone', 'address_line1', 'city', 'region',
       'postal_code', 'country_code'
     ])
     or coalesce(p_shipping_address ->> 'recipient', '') = ''
     or coalesce(p_shipping_address ->> 'phone', '') = ''
     or coalesce(p_shipping_address ->> 'address_line1', '') = ''
     or coalesce(p_shipping_address ->> 'city', '') = ''
     or coalesce(p_shipping_address ->> 'region', '') = ''
     or coalesce(p_shipping_address ->> 'postal_code', '') = ''
     or coalesce(p_shipping_address ->> 'country_code', '') = '' then
    raise exception 'INVALID_SHIPPING_ADDRESS';
  end if;
  if exists (
    select 1 from public.orders
    where user_id = p_user_id and status = 'pending' and expires_at > now()
  ) then
    raise exception 'CHECKOUT_ALREADY_PENDING';
  end if;

  if exists (
    select 1
    from public.cart_items ci
    left join public.products p on p.id = ci.product_id
    where ci.user_id = p_user_id and (p.id is null or p.active = false)
  ) then
    raise exception 'CART_HAS_UNAVAILABLE_PRODUCTS';
  end if;

  for v_item in
    select p.id as product_id, p.name, p.price_cents, p.stock, ci.quantity
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.user_id = p_user_id and p.active = true
    order by p.id
    for update of p, ci
  loop
    if v_item.stock < v_item.quantity then
      raise exception 'INSUFFICIENT_STOCK:%', v_item.name;
    end if;
    v_subtotal := v_subtotal + (v_item.price_cents::bigint * v_item.quantity);
    v_item_count := v_item_count + 1;
  end loop;

  if v_item_count = 0 then
    raise exception 'CART_IS_EMPTY';
  end if;
  if v_subtotal + p_shipping_cents + p_tax_cents > 2147483647 then
    raise exception 'CHECKOUT_TOTAL_TOO_LARGE';
  end if;

  v_order_number := 'BZR-' || upper(substr(replace(v_order_id::text, '-', ''), 1, 8));
  insert into public.orders (
    id, order_number, user_id, subtotal_cents, shipping_cents, tax_cents,
    amount_cents, currency, shipping_address, expires_at
  ) values (
    v_order_id, v_order_number, p_user_id, v_subtotal::integer,
    p_shipping_cents, p_tax_cents,
    (v_subtotal + p_shipping_cents + p_tax_cents)::integer,
    upper(p_currency), p_shipping_address, now() + interval '15 minutes'
  );

  for v_item in
    select p.id as product_id, p.name, p.price_cents, ci.quantity
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    where ci.user_id = p_user_id and p.active = true
    order by p.id
    for update of p, ci
  loop
    insert into public.order_items (order_id, product_id, product_name, unit_price_cents, quantity)
    values (v_order_id, v_item.product_id, v_item.name, v_item.price_cents, v_item.quantity);
    update public.products
    set stock = stock - v_item.quantity, updated_at = now()
    where products.id = v_item.product_id;
  end loop;

  return query
    select o.id, o.order_number, o.subtotal_cents, o.shipping_cents,
           o.tax_cents, o.amount_cents, o.currency, o.expires_at
    from public.orders o where o.id = v_order_id;
end;
$$;

create or replace function public.release_reserved_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item record;
begin
  update public.orders
  set status = 'failed'
  where orders.id = p_order_id and orders.status = 'pending';
  if not found then
    return false;
  end if;
  for v_item in
    select product_id, quantity
    from public.order_items
    where order_id = p_order_id and product_id is not null
  loop
    update public.products
    set stock = stock + v_item.quantity, updated_at = now()
    where products.id = v_item.product_id;
  end loop;

  return true;
end;
$$;

create or replace function public.release_expired_orders()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order record;
  v_released integer := 0;
begin
  for v_order in
    select id from public.orders
    where status = 'pending' and expires_at <= now()
    for update skip locked
  loop
    if public.release_reserved_order(v_order.id) then
      v_released := v_released + 1;
    end if;
  end loop;
  return v_released;
end;
$$;

create or replace function public.mark_order_paid(p_order_id uuid, p_payment_id text)
returns public.orders
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders;
  v_user_id uuid;
begin
  select user_id into v_user_id from public.orders where id = p_order_id;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.status = 'paid' and v_order.razorpay_payment_id = p_payment_id then
    return v_order;
  end if;
  if v_order.status <> 'pending' or v_order.expires_at <= now() then
    raise exception 'ORDER_NOT_PAYABLE';
  end if;

  update public.orders
  set status = 'paid', razorpay_payment_id = p_payment_id, paid_at = now()
  where id = p_order_id
  returning * into v_order;
  delete from public.cart_items ci
  using public.order_items oi
  where oi.order_id = p_order_id
    and ci.user_id = v_order.user_id
    and ci.product_id = oi.product_id;
  return v_order;
end;
$$;

create or replace function public.mark_order_failed(p_order_id uuid)
returns boolean
language sql
security definer
set search_path = public, pg_temp
as $$
  select public.release_reserved_order(p_order_id);
$$;

revoke all on function public.add_cart_item(uuid, uuid, integer) from public, anon, authenticated;
revoke all on function public.set_cart_item(uuid, uuid, integer) from public, anon, authenticated;
revoke all on function public.remove_cart_item(uuid, uuid) from public, anon, authenticated;
revoke all on function public.reserve_cart_order(uuid, integer, integer, text, jsonb) from public, anon, authenticated;
revoke all on function public.release_reserved_order(uuid) from public, anon, authenticated;
revoke all on function public.release_expired_orders() from public, anon, authenticated;
revoke all on function public.mark_order_paid(uuid, text) from public, anon, authenticated;
revoke all on function public.mark_order_failed(uuid) from public, anon, authenticated;
grant execute on function public.add_cart_item(uuid, uuid, integer) to service_role;
grant execute on function public.set_cart_item(uuid, uuid, integer) to service_role;
grant execute on function public.remove_cart_item(uuid, uuid) to service_role;
grant execute on function public.reserve_cart_order(uuid, integer, integer, text, jsonb) to service_role;
grant execute on function public.release_reserved_order(uuid) to service_role;
grant execute on function public.release_expired_orders() to service_role;
grant execute on function public.mark_order_paid(uuid, text) to service_role;
grant execute on function public.mark_order_failed(uuid) to service_role;

insert into public.products (
  id, slug, name, description, category, price_cents, compare_at_cents,
  currency, image_url, stock
) values
  ('70000000-0000-4000-8000-000000000001', 'sony-wh-1000xm5',
   'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
   'Industry-leading noise cancellation, clear calls, and all-day comfort.',
   'Electronics & Audio', 29800, 39999, 'USD', '/images/products/sony-wh-1000xm5.jpg', 30),
  ('70000000-0000-4000-8000-000000000002', 'breville-espresso',
   'Breville Compact Stainless Espresso Machine',
   'A compact espresso machine for rich, cafe-style coffee at home.',
   'Home & Kitchen', 44900, 54900, 'USD', '/images/products/breville-espresso.jpg', 18),
  ('70000000-0000-4000-8000-000000000003', 'ninja-air-fryer',
   'Ninja Crisp Digital 6-Quart Air Fryer, Charcoal',
   'A six-quart digital air fryer for quick, crisp everyday meals.',
   'Home & Kitchen', 8999, 12999, 'USD', '/images/products/ninja-air-fryer.jpg', 25),
  ('70000000-0000-4000-8000-000000000004', 'acer-swift-14',
   'Acer Swift 14" Aluminum Ultrabook, 16GB RAM, 512GB SSD',
   'Lightweight 14-inch laptop with 16GB memory and a 512GB SSD.',
   'Computers & Laptops', 69900, 89900, 'USD', '/images/products/acer-swift-14.jpg', 12),
  ('70000000-0000-4000-8000-000000000005', 'soundcore-liberty-4',
   'Soundcore Liberty 4 True Wireless Earbuds, Pearl White',
   'True wireless earbuds with adaptive noise cancellation and a charging case.',
   'Electronics & Audio', 11900, 14999, 'USD', '/images/products/soundcore-liberty-4.jpg', 40),
  ('70000000-0000-4000-8000-000000000006', 'garmin-venu-3',
   'Garmin Venu 3 Titanium GPS Fitness Smartwatch',
   'GPS fitness smartwatch with health insights and an AMOLED display.',
   'Wearables & Fitness', 34900, 40999, 'USD', '/images/products/garmin-venu-3.jpg', 16),
  ('70000000-0000-4000-8000-000000000007', 'bellroy-transit-backpack',
   'Bellroy Transit Commuter Laptop Backpack, 24L Navy',
   'A streamlined 24-liter commuter backpack with a padded laptop sleeve.',
   'Travel & Carry', 14500, null, 'USD', '/images/products/bellroy-transit-backpack.jpg', 22),
  ('70000000-0000-4000-8000-000000000008', 'brooks-velocity-shoes',
   'Brooks Velocity Cushion Running Shoes, Cobalt/White',
   'Cushioned daily running shoes with a breathable upper and grippy outsole.',
   'Fashion & Footwear', 11400, 12995, 'USD', '/images/products/brooks-velocity-shoes.jpg', 20)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  price_cents = excluded.price_cents,
  compare_at_cents = excluded.compare_at_cents,
  currency = excluded.currency,
  image_url = excluded.image_url,
  active = true,
  updated_at = now();
