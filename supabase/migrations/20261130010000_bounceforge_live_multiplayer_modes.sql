-- BounceForge live room modes.
-- Keep room codes compatible with existing anonymous multiplayer rooms.
alter table public.bf_race_rooms
  add column if not exists mode text not null default 'compete'
    check (mode in ('collaborate','compete')),
  add column if not exists build_state jsonb not null default '{}'::jsonb,
  add column if not exists player_states jsonb not null default '{}'::jsonb;

update public.bf_race_rooms set build_state='{}'::jsonb where build_state is null;
alter table public.bf_race_rooms alter column build_state set default '{}'::jsonb;
alter table public.bf_race_rooms alter column build_state set not null;

grant select, insert, update on public.bf_race_rooms to anon, authenticated;

drop policy if exists "Anyone can update race rooms" on public.bf_race_rooms;
drop policy if exists "Players can update race room state" on public.bf_race_rooms;
create policy "Players can update race room state"
  on public.bf_race_rooms for update
  to anon, authenticated
  using (true)
  with check (true);

select pg_notify('pgrst','reload schema');
