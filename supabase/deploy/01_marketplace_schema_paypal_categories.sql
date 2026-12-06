-- NUSA-DHIPA MARKETPLACE
-- PHASE 1: CORE SCHEMA + PAYPAL.ME + 10 CATEGORIES
-- Corrected dependency order.
-- Generated from local migration sources.
-- ============================================================
-- NUSA-DHIPA SOFTWARE MARKETPLACE
-- Core database architecture
-- Migration: 20261206000000_marketplace_core.sql
--
-- IMPORTANT:
-- This file is generated locally.
-- It has NOT been applied to the Supabase database.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- 1. SHARED FUNCTIONS
-- ------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;





-- ------------------------------------------------------------
-- 2. USER PROFILES
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  avatar_url text,
  platform_role text not null default 'customer'
    check (platform_role in (
      'customer',
      'marketplace_admin',
      'super_admin'
    )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx
  on public.profiles(platform_role);

-- Protect platform privileges from account self-escalation.
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    if new.platform_role is distinct from old.platform_role then
      raise exception 'Platform role changes require authorized administration.';
    end if;

    if new.id is distinct from old.id then
      raise exception 'Profile identity cannot be changed.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_privileges_trigger
  on public.profiles;

create trigger protect_profile_privileges_trigger
before update on public.profiles
for each row execute function public.protect_profile_privileges();

-- Automatically create a profile after Supabase Auth registration.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- 3. SELLER PROFILES
-- ------------------------------------------------------------

create table if not exists public.seller_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique
    references public.profiles(id) on delete restrict,

  seller_type text not null
    check (seller_type in ('individual', 'business')),

  display_name text not null,
  slug text not null unique,
  country_code char(2) not null,

  business_name text,
  business_registration_number text,
  contact_email text not null,

  status text not null default 'pending'
    check (status in (
      'pending',
      'under_review',
      'approved',
      'rejected',
      'suspended'
    )),

  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  rejection_reason text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint business_seller_name_required
    check (
      seller_type <> 'business'
      or nullif(trim(business_name), '') is not null
    )
);
-- ------------------------------------------------------------
-- DEPENDENT AUTHORIZATION HELPERS
-- Both referenced tables now exist.
-- ------------------------------------------------------------

create or replace function public.is_marketplace_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.platform_role in ('marketplace_admin', 'super_admin')
  );
$$;

create or replace function public.owns_seller_profile(seller_uuid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.seller_profiles s
    where s.id = seller_uuid
      and s.user_id = (select auth.uid())
  );
$$;


create index if not exists seller_profiles_user_idx
  on public.seller_profiles(user_id);

create index if not exists seller_profiles_status_idx
  on public.seller_profiles(status);

create or replace function public.protect_seller_approval()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then
    if new.status is distinct from old.status
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.rejection_reason is distinct from old.rejection_reason
      or new.user_id is distinct from old.user_id then
      raise exception 'Seller verification fields require authorized administration.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_seller_approval_trigger
  on public.seller_profiles;

create trigger protect_seller_approval_trigger
before update on public.seller_profiles
for each row execute function public.protect_seller_approval();

-- ------------------------------------------------------------
-- 4. CATEGORIES
-- ------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id),
  name text not null,
  slug text not null unique,
  description text,
  icon text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_parent_idx
  on public.categories(parent_id);

-- ------------------------------------------------------------
-- 5. SOFTWARE PRODUCTS
-- ------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null
    references public.seller_profiles(id) on delete restrict,
  category_id uuid references public.categories(id),

  name text not null,
  slug text not null unique,
  tagline text,
  description text not null,

  software_type text not null default 'application'
    check (software_type in (
      'application',
      'saas',
      'plugin',
      'api',
      'desktop',
      'mobile',
      'source_code',
      'other'
    )),

  pricing_model text not null default 'one_time'
    check (pricing_model in (
      'one_time',
      'subscription',
      'free',
      'quote'
    )),

  price_amount numeric(12,2) not null default 0
    check (price_amount >= 0),

  currency char(3) not null default 'USD',

  license_type text not null default 'standard'
    check (license_type in (
      'standard',
      'extended',
      'enterprise',
      'custom'
    )),

  status text not null default 'draft'
    check (status in (
      'draft',
      'pending_review',
      'published',
      'rejected',
      'archived'
    )),

  rejection_reason text,
  cover_image_path text,
  demo_url text,
  documentation_url text,

  is_featured boolean not null default false,
  published_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_seller_idx
  on public.products(seller_id);

