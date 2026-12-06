-- NUSA-DHIPA MARKETPLACE
-- PHASE 2: FOUNDER PROFILE + SIX INITIAL PRODUCTS
-- Founder account: ptdigimedia@gmail.com

begin;

do $founder_preflight$
declare
  v_user_id uuid;
begin
  select u.id
    into v_user_id
  from auth.users u
  where lower(u.email) = lower('ptdigimedia@gmail.com')
  limit 1;

  if v_user_id is null then
    raise exception
      'Founder Auth account ptdigimedia@gmail.com was not found. Register the account first.';
  end if;

  insert into public.profiles (id, email, full_name)
  select
    u.id,
    u.email,
    coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), '')
  from auth.users u
  where u.id = v_user_id
  on conflict (id) do nothing;
end;
$founder_preflight$;

commit;


-- ============================================================
-- FOUNDER STOREFRONT AND SIX PORTFOLIO PRODUCTS
-- ============================================================

begin;

do $seed$
declare
  v_founder_email text := 'ptdigimedia@gmail.com';
  v_user_id uuid;
  v_seller_id uuid;
  v_inserted_products integer := 0;
begin
  if v_founder_email is null
     or btrim(v_founder_email) = ''
     or position('@' in v_founder_email) = 0 then
    raise exception
      'Set v_founder_email to the existing founder login email before running this seed.';
  end if;

  select p.id
    into v_user_id
  from public.profiles p
  where lower(p.email) = lower(v_founder_email)
  limit 1;

  if v_user_id is null then
    raise exception
      'Founder profile not found. Register and verify the founder account first.';
  end if;

  -- Create one founder storefront only if the account has none.
  insert into public.seller_profiles (
    user_id,
    seller_type,
    display_name,
    slug,
    country_code,
    contact_email,
    status
  )
  values (
    v_user_id,
    'individual',
    'NUSA-DHIPA',
    'nusa-dhipa',
    'ID',
    v_founder_email,
    'pending'
  )
  on conflict (user_id) do nothing;

  select s.id
    into v_seller_id
  from public.seller_profiles s
  where s.user_id = v_user_id;

  if v_seller_id is null then
    raise exception 'Unable to resolve founder seller profile.';
  end if;

  -- Product inserts are idempotent by globally unique product slug.
  with seed_products (
    name,
    slug,
    tagline,
    description,
    category_slug,
    software_type,
    cover_image_path,
    documentation_url
  ) as (
    values
    (
      'DigiAI',
      'digiai',
      'AI-powered creative generation platform',
      'An AI-powered creative platform for generating text-to-visual content, images and videos, including image-to-video workflows. Repository: https://github.com/sazwarriyadhs/DigiAI',
      'ai-machine-learning',
      'application',
      '/images/products/digiai.jpg',
      'https://github.com/sazwarriyadhs/DigiAI'
    ),
    (
      'AI-Powered Disaster Early Warning System',
      'ai-powered-disaster-early-warning-system',
      'Disaster early-warning software initiative',
      'A disaster early-warning software project associated with the Bogor, Indonesia initiative. Product capabilities and operational readiness must be validated before publication. Repository: https://github.com/sazwarriyadhs/hazard-alert-system',
      'public-safety-disaster-management',
      'application',
      '/images/products/ai-disaster-early-warning.jpg',
      'https://github.com/sazwarriyadhs/hazard-alert-system'
    ),
    (
      'LaserTrack Lite',
      'lasertrack-lite',
      'Medical aesthetic equipment management',
      'Software for managing medical aesthetic equipment and related distributor, clinic and technician workflows, including device lifecycle, maintenance and AI-assisted work orders and reports. Repository: https://github.com/sazwarriyadhs/lasertrack',
      'healthcare-medical-technology',
      'application',
      '/images/products/lasertrack-lite.jpg',
      'https://github.com/sazwarriyadhs/lasertrack'
    ),
    (
      'AWS Clarity',
      'aws-clarity',
      'Cloud operations and AWS visibility',
      'AWS service monitoring and operational visibility covering costs, CI/CD, AI-assisted log analysis, schema migration tracking and role-based management. Repository: https://github.com/sazwarriyadhs/awsclarity',
      'cloud-infrastructure',
      'saas',
      '/images/products/aws-clarity.jpg',
      'https://github.com/sazwarriyadhs/awsclarity'
    ),
    (
      'AgriBid',
      'agribid',
      'Digital agriculture trading and auctions',
      'A digital agriculture marketplace supporting producers and buyers or exporters, with trading and auction workflows, AI-assisted price suggestions, payments and shipment tracking. Repository: https://github.com/sazwarriyadhs/agribid',
      'agriculture-agritech',
      'saas',
      '/images/products/agribid.jpg',
      'https://github.com/sazwarriyadhs/agribid'
    ),
    (
      'VisionAsk',
      'visionask',
      'AI document assistant',
      'An AI document assistant for PDF, JPG and PNG uploads, OCR, document question answering and conversation history. Repository: https://github.com/sazwarriyadhs/visionask',
      'productivity-document-intelligence',
      'application',
      '/images/products/visionask.jpg',
      'https://github.com/sazwarriyadhs/visionask'
    )
  ),
  inserted as (
    insert into public.products (
      seller_id,
      category_id,
      name,
      slug,
      tagline,
      description,
      software_type,
      pricing_model,
      price_amount,
      currency,
      license_type,
      status,
      cover_image_path,
      documentation_url,
      is_featured
    )
    select
      v_seller_id,
      c.id,
      sp.name,
      sp.slug,
      sp.tagline,
      sp.description,
      sp.software_type,
      'quote',
      0,
      'USD',
      'standard',
      'draft',
      sp.cover_image_path,
      sp.documentation_url,
      false
    from seed_products sp
    join public.categories c
      on c.slug = sp.category_slug
    on conflict (slug) do nothing
    returning id
  )
  select count(*)::integer
    into v_inserted_products
  from inserted;

  if (
    select count(*)
    from public.products p
    where p.seller_id = v_seller_id
      and p.slug in (
        'digiai',
        'ai-powered-disaster-early-warning-system',
        'lasertrack-lite',
        'aws-clarity',
        'agribid',
        'visionask'
      )
  ) <> 6 then
    raise exception
      'Portfolio seed incomplete. Verify category rows, seller ownership and product constraints.';
  end if;

  raise notice
    'Founder seller resolved. Newly inserted products: %.',
    v_inserted_products;
end;
$seed$;

commit;
