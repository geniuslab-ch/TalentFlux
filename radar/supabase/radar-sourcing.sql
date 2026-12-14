-- Radar TalentFlux : sourcing de candidats LinkedIn (à exécuter une fois dans Supabase > SQL Editor)
create table if not exists public.radar_prospects (
  id text primary key,
  job_id text,
  job_title text,
  company text,
  name text,
  headline text,
  url text not null,
  snippet text,
  score int,
  why text,
  status text not null default 'nouveau' check (status in ('nouveau', 'contacte', 'interesse', 'pas_interesse', 'presente')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists radar_prospects_job_idx on public.radar_prospects (job_id);
alter table public.radar_prospects enable row level security;
drop policy if exists "members all" on public.radar_prospects;
create policy "members all" on public.radar_prospects for all to authenticated
  using ((select public.radar_is_member())) with check ((select public.radar_is_member()));
