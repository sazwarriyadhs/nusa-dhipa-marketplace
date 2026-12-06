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