create index if not exists products_category_idx
  on public.products(category_id);

create index if not exists products_status_idx
  on public.products(status);

create index if not exists products_published_idx
  on public.products(published_at desc)
  where status = 'published';

-- ------------------------------------------------------------
-- 6. PRODUCT VERSIONS
-- ------------------------------------------------------------

create table if not exists public.product_versions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null
    references public.products(id) on delete cascade,

  version_number text not null,
  release_notes text,
  minimum_system_requirements text,
  is_latest boolean not null default false,

  created_at timestamptz not null default now(),

  unique(product_id, version_number)
);

create unique index if not exists product_one_latest_version_idx
  on public.product_versions(product_id)
  where is_latest = true;

-- ------------------------------------------------------------
-- 7. PRODUCT ASSETS
-- ------------------------------------------------------------

create table if not exists public.product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null
    references public.products(id) on delete cascade,
  version_id uuid references public.product_versions(id) on delete set null,

  asset_type text not null
    check (asset_type in (
      'cover',
      'screenshot',
      'video',
      'documentation',
      'download',
      'other'
    )),

  storage_path text not null,
  original_filename text,
  mime_type text,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),

  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists product_assets_product_idx
  on public.product_assets(product_id);

-- ------------------------------------------------------------
-- 8. SHOPPING CARTS
-- ------------------------------------------------------------

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique
    references public.profiles(id) on delete cascade,
  currency char(3) not null default 'USD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null
    references public.carts(id) on delete cascade,
  product_id uuid not null
    references public.products(id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique(cart_id, product_id)
);

create index if not exists cart_items_cart_idx
  on public.cart_items(cart_id);

