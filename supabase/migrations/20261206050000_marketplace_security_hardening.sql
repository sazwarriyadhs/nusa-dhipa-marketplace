-- ============================================================
-- NUSA-DHIPA MULTI-VENDOR SOFTWARE MARKETPLACE
-- SECURITY HARDENING
-- Migration: 20261206050000
-- Local preparation only. Review before Supabase execution.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. REVIEW INTEGRITY
-- Preserve existing reviews. Only new reviews require moderation.
-- ------------------------------------------------------------

alter table public.reviews
  alter column status set default 'pending_review';

alter table public.reviews
  drop constraint if exists reviews_status_check;

alter table public.reviews
  add constraint reviews_status_check
  check (status in ('pending_review', 'published', 'hidden', 'removed'));

-- Client-side review insertion is intentionally disabled.
-- Future review creation must use a trusted backend/RPC.

-- ------------------------------------------------------------
-- 2. PAYPAL.ME ACCOUNT RPC
-- A user can read and update only their own payment profile.
-- The existing profile trigger retains verification authority.
-- ------------------------------------------------------------

create or replace function public.get_my_paypal_me_profile()
returns table (
  full_name text,
  paypal_me_url text,
  paypal_me_status text,
  paypal_me_rejection_reason text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p.full_name,
    p.paypal_me_url,
    p.paypal_me_status,
    p.paypal_me_rejection_reason
  from public.profiles p
  where p.id = (select auth.uid());
$function$;

create or replace function public.set_my_paypal_me_url(
  p_paypal_me_url text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid;
  v_url text;
begin
  v_user_id := (select auth.uid());

  if v_user_id is null then
    raise exception 'Authentication required.';
  end if;

  v_url := regexp_replace(trim(p_paypal_me_url), '/+$', '');

  if v_url is null
     or length(v_url) > 300
     or v_url !~* '^https://(www\.)?paypal\.com/paypalme/[A-Za-z0-9._-]+$'
        and v_url !~* '^https://paypal\.me/[A-Za-z0-9._-]+$'
  then
    raise exception 'Invalid PayPal.Me URL.';
  end if;

  update public.profiles
  set paypal_me_url = v_url
  where id = v_user_id;

  if not found then
    raise exception 'Marketplace profile not found.';
  end if;
end;
$function$;

revoke all on function public.get_my_paypal_me_profile()
  from public, anon, authenticated;

revoke all on function public.set_my_paypal_me_url(text)
  from public, anon, authenticated;

grant execute on function public.get_my_paypal_me_profile()
  to authenticated;

grant execute on function public.set_my_paypal_me_url(text)
  to authenticated;

-- ------------------------------------------------------------
-- 3. SAFE PUBLIC VIEWS
-- Views expose only deliberately selected public information.
-- ------------------------------------------------------------

create or replace view public.public_seller_profiles
with (security_barrier = true)
as
select
  s.id,
  s.seller_type,
  s.display_name,
  s.slug,
  s.country_code,
  s.business_name,
  s.created_at
from public.seller_profiles s
where s.status = 'approved';

create or replace view public.public_product_reviews
with (security_barrier = true)
as
select
  r.id,
  r.product_id,
  r.rating,
  r.title,
  r.body,
  r.created_at
from public.reviews r
where r.status = 'published'
  and exists (
    select 1
    from public.products p
    where p.id = r.product_id
      and p.status = 'published'
      and (select public.seller_can_publish_product(p.seller_id))
  );

create or replace view public.public_product_assets
with (security_barrier = true)
as
select
  a.id,
  a.product_id,
  a.version_id,
  a.asset_type,
  a.mime_type,
  a.file_size_bytes,
  a.created_at
from public.product_assets a
join public.products p on p.id = a.product_id
where a.is_public = true
  and a.asset_type in ('cover', 'screenshot', 'video', 'documentation')
  and p.status = 'published'
  and (select public.seller_can_publish_product(p.seller_id));

create or replace view public.public_product_versions
with (security_barrier = true)
as
select
  v.id,
  v.product_id,
  v.version_number,
  v.release_notes,
  v.minimum_system_requirements,
  v.is_latest,
  v.created_at
from public.product_versions v
join public.products p on p.id = v.product_id
where p.status = 'published'
  and (select public.seller_can_publish_product(p.seller_id));

create or replace view public.public_product_catalog
with (security_barrier = true)
as
select
  p.id,
  p.seller_id,
  p.category_id,
  p.name,
  p.slug,
  p.tagline,
  p.description,
  p.software_type,
  p.pricing_model,
  p.price_amount,
  p.currency,
  p.license_type,
  p.demo_url,
  p.documentation_url,
  p.is_featured,
  p.published_at,
  p.created_at,
  s.display_name as seller_display_name,
  s.slug as seller_slug,
  s.country_code as seller_country_code
from public.products p
join public.seller_profiles s on s.id = p.seller_id
where p.status = 'published'
  and (select public.seller_can_publish_product(p.seller_id));

-- Preserve the already audited published_product_seller_payment view.

grant select on public.public_seller_profiles to anon, authenticated;
grant select on public.public_product_reviews to anon, authenticated;
grant select on public.public_product_assets to anon, authenticated;
grant select on public.public_product_versions to anon, authenticated;
grant select on public.public_product_catalog to anon, authenticated;
grant select on public.published_product_seller_payment to anon, authenticated;

-- ------------------------------------------------------------
-- 4. ALIGN PUBLIC ASSET/VERSION RLS WITH SELLER ELIGIBILITY
-- ------------------------------------------------------------

drop policy if exists assets_public_or_owner
  on public.product_assets;

create policy assets_public_or_owner
on public.product_assets
for select
to anon, authenticated
using (
  (
    is_public = true
    and asset_type in ('cover', 'screenshot', 'video', 'documentation')
    and exists (
      select 1
      from public.products p
      where p.id = product_assets.product_id
        and p.status = 'published'
        and (select public.seller_can_publish_product(p.seller_id))
    )
  )
  or exists (
    select 1
    from public.products p
    where p.id = product_assets.product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

drop policy if exists versions_public_or_owner
  on public.product_versions;

create policy versions_public_or_owner
on public.product_versions
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_versions.product_id
      and p.status = 'published'
      and (select public.seller_can_publish_product(p.seller_id))
  )
  or exists (
    select 1
    from public.products p
    where p.id = product_versions.product_id
      and (select public.owns_seller_profile(p.seller_id))
  )
  or (select public.is_marketplace_admin())
);

-- ------------------------------------------------------------
-- 5. EXISTING TABLE PRIVILEGE HARDENING
-- Direct browser table access is removed.
-- Public reads are provided through safe views.
-- Trusted backend will handle sensitive operations.
-- ------------------------------------------------------------

revoke all privileges
on all tables in schema public
from anon, authenticated;

revoke all privileges
on all sequences in schema public
from anon, authenticated;

-- Public category browsing remains available under its RLS policy.
grant select on public.categories to anon, authenticated;

-- Restore only the explicitly approved public view access.
grant select on public.public_seller_profiles to anon, authenticated;
grant select on public.public_product_reviews to anon, authenticated;
grant select on public.public_product_assets to anon, authenticated;
grant select on public.public_product_versions to anon, authenticated;
grant select on public.public_product_catalog to anon, authenticated;
grant select on public.published_product_seller_payment to anon, authenticated;

-- RLS helper functions required by approved policies.
revoke execute on all functions in schema public
from public, anon, authenticated;

grant execute on function public.is_marketplace_admin()
  to anon, authenticated;

grant execute on function public.owns_seller_profile(uuid)
  to anon, authenticated;

grant execute on function public.seller_can_publish_product(uuid)
  to anon, authenticated;

grant execute on function public.get_my_paypal_me_profile()
  to authenticated;

grant execute on function public.set_my_paypal_me_url(text)
  to authenticated;

-- ------------------------------------------------------------
-- 6. DEFAULT PRIVILEGES
-- This session can modify defaults owned by postgres only.
-- supabase_admin defaults require separate privileged handling.
-- ------------------------------------------------------------

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- ------------------------------------------------------------
-- 7. VERIFICATION ASSERTIONS
-- Fail the transaction if critical objects are missing.
-- ------------------------------------------------------------

do $verification$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.reviews'::regclass
      and conname = 'reviews_status_check'
  ) then
    raise exception 'Review status constraint missing.';
  end if;

  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'reviews'
      and column_name = 'status'
      and column_default like '%pending_review%'
  ) then
    raise exception 'Review default status is not pending_review.';
  end if;

  if to_regclass('public.public_seller_profiles') is null
     or to_regclass('public.public_product_reviews') is null
     or to_regclass('public.public_product_assets') is null
     or to_regclass('public.public_product_versions') is null
     or to_regclass('public.public_product_catalog') is null
  then
    raise exception 'One or more safe public views are missing.';
  end if;

  if to_regprocedure('public.get_my_paypal_me_profile()') is null
     or to_regprocedure('public.set_my_paypal_me_url(text)') is null
  then
    raise exception 'PayPal.Me RPC functions are missing.';
  end if;
end;
$verification$;

commit;

-- END OF MIGRATION
