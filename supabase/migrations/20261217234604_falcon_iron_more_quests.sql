-- Class quests for Falcon Flight, Iron Thunder, Star Web, Circuit Racer, Glyph Gates and Order Up (James, 17 Dec 2026 NZ):
-- a daily and a weekly quest each. Same pattern as 20261129144003_neonjump.sql and 20261129114517_potion_bonkers_quests.sql:
-- rows in quest_kinds (shared/quests/kinds.ts has the same list) and a small watcher on each game's own table. A watcher
-- error never loses a save. Quests reward playing, never winning, stars or right answers, so any result counts and replays count.
--
--   falcon-daily   finish 2 flights on 5 of 7 days     falcon-total   finish 8 flights in the week   (10 flights a day)
--   iron-daily     finish 2 races on 5 of 7 days       iron-total     finish 8 races in the week     (8 a day)
--   starweb-daily  finish 2 skies on 5 of 7 days       starweb-total  finish 8 skies in the week
--   circuit-daily  finish 2 runs on 5 of 7 days        circuit-total  finish 8 runs in the week      (5 a day)
--   glyph-daily    finish 1 temple go on 5 of 7 days   glyph-total    finish 4 temple goes in the week
--   orderup-daily  finish 1 set on 5 of 7 days         orderup-total  finish 4 sets in the week      (a set is 8 bags)

insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('falcon-daily', 'falcon_enabled', 200, 'days', 'falcon_finishes', 2),
  ('falcon-total', 'falcon_enabled', 201, 'total', 'falcon_finishes', 8),
  ('iron-daily', 'iron_enabled', 210, 'days', 'iron_finishes', 2),
  ('iron-total', 'iron_enabled', 211, 'total', 'iron_finishes', 8),
  ('starweb-daily', 'starweb_enabled', 220, 'days', 'starweb_finishes', 2),
  ('starweb-total', 'starweb_enabled', 221, 'total', 'starweb_finishes', 8),
  ('circuit-daily', 'circuit_enabled', 230, 'days', 'circuit_finishes', 2),
  ('circuit-total', 'circuit_enabled', 231, 'total', 'circuit_finishes', 8),
  ('glyph-daily', 'glyph_enabled', 240, 'days', 'glyph_finishes', 1),
  ('glyph-total', 'glyph_enabled', 241, 'total', 'glyph_finishes', 4),
  ('orderup-daily', 'orderup_enabled', 250, 'days', 'orderup_finishes', 1),
  ('orderup-total', 'orderup_enabled', 251, 'total', 'orderup_finishes', 4);

-- Falcon Flight: falcon_finish closes a flight (cleared or limped, replays count); a flight left open has no finish time, which doesn't count.
create function public.falcon_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'falcon_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Falcon Flight quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.falcon_runs
for each row execute function public.falcon_quest_tally();

-- Iron Thunder: a race counts when its row gets a finish time (record_iron_finish, or the live race's record_iron_live); a started race with no finish doesn't.
create function public.iron_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.finished_at is null and new.finished_at is not null then
    perform public.quest_add(new.player, 'iron_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Iron Thunder quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finished_at on public.iron_races
for each row execute function public.iron_quest_tally();

-- Star Web: starweb_finish closes a sky; an open one has no finish time and doesn't count.
create function public.starweb_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'starweb_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Star Web quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.starweb_skies
for each row execute function public.starweb_quest_tally();

-- Circuit Racer: circuit_runs only has a row once a run has finished (record_circuit_finish), so each new row is one run.
create function public.circuit_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.quest_add(new.player, 'circuit_finishes', 1);
  return null;
exception when others then
  raise warning 'a Circuit Racer quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after insert on public.circuit_runs
for each row execute function public.circuit_quest_tally();

-- Glyph Gates: glyph_finish closes a temple go (any result); an open one has no finish time and doesn't count.
create function public.glyph_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'glyph_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Glyph Gates quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.glyph_goes
for each row execute function public.glyph_quest_tally();

-- Order Up: a set of 8 bags is finished when the 8th bag closes it (open goes false and finished_at is set).
create function public.orderup_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.open and not new.open and new.finished_at is not null then
    perform public.quest_add(new.player, 'orderup_finishes', 1);
  end if;
  return null;
exception when others then
  raise warning 'a Order Up quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of open on public.orderup_sets
for each row execute function public.orderup_quest_tally();

revoke execute on function public.falcon_quest_tally(), public.iron_quest_tally(), public.starweb_quest_tally(), public.circuit_quest_tally(), public.glyph_quest_tally(), public.orderup_quest_tally()
from public, anon, authenticated;