-- ------------------------------------------------------------
-- 9. ORDERS
-- ------------------------------------------------------------

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  buyer_id uuid not null
    references public.profiles(id) on delete restrict,

  status text not null default 'pending'
    check (status in (
      'pending',
      'awaiting_payment',
      'paid',
      'processing',
      'completed',
      'cancelled',
      'refunded',
      'partially_refunded',
      'disputed'
    )),

  currency char(3) not null default 'USD',
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount_total numeric(12,2) not null default 0 check (discount_total >= 0),
  tax_total numeric(12,2) not null default 0 check (tax_total >= 0),
  grand_total numeric(12,2) not null default 0 check (grand_total >= 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_buyer_idx
  on public.orders(buyer_id, created_at desc);

create index if not exists orders_status_idx
  on public.orders(status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null
    references public.orders(id) on delete restrict,
  product_id uuid not null
    references public.products(id) on delete restrict,
  seller_id uuid not null
    references public.seller_profiles(id) on delete restrict,

  product_name_snapshot text not null,
  license_type_snapshot text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total >= 0),

  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx
  on public.order_items(order_id);

create index if not exists order_items_seller_idx
  on public.order_items(seller_id);

-- ------------------------------------------------------------
-- 10. PAYMENTS
-- ------------------------------------------------------------

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null
    references public.orders(id) on delete restrict,

  provider text not null,
  provider_reference text,
  amount numeric(12,2) not null check (amount >= 0),
  currency char(3) not null,

  status text not null default 'pending'
    check (status in (
      'pending',
      'processing',
      'succeeded',
      'failed',
      'cancelled',
      'refunded'
    )),

  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_order_idx
  on public.payments(order_id);

create unique index if not exists payments_provider_reference_idx
  on public.payments(provider, provider_reference)
  where provider_reference is not null;

-- ------------------------------------------------------------
-- 11. SOFTWARE LICENSES
-- ------------------------------------------------------------

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique
    references public.order_items(id) on delete restrict,
  buyer_id uuid not null
    references public.profiles(id) on delete restrict,
  product_id uuid not null
    references public.products(id) on delete restrict,

  license_key_hash text not null unique,
  license_type text not null,
  status text not null default 'active'
    check (status in (
      'active',
      'suspended',
      'revoked',
      'expired'
    )),

  issued_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists licenses_buyer_idx
  on public.licenses(buyer_id);

create index if not exists licenses_product_idx
  on public.licenses(product_id);

-- ------------------------------------------------------------
-- 12. REVIEWS
-- ------------------------------------------------------------

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null
    references public.products(id) on delete cascade,
  buyer_id uuid not null
    references public.profiles(id) on delete restrict,
  order_item_id uuid not null unique
    references public.order_items(id) on delete restrict,

  rating integer not null check (rating between 1 and 5),
  title text,
  body text,

  status text not null default 'published'
    check (status in ('published', 'hidden', 'removed')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_product_idx
  on public.reviews(product_id, created_at desc);

-- ------------------------------------------------------------
-- 13. COMMISSIONS
-- ------------------------------------------------------------

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique
    references public.order_items(id) on delete restrict,
  seller_id uuid not null
    references public.seller_profiles(id) on delete restrict,

  gross_amount numeric(12,2) not null check (gross_amount >= 0),
  commission_rate numeric(5,2) not null
    check (commission_rate between 0 and 100),
  commission_amount numeric(12,2) not null check (commission_amount >= 0),
  seller_amount numeric(12,2) not null check (seller_amount >= 0),

  status text not null default 'pending'
    check (status in ('pending', 'available', 'paid', 'reversed')),

  created_at timestamptz not null default now()
);

create index if not exists commissions_seller_idx
  on public.commissions(seller_id, status);

-- ------------------------------------------------------------
-- 14. SELLER PAYOUT ACCOUNTS
-- ------------------------------------------------------------

create table if not exists public.payout_accounts (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null
    references public.seller_profiles(id) on delete cascade,

  provider text not null,
  account_holder_name text not null,
  external_account_reference text,
  country_code char(2) not null,
  currency char(3) not null,

  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'disabled')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payout_accounts_seller_idx
  on public.payout_accounts(seller_id);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null
    references public.seller_profiles(id) on delete restrict,
  payout_account_id uuid
    references public.payout_accounts(id) on delete restrict,

  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null,

  status text not null default 'pending'
    check (status in (
      'pending',
      'approved',
      'processing',
      'paid',
      'failed',
      'cancelled'
    )),

  provider_reference text,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payouts_seller_idx
  on public.payouts(seller_id, created_at desc);

-- ------------------------------------------------------------
-- 15. AUDIT LOGS
-- ------------------------------------------------------------

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,

  action text not null,
  entity_type text not null,
  entity_id uuid,

  before_data jsonb,
  after_data jsonb,
  ip_address inet,
  user_agent text,

  created_at timestamptz not null default now()
);

create index if not exists audit_logs_entity_idx
  on public.audit_logs(entity_type, entity_id);

create index if not exists audit_logs_actor_idx
  on public.audit_logs(actor_id, created_at desc);

-- ------------------------------------------------------------
-- 16. PAYMENT WEBHOOK EVENTS
-- ------------------------------------------------------------

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processing_status text not null default 'pending'
    check (processing_status in (
      'pending',
      'processing',
      'processed',
      'failed'
    )),
  processed_at timestamptz,
  created_at timestamptz not null default now(),

  unique(provider, provider_event_id)
);

-- ------------------------------------------------------------
-- 17. UPDATED_AT TRIGGERS
-- ------------------------------------------------------------

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'seller_profiles',
    'categories',
    'products',
    'carts',
    'orders',
    'payments',
    'reviews',
    'payout_accounts',
    'payouts'
  ]
  loop
    execute format(
      'drop trigger if exists set_updated_at_trigger on public.%I',
      table_name
    );

    execute format(
      'create trigger set_updated_at_trigger
       before update on public.%I
       for each row execute function public.set_updated_at()',
      table_name
    );
  end loop;
end;
$$;

-- ------------------------------------------------------------
-- 18. ENABLE ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_versions enable row level security;
alter table public.product_assets enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.licenses enable row level security;
alter table public.reviews enable row level security;
alter table public.commissions enable row level security;
alter table public.payout_accounts enable row level security;
alter table public.payouts enable row level security;
alter table public.audit_logs enable row level security;
alter table public.webhook_events enable row level security;

