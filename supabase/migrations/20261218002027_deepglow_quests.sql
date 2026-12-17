-- Deepglow class quests (James, 17 Dec 2026 NZ: "for our new games ... we need to do the class quests"). Same pattern as
-- 20261129114517_potion_bonkers_quests.sql: rows in quest_kinds (shared/quests/kinds.ts has the same list) and a small watcher
-- on the game's own table. A watcher error never loses a save. Quests reward playing, never right answers.
--
--   deepglow-daily  finish 1 floor (cleared or fainted) on 5 of 7 days     deepglow-total  finish 8 floors in the week
--
-- A floor counts when deepglow_finish closes a run with an outcome; a run closed without one (a new start closing an old run)
-- doesn't count. Up to 10 goes a day (replays count), so 8 in a week leaves plenty of room.

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('deepglow-daily', 'deepglow_enabled', 200, 'days', 'deepglow_floors_played', 1),
  ('deepglow-total', 'deepglow_enabled', 201, 'total', 'deepglow_floors_played', 8);

create function public.deepglow_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.outcome is not null then
    perform public.quest_add(new.player, 'deepglow_floors_played', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Deepglow quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.deepglow_runs
for each row execute function public.deepglow_quest_tally();

revoke execute on function public.deepglow_quest_tally() from public, anon, authenticated;
