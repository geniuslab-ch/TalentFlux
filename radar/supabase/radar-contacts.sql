-- Radar TalentFlux : contacts RH (à exécuter une fois dans Supabase > SQL Editor)
alter table public.radar_jobs
  add column if not exists contact_name text,
  add column if not exists contact_phone text,
  add column if not exists contact_email text,
  add column if not exists apply_url text;
alter table public.radar_companies
  add column if not exists website text,
  add column if not exists hr_emails text[] not null default '{}';
