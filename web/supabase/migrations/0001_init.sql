-- The Billionaire Group — initial schema
-- Forward-only migration. Apply with: supabase db push
-- Money is integer RWF (zero-decimal currency).

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type division_t as enum ('automotive', 'logistics');
create type availability_t as enum ('in_stock', 'out_of_stock', 'on_order');
create type order_status_t as enum (
  'pending_payment', 'paid', 'processing', 'ready', 'fulfilled',
  'on_hold', 'cancelled', 'refunded', 'partially_refunded'
);
create type payment_status_t as enum (
  'initiated', 'pending', 'requires_action', 'succeeded', 'failed',
  'expired', 'refunded', 'partially_refunded', 'disputed'
);
create type fulfilment_t as enum ('delivery', 'pickup');
create type provider_t as enum (
  'manual', 'mtn_momo', 'airtel_money', 'ekash', 'card', 'paypal', 'google_pay'
);
create type refund_status_t as enum ('pending', 'succeeded', 'failed');
create type inquiry_status_t as enum ('new', 'contacted', 'quoted', 'closed');
create type transport_status_t as enum (
  'new', 'reviewing', 'quoted', 'scheduled', 'in_transit', 'delivered', 'cancelled'
);
create type role_t as enum ('admin', 'staff', 'customer');
create type discount_type_t as enum ('fixed', 'percent');

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Identity (created before the role helpers below, which query profiles).
create table profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  phone      text,
  role       role_t not null default 'customer',
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- Role check used by row-level security. SECURITY DEFINER so policies do not
-- recurse through profiles' own RLS.
create or replace function is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid()
      and role in ('admin', 'staff')
      and is_active
  );
$$;

create or replace function is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid()
      and role = 'admin'
      and is_active
  );
$$;

-- Order numbers: TBG-20261212-0001
create sequence order_number_seq;

create or replace function next_order_number()
returns text
language sql
volatile
as $$
  select 'TBG-' || to_char(now(), 'YYYYMMDD') || '-' ||
         lpad(nextval('order_number_seq')::text, 4, '0');
$$;

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------

-- Every auth user gets a profile. Role stays 'customer' until an admin changes it.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    new.phone
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------

create table categories (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  division     division_t not null default 'automotive',
  description  text,
  image_path   text,
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger categories_updated_at
  before update on categories
  for each row execute function set_updated_at();

create table brands (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  logo_path  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger brands_updated_at
  before update on brands
  for each row execute function set_updated_at();

create table products (
  id                  uuid primary key default gen_random_uuid(),
  sku                 text not null unique,
  slug                text not null unique,
  name                text not null,
  category_id         uuid not null references categories (id) on delete restrict,
  brand_id            uuid references brands (id) on delete set null,
  summary             text,
  description         text,
  specs               jsonb not null default '{}'::jsonb,
  price_rwf           integer not null check (price_rwf >= 0),
  compare_at_price_rwf integer check (compare_at_price_rwf >= 0),
  tax_inclusive       boolean not null default true,
  availability        availability_t not null default 'in_stock',
  stock_qty           integer check (stock_qty >= 0),
  is_published        boolean not null default true,
  is_featured         boolean not null default false,
  seo_title           text,
  seo_description     text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint products_compare_price_check
    check (compare_at_price_rwf is null or compare_at_price_rwf >= price_rwf)
);

create index products_category_idx on products (category_id, is_published);
create index products_featured_idx on products (is_featured) where is_published;

create trigger products_updated_at
  before update on products
  for each row execute function set_updated_at();

create table product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id) on delete cascade,
  path       text not null,
  alt        text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on product_images (product_id, sort_order);

create table delivery_zones (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  district   text,
  fee_rwf    integer not null default 0 check (fee_rwf >= 0),
  eta_text   text,
  is_active  boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger delivery_zones_updated_at
  before update on delivery_zones
  for each row execute function set_updated_at();

create table discount_codes (
  id               uuid primary key default gen_random_uuid(),
  code             text not null unique, -- store uppercase
  type             discount_type_t not null,
  value            integer not null check (value > 0),
  min_subtotal_rwf integer not null default 0 check (min_subtotal_rwf >= 0),
  starts_at        timestamptz,
  ends_at          timestamptz,
  max_uses         integer check (max_uses > 0),
  uses             integer not null default 0 check (uses >= 0),
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint discount_window_check
    check (ends_at is null or starts_at is null or ends_at > starts_at),
  constraint discount_percent_check
    check (type <> 'percent' or value <= 100)
);

create trigger discount_codes_updated_at
  before update on discount_codes
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Orders and money
-- ---------------------------------------------------------------------------

create table orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique default next_order_number(),
  customer_id       uuid references profiles (id) on delete set null,
  status            order_status_t not null default 'pending_payment',
  payment_status    payment_status_t not null default 'pending',
  contact_name      text not null,
  contact_phone     text not null,
  contact_email     text,
  fulfilment        fulfilment_t not null default 'delivery',
  delivery_zone_id  uuid references delivery_zones (id) on delete restrict,
  delivery_address  text,
  subtotal_rwf      integer not null check (subtotal_rwf >= 0),
  delivery_fee_rwf  integer not null default 0 check (delivery_fee_rwf >= 0),
  discount_rwf      integer not null default 0 check (discount_rwf >= 0),
  tax_rwf           integer not null default 0 check (tax_rwf >= 0),
  total_rwf         integer not null check (total_rwf >= 0),
  currency          text not null default 'RWF',
  discount_code_id  uuid references discount_codes (id) on delete set null,
  customer_note     text,
  internal_note     text,
  placed_at         timestamptz not null default now(),
  expires_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint orders_currency_check check (currency = 'RWF'),
  constraint orders_totals_check
    check (
      discount_rwf <= subtotal_rwf
      and total_rwf = subtotal_rwf + delivery_fee_rwf - discount_rwf
    ),
  constraint orders_fulfilment_check
    check (
      (fulfilment = 'pickup')
      or (fulfilment = 'delivery'
          and delivery_zone_id is not null
          and delivery_address is not null)
    )
);

create index orders_customer_idx on orders (customer_id, placed_at desc);
create index orders_status_idx on orders (status, placed_at desc);
create index orders_phone_idx on orders (contact_phone);

create trigger orders_updated_at
  before update on orders
  for each row execute function set_updated_at();

create table order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references orders (id) on delete cascade,
  product_id     uuid references products (id) on delete set null,
  name_snapshot  text not null,
  sku_snapshot   text,
  unit_price_rwf integer not null check (unit_price_rwf >= 0),
  quantity       integer not null check (quantity > 0),
  line_total_rwf integer not null check (line_total_rwf >= 0),
  created_at     timestamptz not null default now(),
  constraint order_items_line_total_check
    check (line_total_rwf = unit_price_rwf * quantity)
);

