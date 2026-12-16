begin;

create schema if not exists morning_press_private;
revoke all on schema morning_press_private from public, anon, authenticated;

create table morning_press_private.invites (
  email text primary key check (email = lower(btrim(email))),
  created_at timestamptz not null default now()
);
alter table morning_press_private.invites enable row level security;

create function public.morning_press_is_invited() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from morning_press_private.invites
    where email = lower(auth.jwt() ->> 'email')
  );
$$;
revoke all on function public.morning_press_is_invited() from public, anon;
grant execute on function public.morning_press_is_invited() to authenticated;

create table public.morning_press_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 120),
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);

create table public.morning_press_editions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  title text not null check (length(title) between 1 and 200),
  document jsonb not null check (jsonb_typeof(document) = 'object')
);
create index morning_press_editions_archive on public.morning_press_editions (user_id, created_at desc);

alter table public.morning_press_profiles enable row level security;
alter table public.morning_press_editions enable row level security;
revoke all on public.morning_press_profiles, public.morning_press_editions from anon, authenticated;
grant select, insert, update on public.morning_press_profiles to authenticated;
grant select, insert, delete on public.morning_press_editions to authenticated;

create policy morning_press_own_profile on public.morning_press_profiles
for all to authenticated
using (user_id = (select auth.uid()) and (select public.morning_press_is_invited()))
with check (user_id = (select auth.uid()) and (select public.morning_press_is_invited()));

create policy morning_press_own_editions on public.morning_press_editions
for all to authenticated
using (user_id = (select auth.uid()) and (select public.morning_press_is_invited()))
with check (user_id = (select auth.uid()) and (select public.morning_press_is_invited()));

-- OAuth credentials and one-time state are server-only, even for the owner.
create table morning_press_private.google_connections (
  user_id uuid not null references auth.users(id) on delete cascade,
  service text not null check (service in ('gmail', 'calendar', 'tasks')),
  encrypted_refresh_token text not null,
  scopes text[] not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, service)
);
alter table morning_press_private.google_connections enable row level security;

create table morning_press_private.oauth_requests (
  state_digest text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  service text not null check (service in ('gmail', 'calendar', 'tasks')),
  encrypted_verifier text not null,
  expires_at timestamptz not null
);
alter table morning_press_private.oauth_requests enable row level security;

commit;
