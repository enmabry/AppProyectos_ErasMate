-- ErasMate Santander Pilot — Optional Supabase Realtime Schema
-- Run this once in your Supabase SQL Editor to enable live multi-phone sync
-- for the Launch Party attendance list and Beta Testing survey results.

create table if not exists public.launch_party_rsvps (
  id uuid primary key default gen_random_uuid(),
  client_id text unique not null,
  name text not null,
  university text not null default 'UNEAT',
  role_type text not null default 'erasmus',
  created_at timestamptz not null default now()
);

create table if not exists public.beta_feedback (
  id uuid primary key default gen_random_uuid(),
  client_id text unique not null,
  user_name text not null default 'Student',
  university text not null default 'UNEAT',
  rating int not null check (rating >= 1 and rating <= 5),
  favorite_feature text not null,
  comment text default '',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security with permissive public demo policies
alter table public.launch_party_rsvps enable row level security;
alter table public.beta_feedback enable row level security;

drop policy if exists "Public read launch_party_rsvps" on public.launch_party_rsvps;
create policy "Public read launch_party_rsvps"
  on public.launch_party_rsvps for select
  using (true);

drop policy if exists "Public insert/update launch_party_rsvps" on public.launch_party_rsvps;
create policy "Public insert/update launch_party_rsvps"
  on public.launch_party_rsvps for insert
  with check (true);

drop policy if exists "Public upsert launch_party_rsvps" on public.launch_party_rsvps;
create policy "Public upsert launch_party_rsvps"
  on public.launch_party_rsvps for update
  using (true);

drop policy if exists "Public delete launch_party_rsvps" on public.launch_party_rsvps;
create policy "Public delete launch_party_rsvps"
  on public.launch_party_rsvps for delete
  using (true);

drop policy if exists "Public read beta_feedback" on public.beta_feedback;
create policy "Public read beta_feedback"
  on public.beta_feedback for select
  using (true);

drop policy if exists "Public insert beta_feedback" on public.beta_feedback;
create policy "Public insert beta_feedback"
  on public.beta_feedback for insert
  with check (true);

drop policy if exists "Public update beta_feedback" on public.beta_feedback;
create policy "Public update beta_feedback"
  on public.beta_feedback for update
  using (true);

-- Enable Realtime broadcasts on both tables
alter publication supabase_realtime add table public.launch_party_rsvps;
alter publication supabase_realtime add table public.beta_feedback;
