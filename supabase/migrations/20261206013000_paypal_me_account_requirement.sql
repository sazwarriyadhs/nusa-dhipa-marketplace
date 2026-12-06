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
