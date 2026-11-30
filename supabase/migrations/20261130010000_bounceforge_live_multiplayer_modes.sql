-- BounceForge live room modes.
-- Existing room codes and race results remain compatible.
alter table public.bf_race_rooms
  add column if not exists mode text not null default 'compete'
    check (mode in ('collaborate','compete')),
  add column if not exists build_state jsonb not null default '{}'::jsonb,
  add column if not exists player_states jsonb not null default '{}'::jsonb;

grant select, insert, update on public.bf_race_rooms to anon, authenticated;

drop policy if exists "Anyone can update race rooms" on public.bf_race_rooms;
create policy "Anyone can update race rooms"
  on public.bf_race_rooms for update
  to anon, authenticated
  using (true)
  with check (true);

select pg_notify('pgrst','reload schema');
