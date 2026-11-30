-- Profiles: one public profile per signed-in user (username, display name, optional avatar).
-- Security: signed-in users can read all profiles; users can only create and edit their own;
-- nobody can delete one yet (account deletion arrives in Part 6). Signed-out visitors get nothing.

create extension if not exists citext with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- citext = case-insensitive text, so the unique constraint treats "Tester" and "tester" as equal.
  username extensions.citext not null
    constraint profiles_username_key unique
    -- Checked on the stored (already lowercased, see trigger below) value, case-sensitively.
    constraint profiles_username_format check (username::text ~ '^[a-z0-9._]{3,20}$'),
  display_name text not null
    constraint profiles_display_name_length check (char_length(display_name) between 1 and 40),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Public profile of each user; trips stay private elsewhere.';

-- Shared trigger function: stamp updated_at on every update (also used by later tables).
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Usernames are stored in lowercase whatever the user typed ("TESTER_A" -> "tester_a").
create function public.normalize_username()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.username := lower(new.username::text);
  return new;
end;
$$;

create trigger profiles_normalize_username
  before insert or update of username on public.profiles
  for each row execute function public.normalize_username();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Least privilege: remove Supabase's default table grants, then allow only what the app needs.
alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant insert (id, username, display_name, avatar_path) on table public.profiles to authenticated;
grant update (username, display_name, avatar_path) on table public.profiles to authenticated;

-- (select auth.uid()) is evaluated once per query instead of once per row (faster at scale).
create policy "Signed-in users can read profiles"
  on public.profiles for select to authenticated
  using (true);

create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Username availability for the sign-up form. Runs with the owner's rights so it can check names
-- without exposing anything else; returns only true/false.
create function public.is_username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, extensions
as $$
  select not exists (
    select 1 from public.profiles where username = lower(candidate)::extensions.citext
  );
$$;

revoke execute on function public.is_username_available(text) from public, anon;
grant execute on function public.is_username_available(text) to authenticated;
