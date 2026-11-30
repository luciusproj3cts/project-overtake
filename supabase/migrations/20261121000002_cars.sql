-- Cars: up to 3 per user, each with one optional photo and at most one default car.
-- Security: signed-in users can see everyone's cars (public profiles); only the owner can add,
-- edit or delete them, and a car can never be handed to another user.

create table public.cars (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  make text not null constraint cars_make_length check (char_length(make) between 1 and 40),
  model text not null constraint cars_model_length check (char_length(model) between 1 and 40),
  year integer constraint cars_year_range check (year between 1950 and 2100),
  nickname text constraint cars_nickname_length check (char_length(nickname) <= 30),
  photo_path text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.cars is 'Cars owned by a user (max 3, one photo each).';

create index cars_owner_id_idx on public.cars (owner_id);

-- At most one default car per owner.
create unique index cars_one_default_per_owner on public.cars (owner_id) where is_default;

-- The 3-car limit. A per-owner lock makes simultaneous inserts take turns, so two fast taps
-- cannot both see "2 cars" and create a 4th. Runs with the owner's rights so the count always
-- sees every car regardless of the caller's access.
create function public.enforce_max_cars()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.owner_id::text, 0));
  if (select count(*) from public.cars where owner_id = new.owner_id) >= 3 then
    raise exception 'MAX_CARS_REACHED'
      using errcode = 'P0001', hint = 'Each user can have at most 3 cars.';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_max_cars() from public, anon, authenticated;

create trigger cars_enforce_max_cars
  before insert on public.cars
  for each row execute function public.enforce_max_cars();

create trigger cars_set_updated_at
  before update on public.cars
  for each row execute function public.set_updated_at();

-- Least privilege. `id` may be supplied on insert so the app can retry a save without creating a
-- duplicate (Task 10). `owner_id` is not updatable, so a car cannot change hands.
alter table public.cars enable row level security;
revoke all on table public.cars from anon, authenticated;
grant select, delete on table public.cars to authenticated;
grant insert (id, owner_id, make, model, year, nickname, photo_path, is_default)
  on table public.cars to authenticated;
grant update (make, model, year, nickname, photo_path, is_default)
  on table public.cars to authenticated;

create policy "Signed-in users can read cars"
  on public.cars for select to authenticated
  using (true);

create policy "Users can add their own cars"
  on public.cars for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own cars"
  on public.cars for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own cars"
  on public.cars for delete to authenticated
  using ((select auth.uid()) = owner_id);