create index order_items_order_idx on order_items (order_id);

create table order_events (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders (id) on delete cascade,
  type       text not null,
  actor_id   uuid references profiles (id) on delete set null,
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index order_events_order_idx on order_events (order_id, created_at);

create table payments (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references orders (id) on delete restrict,
  provider           provider_t not null,
  provider_reference text,
  idempotency_key    text not null,
  amount_rwf         integer not null check (amount_rwf > 0),
  currency           text not null default 'RWF',
  status             payment_status_t not null default 'initiated',
  method_detail      text,
  failure_code       text,
  failure_reason     text,
  raw                jsonb,
  initiated_at       timestamptz not null default now(),
  completed_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint payments_currency_check check (currency = 'RWF'),
  constraint payments_idempotency_unique unique (order_id, idempotency_key)
);

create index payments_order_idx on payments (order_id, created_at desc);
create unique index payments_provider_reference_idx
  on payments (provider, provider_reference)
  where provider_reference is not null;

create trigger payments_updated_at
  before update on payments
  for each row execute function set_updated_at();

create table refunds (
  id                 uuid primary key default gen_random_uuid(),
  payment_id         uuid not null references payments (id) on delete restrict,
  order_id           uuid not null references orders (id) on delete restrict,
  amount_rwf         integer not null check (amount_rwf > 0),
  reason             text not null,
  status             refund_status_t not null default 'pending',
  provider_reference text,
  created_by         uuid references profiles (id) on delete set null,
  completed_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index refunds_payment_idx on refunds (payment_id);

create trigger refunds_updated_at
  before update on refunds
  for each row execute function set_updated_at();

-- One row per provider callback. The unique constraint is the idempotency gate.
create table webhook_events (
  id                uuid primary key default gen_random_uuid(),
  provider          provider_t not null,
  provider_event_id text not null,
  event_type        text,
  signature_valid   boolean not null default false,
  payload           jsonb not null,
  received_at       timestamptz not null default now(),
  processed_at      timestamptz,
  error             text,
  constraint webhook_events_unique unique (provider, provider_event_id)
);

create index webhook_events_unprocessed_idx
  on webhook_events (received_at)
  where processed_at is null;

-- ---------------------------------------------------------------------------
-- Operations
-- ---------------------------------------------------------------------------

create table inquiries (
  id         uuid primary key default gen_random_uuid(),
  type       text not null default 'contact', -- contact | product | transport
  product_id uuid references products (id) on delete set null,
  name       text not null,
  phone      text not null,
  email      text,
  message    text not null,
  status     inquiry_status_t not null default 'new',
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inquiries_status_idx on inquiries (status, created_at desc);

create trigger inquiries_updated_at
  before update on inquiries
  for each row execute function set_updated_at();

create table transport_requests (
  id               uuid primary key default gen_random_uuid(),
  customer_name    text not null,
  company          text,
  phone            text not null,
  email            text,
  container_type   text,
  pickup_location  text not null,
  destination      text not null,
  preferred_date   date,
  cargo_details    text,
  status           transport_status_t not null default 'new',
  quoted_amount_rwf integer check (quoted_amount_rwf >= 0),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index transport_requests_status_idx
  on transport_requests (status, created_at desc);

create trigger transport_requests_updated_at
  before update on transport_requests
  for each row execute function set_updated_at();

create table gallery_images (
  id           uuid primary key default gen_random_uuid(),
  path         text not null,
  alt          text not null,
  caption      text,
  category     text,
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger gallery_images_updated_at
  before update on gallery_images
  for each row execute function set_updated_at();

create table settings (
  key        text primary key,
  value      jsonb not null,
  is_public  boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger settings_updated_at
  before update on settings
  for each row execute function set_updated_at();

create table audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid references profiles (id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  text,
  before     jsonb,
  after      jsonb,
  created_at timestamptz not null default now()
);

create index audit_log_entity_idx on audit_log (entity, entity_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table profiles          enable row level security;
alter table categories        enable row level security;
alter table brands            enable row level security;
alter table products          enable row level security;
alter table product_images    enable row level security;
alter table delivery_zones    enable row level security;
alter table discount_codes    enable row level security;
alter table orders            enable row level security;
alter table order_items       enable row level security;
alter table order_events      enable row level security;
alter table payments          enable row level security;
alter table refunds           enable row level security;
alter table webhook_events    enable row level security;
alter table inquiries         enable row level security;
alter table transport_requests enable row level security;
alter table gallery_images    enable row level security;
alter table settings          enable row level security;
alter table audit_log         enable row level security;

-- Profiles: read own row; staff read all; users update their own name/phone.
-- The role column is protected by column-level grants below.
create policy profiles_select_own on profiles
  for select using (id = auth.uid() or is_staff());
create policy profiles_update_own on profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());
create policy profiles_staff_all on profiles
  for all using (is_staff()) with check (is_staff());

-- Users may edit their own contact details but never their role. Role changes
-- happen through the service role in the admin app (or SQL by an operator).
revoke update on profiles from anon, authenticated;
grant update (full_name, phone) on profiles to authenticated;

-- Public catalogue content.
create policy categories_public_read on categories
  for select using (is_published);
create policy categories_staff_write on categories
  for all using (is_staff()) with check (is_staff());

create policy brands_public_read on brands
  for select using (true);
create policy brands_staff_write on brands
  for all using (is_staff()) with check (is_staff());

create policy products_public_read on products
  for select using (is_published);
create policy products_staff_write on products
  for all using (is_staff()) with check (is_staff());

create policy product_images_public_read on product_images
  for select using (true);
create policy product_images_staff_write on product_images
  for all using (is_staff()) with check (is_staff());

create policy delivery_zones_public_read on delivery_zones
  for select using (is_active);
create policy delivery_zones_staff_write on delivery_zones
  for all using (is_staff()) with check (is_staff());

create policy discount_codes_staff_all on discount_codes
  for all using (is_staff()) with check (is_staff());

-- Customers see their own orders. All writes happen server-side with the
-- service role, which bypasses RLS.
create policy orders_customer_read on orders
  for select using (customer_id = auth.uid() or is_staff());
create policy orders_staff_write on orders
  for all using (is_staff()) with check (is_staff());

create policy order_items_read on order_items
  for select using (
    is_staff()
    or exists (
      select 1 from orders o
      where o.id = order_items.order_id and o.customer_id = auth.uid()
    )
  );
create policy order_items_staff_write on order_items
  for all using (is_staff()) with check (is_staff());

create policy order_events_read on order_events
  for select using (
    is_staff()
    or exists (
      select 1 from orders o
      where o.id = order_events.order_id and o.customer_id = auth.uid()
    )
  );
create policy order_events_staff_write on order_events
  for all using (is_staff()) with check (is_staff());

create policy payments_staff_read on payments
  for select using (is_staff());
create policy payments_staff_write on payments
  for all using (is_staff()) with check (is_staff());

create policy refunds_staff_read on refunds
  for select using (is_staff());
create policy refunds_staff_write on refunds
  for all using (is_staff()) with check (is_staff());

create policy webhook_events_staff_read on webhook_events
  for select using (is_staff());

create policy inquiries_staff_all on inquiries
  for all using (is_staff()) with check (is_staff());

create policy transport_requests_staff_all on transport_requests
  for all using (is_staff()) with check (is_staff());

create policy gallery_images_public_read on gallery_images
  for select using (is_published);
create policy gallery_images_staff_write on gallery_images
  for all using (is_staff()) with check (is_staff());

create policy settings_public_read on settings
  for select using (is_public);
create policy settings_staff_write on settings
  for all using (is_staff()) with check (is_staff());

create policy audit_log_staff_read on audit_log
  for select using (is_staff());

commit;