-- ------------------------------------------------------------
-- 19. PROFILE POLICIES
-- ------------------------------------------------------------

create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or (select public.is_marketplace_admin()));

create policy "profiles_update_own_or_admin"
on public.profiles for update
to authenticated
using (id = (select auth.uid()) or (select public.is_marketplace_admin()))
with check (id = (select auth.uid()) or (select public.is_marketplace_admin()));

-- ------------------------------------------------------------
-- 20. SELLER POLICIES
-- ------------------------------------------------------------

create policy "seller_public_approved_or_owner"
on public.seller_profiles for select
to anon, authenticated
using (
  status = 'approved'
  or user_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

create policy "seller_create_own_pending"
on public.seller_profiles for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
);

create policy "seller_update_own_or_admin"
on public.seller_profiles for update
to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_marketplace_admin())
)
with check (
  user_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 21. CATEGORY POLICIES
-- ------------------------------------------------------------

create policy "categories_public_active"
on public.categories for select
to anon, authenticated
using (is_active or (select public.is_marketplace_admin()));

create policy "categories_admin_manage"
on public.categories for all
to authenticated
using ((select public.is_marketplace_admin()))
with check ((select public.is_marketplace_admin()));

-- ------------------------------------------------------------
-- 22. PRODUCT POLICIES
-- ------------------------------------------------------------

create policy "products_public_published"
on public.products for select
to anon, authenticated
using (
  status = 'published'
  or (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

create policy "products_seller_create"
on public.products for insert
to authenticated
with check (
  (select public.owns_seller_profile(seller_id))
  and exists (
    select 1 from public.seller_profiles s
    where s.id = seller_id and s.status = 'approved'
  )
  and status in ('draft', 'pending_review')
  and is_featured = false
);

create policy "products_seller_update"
on public.products for update
to authenticated
using (
  (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
)
with check (
  (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

create policy "products_admin_delete"
on public.products for delete
to authenticated
using ((select public.is_marketplace_admin()));

-- ------------------------------------------------------------
-- 23. PRODUCT VERSION AND ASSET POLICIES
-- ------------------------------------------------------------

create policy "versions_public_or_owner"
on public.product_versions for select
to anon, authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id and p.status = 'published'
  )
  or exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

create policy "versions_seller_manage"
on public.product_versions for all
to authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

create policy "assets_public_or_owner"
on public.product_assets for select
to anon, authenticated
using (
  (
    is_public = true
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published'
    )
  )
  or exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

create policy "assets_seller_manage"
on public.product_assets for all
to authenticated
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 24. CART POLICIES
-- ------------------------------------------------------------

create policy "carts_owner_manage"
on public.carts for all
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "cart_items_owner_manage"
on public.cart_items for all
to authenticated
using (
  exists (
    select 1 from public.carts c
    where c.id = cart_id and c.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.carts c
    where c.id = cart_id and c.user_id = (select auth.uid())
  )
);

-- ------------------------------------------------------------
-- 25. ORDER AND PAYMENT POLICIES
-- ------------------------------------------------------------

create policy "orders_buyer_or_admin_read"
on public.orders for select
to authenticated
using (
  buyer_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

create policy "order_items_buyer_seller_or_admin_read"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.buyer_id = (select auth.uid())
  )
  or (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

create policy "payments_buyer_or_admin_read"
on public.payments for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and o.buyer_id = (select auth.uid())
  )
  or (select public.is_marketplace_admin())
);

-- No direct client insert/update/delete policies for financial records.
-- Trusted server-side operations will use controlled RPCs.

-- ------------------------------------------------------------
-- 26. LICENSE POLICIES
-- ------------------------------------------------------------

create policy "licenses_buyer_or_admin_read"
on public.licenses for select
to authenticated
using (
  buyer_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 27. REVIEW POLICIES
-- ------------------------------------------------------------

create policy "reviews_public_read"
on public.reviews for select
to anon, authenticated
using (
  status = 'published'
  or buyer_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

create policy "reviews_verified_purchase_create"
on public.reviews for insert
to authenticated
with check (
  buyer_id = (select auth.uid())
  and exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.id = order_item_id
      and oi.product_id = product_id
      and o.buyer_id = (select auth.uid())
      and o.status = 'completed'
  )
);

create policy "reviews_owner_update"
on public.reviews for update
to authenticated
using (
  buyer_id = (select auth.uid())
  or (select public.is_marketplace_admin())
)
with check (
  buyer_id = (select auth.uid())
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 28. COMMISSION AND PAYOUT POLICIES
-- ------------------------------------------------------------

create policy "commissions_seller_or_admin_read"
on public.commissions for select
to authenticated
using (
  (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

create policy "payout_accounts_owner_or_admin_read"
on public.payout_accounts for select
to authenticated
using (
  (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

create policy "payout_accounts_owner_create"
on public.payout_accounts for insert
to authenticated
with check (
  (select public.owns_seller_profile(seller_id))
  and status = 'pending'
);

create policy "payouts_seller_or_admin_read"
on public.payouts for select
to authenticated
using (
  (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 29. GOVERNANCE POLICIES
-- ------------------------------------------------------------

create policy "audit_logs_admin_read"
on public.audit_logs for select
to authenticated
using ((select public.is_marketplace_admin()));

create policy "webhook_events_admin_read"
on public.webhook_events for select
to authenticated
using ((select public.is_marketplace_admin()));

-- Audit and webhook records are written by trusted server-side code.
-- No client insert/update/delete policies are intentionally provided.

-- ------------------------------------------------------------
-- 30. COMMENTS
-- ------------------------------------------------------------

comment on table public.profiles is
  'One identity per person. Every account can buy; approved seller profiles enable selling.';

comment on table public.seller_profiles is
  'Seller onboarding and verification. Individual and business sellers are supported.';

comment on table public.products is
  'Marketplace catalog. Products are owned by independently verified sellers.';

comment on table public.orders is
  'Buyer purchase transactions. Created through trusted server-side checkout operations.';

comment on table public.licenses is
  'Software entitlements issued after verified successful payment.';

comment on table public.audit_logs is
  'Administrative and security audit trail.';

-- ============================================================
-- END OF CORE MIGRATION
-- ============================================================

-- ============================================================
-- NUSA-DHIPA SECURITY HARDENING
-- Seller verification, product moderation, review integrity
-- ============================================================

-- 1. PROFILE PRIVILEGE PROTECTION
-- Users cannot promote themselves or change their identity.
-- Authorized marketplace administrators can manage platform roles.

create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Profile identity cannot be changed.';
  end if;

  if (select auth.uid()) is not null
     and new.platform_role is distinct from old.platform_role
     and not (select public.is_marketplace_admin()) then
    raise exception 'Platform role changes require authorized administration.';
  end if;

  return new;
end;
$$;

-- 2. SELLER VERIFICATION PROTECTION
-- Seller owners cannot approve themselves, change verification
-- status, or modify administrative review records.

create or replace function public.protect_seller_approval()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.status is distinct from old.status
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.rejection_reason is distinct from old.rejection_reason
      or new.user_id is distinct from old.user_id
      or new.seller_type is distinct from old.seller_type then

      raise exception 'Seller verification and identity fields require authorized administration.';
    end if;
  end if;

  return new;
end;
$$;

-- 3. PRODUCT MODERATION PROTECTION
-- Sellers may submit draft/rejected products for review.
-- They cannot publish, feature, approve, or transfer products.

create or replace function public.protect_product_moderation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.seller_id is distinct from old.seller_id then
      raise exception 'Product ownership cannot be transferred by sellers.';
    end if;

    if new.is_featured is distinct from old.is_featured
      or new.rejection_reason is distinct from old.rejection_reason
      or new.published_at is distinct from old.published_at then

      raise exception 'Product moderation fields require authorized administration.';
    end if;

    if new.status is distinct from old.status
       and not (
         new.status = 'pending_review'
         and old.status in ('draft', 'rejected')
       ) then

      raise exception 'Products must pass marketplace moderation before publication.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_product_moderation_trigger
  on public.products;

create trigger protect_product_moderation_trigger
before update on public.products
for each row
execute function public.protect_product_moderation();

-- 4. REVIEW INTEGRITY PROTECTION
-- Buyers can edit review content but cannot transfer reviews,
-- change the purchased product, or bypass moderation.

create or replace function public.protect_review_integrity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.buyer_id is distinct from old.buyer_id
      or new.product_id is distinct from old.product_id
      or new.order_item_id is distinct from old.order_item_id
      or new.status is distinct from old.status then

      raise exception 'Review identity and moderation fields cannot be changed by buyers.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_review_integrity_trigger
  on public.reviews;

create trigger protect_review_integrity_trigger
before update on public.reviews
for each row
execute function public.protect_review_integrity();

-- ============================================================
-- END SECURITY HARDENING
-- ============================================================

-- ============================================================
-- NUSA-DHIPA: SELLER ELIGIBILITY ENFORCEMENT
-- A product may only be published while its seller is approved.
-- Applies to administrators as well as sellers.
-- ============================================================

create or replace function public.protect_product_moderation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and not exists (
    select 1
    from public.seller_profiles s
    where s.id = new.seller_id
      and s.status = 'approved'
  ) then
    raise exception 'Only products owned by approved sellers can be published.';
  end if;

  if tg_op = 'UPDATE'
     and (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.seller_id is distinct from old.seller_id then
      raise exception 'Product ownership cannot be transferred by sellers.';
    end if;

    if new.is_featured is distinct from old.is_featured
      or new.rejection_reason is distinct from old.rejection_reason
      or new.published_at is distinct from old.published_at then
      raise exception 'Product moderation fields require authorized administration.';
    end if;

    if new.status is distinct from old.status
       and not (
         new.status = 'pending_review'
         and old.status in ('draft', 'rejected')
       ) then
      raise exception 'Products must pass marketplace moderation before publication.';
    end if;
  end if;

  return new;
end;
$$;

-- ============================================================
-- END SELLER ELIGIBILITY ENFORCEMENT
-- ============================================================

-- ============================================================
-- NUSA-DHIPA EXPLICIT FUNCTION PERMISSIONS
-- Least-privilege execution policy.
-- ============================================================

-- RLS helper functions: required by anon/authenticated policies.
revoke all on function public.is_marketplace_admin()
  from public, anon, authenticated;

grant execute on function public.is_marketplace_admin()
  to anon, authenticated;

revoke all on function public.owns_seller_profile(uuid)
  from public, anon, authenticated;

grant execute on function public.owns_seller_profile(uuid)
  to anon, authenticated;

-- Trigger-only functions: no direct client execution.
revoke all on function public.handle_new_user()
  from public, anon, authenticated;

revoke all on function public.set_updated_at()
  from public, anon, authenticated;

revoke all on function public.protect_profile_privileges()
  from public, anon, authenticated;

revoke all on function public.protect_seller_approval()
  from public, anon, authenticated;

revoke all on function public.protect_product_moderation()
  from public, anon, authenticated;

revoke all on function public.protect_review_integrity()
  from public, anon, authenticated;

-- ============================================================
-- END NUSA-DHIPA EXPLICIT FUNCTION PERMISSIONS
-- ============================================================
-- ============================================================
-- NUSA-DHIPA: ACCOUNT-LEVEL PAYPAL.ME
-- Local migration. Do not deploy without explicit approval.
-- ============================================================

-- 1. PAYPAL.ME IDENTITY ON THE ACCOUNT PROFILE

alter table public.profiles
  add column if not exists paypal_me_url text,
  add column if not exists paypal_me_status text not null default 'not_provided',
  add column if not exists paypal_me_verified_at timestamptz,
  add column if not exists paypal_me_verified_by uuid
    references public.profiles(id) on delete restrict,
  add column if not exists paypal_me_rejection_reason text;

alter table public.profiles
  drop constraint if exists profiles_paypal_me_status_check;

alter table public.profiles
  add constraint profiles_paypal_me_status_check
  check (
    paypal_me_status in (
      'not_provided',
      'pending',
      'verified',
      'rejected'
    )
  );

alter table public.profiles
  drop constraint if exists profiles_paypal_me_url_format_check;

alter table public.profiles
  add constraint profiles_paypal_me_url_format_check
  check (
    paypal_me_url is null
    or paypal_me_url ~* '^https://(www[.])?paypal[.]com/paypalme/[A-Za-z0-9._-]+/?$'
    or paypal_me_url ~* '^https://paypal[.]me/[A-Za-z0-9._-]+/?$'
  );

alter table public.profiles
  drop constraint if exists profiles_paypal_me_verified_check;

alter table public.profiles
  add constraint profiles_paypal_me_verified_check
  check (
    paypal_me_status <> 'verified'
    or (
      paypal_me_url is not null
      and paypal_me_verified_at is not null
      and paypal_me_verified_by is not null
    )
  );

create unique index if not exists profiles_paypal_me_url_unique_idx
  on public.profiles (lower(rtrim(paypal_me_url, '/')))
  where paypal_me_url is not null;

create index if not exists profiles_paypal_me_status_idx
  on public.profiles(paypal_me_status);

comment on column public.profiles.paypal_me_url is
  'Account-level PayPal.Me receiving link. Shared by buyer and seller capabilities.';

comment on column public.profiles.paypal_me_status is
  'Verification state. A URL submission alone never establishes ownership.';

-- 2. PROFILE PRIVILEGE AND PAYPAL VERIFICATION PROTECTION

create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Profile identity cannot be changed.';
  end if;

  if (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.platform_role is distinct from old.platform_role then
      raise exception 'Platform role changes require authorized administration.';
    end if;

    if new.paypal_me_status is distinct from old.paypal_me_status
       or new.paypal_me_verified_at is distinct from old.paypal_me_verified_at
       or new.paypal_me_verified_by is distinct from old.paypal_me_verified_by
       or new.paypal_me_rejection_reason is distinct from old.paypal_me_rejection_reason then
      raise exception 'PayPal.Me verification fields are controlled by marketplace administration.';
    end if;


  end if;

  -- Any URL change invalidates previous verification unless an
  -- administrator explicitly supplies a fresh verification record.
  if new.paypal_me_url is distinct from old.paypal_me_url then
    if not (
      (select public.is_marketplace_admin())
      and new.paypal_me_status = 'verified'
      and new.paypal_me_verified_at is not null
      and new.paypal_me_verified_at is distinct from old.paypal_me_verified_at
      and new.paypal_me_verified_by is not null
    ) then
      new.paypal_me_status := case
        when new.paypal_me_url is null then 'not_provided'
        else 'pending'
      end;
      new.paypal_me_verified_at := null;
      new.paypal_me_verified_by := null;
      new.paypal_me_rejection_reason := null;
    end if;
  end if;

  if new.paypal_me_status = 'verified'
     and (
       new.paypal_me_url is null
       or new.paypal_me_verified_at is null
       or new.paypal_me_verified_by is null
     ) then
    raise exception 'Verified PayPal.Me requires a URL and administrator verification record.';
  end if;

  return new;
end;
$$;

-- 3. PUBLICATION REQUIRES APPROVED SELLER AND VERIFIED PAYPAL.ME

create or replace function public.protect_product_moderation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and not exists (
    select 1
    from public.seller_profiles s
    join public.profiles pr on pr.id = s.user_id
    where s.id = new.seller_id
      and s.status = 'approved'
      and pr.paypal_me_status = 'verified'
      and pr.paypal_me_url is not null
  ) then
    raise exception 'Publishing requires an approved seller with verified PayPal.Me.';
  end if;

  if tg_op = 'UPDATE'
     and (select auth.uid()) is not null
     and not (select public.is_marketplace_admin()) then

    if new.seller_id is distinct from old.seller_id then
      raise exception 'Product ownership cannot be transferred by sellers.';
    end if;

    if new.is_featured is distinct from old.is_featured
      or new.rejection_reason is distinct from old.rejection_reason
      or new.published_at is distinct from old.published_at then
      raise exception 'Product moderation fields require authorized administration.';
    end if;

    if new.status is distinct from old.status
       and not (
         new.status = 'pending_review'
         and old.status in ('draft', 'rejected')
       ) then
      raise exception 'Products must pass marketplace moderation before publication.';
    end if;
  end if;

  return new;
end;
$$;

-- Recheck published products whenever their seller's PayPal.Me
-- verification or seller approval is changed.
-- Existing published products are not silently deleted or modified.
-- Their eligibility is exposed only through the public view below.

-- SECURITY DEFINER helper: exposes eligibility as boolean only.
create or replace function public.seller_can_publish_product(
  p_seller_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.seller_profiles s
    join public.profiles pr on pr.id = s.user_id
    where s.id = p_seller_id
      and s.status = 'approved'
      and pr.paypal_me_status = 'verified'
      and pr.paypal_me_url is not null
  );
$function$;

revoke all on function public.seller_can_publish_product(uuid)
  from public, anon, authenticated;

grant execute on function public.seller_can_publish_product(uuid)
  to anon, authenticated;

comment on function public.seller_can_publish_product(uuid) is
  'Returns only whether a seller is approved and has a verified PayPal.Me profile.';
-- 4. PUBLIC PRODUCT VISIBILITY REQUIRES VERIFIED SELLER PAYMENT PROFILE
-- Seller owners and administrators retain access to their own records.

drop policy if exists products_public_published on public.products;

create policy products_public_published
on public.products for select
to anon, authenticated
using (
  (
    status = 'published'
    and (select public.seller_can_publish_product(seller_id))
  )
  or (select public.owns_seller_profile(seller_id))
  or (select public.is_marketplace_admin())
);
-- 5. LIMITED PUBLIC SELLER PAYMENT VIEW
-- Never expose full profiles to anonymous marketplace visitors.

create or replace view public.published_product_seller_payment
with (security_barrier = true)
as
select
  p.id as product_id,
  p.slug as product_slug,
  s.id as seller_id,
  s.display_name as seller_display_name,
  pr.paypal_me_url
from public.products p
join public.seller_profiles s on s.id = p.seller_id
join public.profiles pr on pr.id = s.user_id
where p.status = 'published'
  and s.status = 'approved'
  and pr.paypal_me_status = 'verified'
  and pr.paypal_me_url is not null;

grant select on public.published_product_seller_payment
  to anon, authenticated;

comment on view public.published_product_seller_payment is
  'Limited public payment-link projection for published products. Does not expose general profile data.';

-- 5. MIGRATION METADATA

comment on column public.profiles.paypal_me_verified_by is
  'Marketplace administrator who verified the account PayPal.Me ownership.';

comment on column public.profiles.paypal_me_verified_at is
  'Timestamp of manual or approved ownership verification.';

-- ============================================================
-- END PAYPAL.ME ACCOUNT REQUIREMENT MIGRATION
-- ============================================================




begin;

insert into public.categories
  (name, slug, description, icon, is_active, sort_order)
values
  (
    'AI & Machine Learning',
    'ai-machine-learning',
    'Artificial intelligence, machine learning, generative AI and intelligent automation.',
    'brain-circuit',
    true,
    10
  ),
  (
    'Public Safety & Disaster Management',
    'public-safety-disaster-management',
    'Disaster intelligence, early warning, emergency response and public safety systems.',
    'shield-alert',
    true,
    20
  ),
  (
    'Healthcare & Medical Technology',
    'healthcare-medical-technology',
    'Healthcare operations, medical equipment and clinical technology software.',
    'heart-pulse',
    true,
    30
  ),
  (
    'Cloud & Infrastructure',
    'cloud-infrastructure',
    'Cloud operations, infrastructure monitoring, DevOps and platform management.',
    'cloud',
    true,
    40
  ),
  (
    'Agriculture & AgriTech',
    'agriculture-agritech',
    'Agricultural marketplaces, farm management and digital agriculture solutions.',
    'sprout',
    true,
    50
  ),
  (
    'Productivity & Document Intelligence',
    'productivity-document-intelligence',
    'Document processing, knowledge assistants and productivity applications.',
    'file-search',
    true,
    60
  ),
  (
    'Business & Enterprise Software',
    'business-enterprise-software',
    'ERP, CRM, HRM and enterprise business management applications.',
    'building-2',
    true,
    70
  ),
  (
    'Developer Tools & APIs',
    'developer-tools-apis',
    'Developer utilities, APIs, SDKs, integrations and software components.',
    'code-2',
    true,
    80
  ),
  (
    'Data & Analytics',
    'data-analytics',
    'Business intelligence, analytics, reporting and data management software.',
    'chart-no-axes-combined',
    true,
    90
  ),
  (
    'Design & Digital Media',
    'design-digital-media',
    'Creative tools, visual production and digital media software.',
    'palette',
    true,
    100
  )
on conflict (slug) do nothing;

commit;
