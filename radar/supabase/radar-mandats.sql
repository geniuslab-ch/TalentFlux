-- Radar TalentFlux : mandats de recrutement.
-- À lancer une fois dans Supabase → SQL Editor → New query → Run.
-- Les candidats liés à un mandat sont rangés dans leur fiche de suivi (radar_cvs.profile.track.subs).

create table if not exists public.radar_mandates (
  id uuid primary key default gen_random_uuid(),
  job_id text,                       -- annonce « Mandat » liée (radar_jobs), pour le matching et le sourcing
  title text not null,
  company text not null,
  company_key text not null,
  location text,
  status text not null default 'ouvert' check (status in ('ouvert', 'en_cours', 'pause', 'pourvu', 'perdu', 'annule')),
  fee_type text not null default 'pct' check (fee_type in ('pct', 'forfait')),
  fee_value numeric,
  salary text,
  contact text,
  opened_on date not null default current_date,
  deadline date,
  description text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists radar_mandates_company_key_idx on public.radar_mandates (company_key);

alter table public.radar_mandates enable row level security;
drop policy if exists "members all" on public.radar_mandates;
create policy "members all" on public.radar_mandates for all to authenticated
  using ((select public.radar_is_member())) with check ((select public.radar_is_member()));
