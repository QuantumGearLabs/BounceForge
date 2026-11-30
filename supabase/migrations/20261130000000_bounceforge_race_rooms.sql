-- BounceForge race rooms: anonymous play, authenticated score saving.
create table if not exists public.bf_race_rooms (
  code text primary key,
  level integer not null check (level between 0 and 49),
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.bf_race_rooms alter column owner_id drop not null;

create table if not exists public.bf_race_results (
  room text not null references public.bf_race_rooms(code) on delete cascade,
  player_id uuid not null references auth.users(id) on delete cascade,
  player text not null check (char_length(player) between 1 and 24),
  frames integer not null check (frames >= 0),
  parts integer not null check (parts >= 0),
  created_at timestamptz not null default now(),
  primary key (room, player_id)
);

alter table public.bf_race_rooms enable row level security;
alter table public.bf_race_results enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on public.bf_race_rooms to anon, authenticated;
grant select on public.bf_race_results to anon, authenticated;
grant insert, update on public.bf_race_results to authenticated;

drop policy if exists "Anyone can view race rooms" on public.bf_race_rooms;
create policy "Anyone can view race rooms"
  on public.bf_race_rooms for select to anon, authenticated
  using (true);

drop policy if exists "Anyone can create race rooms" on public.bf_race_rooms;
create policy "Anyone can create race rooms"
  on public.bf_race_rooms for insert to anon, authenticated
  with check (owner_id is null or owner_id = auth.uid());

drop policy if exists "Anyone can view race results" on public.bf_race_results;
create policy "Anyone can view race results"
  on public.bf_race_results for select to anon, authenticated
  using (true);

drop policy if exists "Players can submit their own race results" on public.bf_race_results;
create policy "Players can submit their own race results"
  on public.bf_race_results for insert to authenticated
  with check (player_id = auth.uid());

drop policy if exists "Players can update their own race results" on public.bf_race_results;
create policy "Players can update their own race results"
  on public.bf_race_results for update to authenticated
  using (player_id = auth.uid())
  with check (player_id = auth.uid());

notify pgrst, 'reload schema';
