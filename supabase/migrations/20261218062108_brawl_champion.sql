-- Bolt Brawlers Champion mode (docs/plans/brawl-champion/PLAN.md): once Mega Bolt is beaten every rival has a Champion rematch
-- (shared/brawl/collection.ts keeps them in brawl_saves.progress). 5 achievements, 1 trophy and the counts for them.
--
-- Nothing else in the database changes: a Champion rematch is kept with its fight in brawl_runs.loadout ("champion": true, read
-- back by the server function), so brawl_start, brawl_run and brawl_finish stay as they are. Never edits 20261218001930_brawl.sql:
-- the two functions below are that migration's bodies, made again with the new lines (create or replace; same names, same
-- signatures, same grants; the trigger keeps pointing at brawl_save_trophies).
--
-- New counts (brawl_counts adds keys; the old keys keep their names), read from brawl_saves.progress:
--   brawl_champ_wins     champWins (Champion rematches won, every go)
--   brawl_champ_yard     rivals 1 to 4 with a Champion win (champ."1".."4".wins > 0)
--   brawl_champ_city     rivals 5 to 8 with a Champion win
--   brawl_champ_tower    rivals 9 to 12 with a Champion win
--   brawl_rival_paints   rival paints unlocked (paintsRival, a list)
-- Trophy (the watcher from 20261218001930_brawl.sql, same mechanism: only when the feat comes true in that save):
--   champion-crown       Champion Crown: all 12 Champion rematches won
-- No backfill: Champion mode is new, so nobody has these feats yet.

-- ---------------------------------------------------------------------------
-- Counts (body of 20261218001930_brawl.sql, the new keys at the end)
-- ---------------------------------------------------------------------------

create or replace function public.brawl_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'brawl_wins', coalesce((select (t.progress ->> 'wins')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_bolts_total', coalesce((select (t.progress ->> 'boltsTotal')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_champions', coalesce((select (t.progress ->> 'champions')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_supers', coalesce((select (t.progress ->> 'supersLanded')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_specials', coalesce((select 1 + case when t.progress -> 'gear' ->> 'uppercut' = 'true' then 1 else 0 end
                                         + case when t.progress -> 'gear' ->> 'spin' = 'true' then 1 else 0 end
                                from public.brawl_saves t where t.player = who), 0),
    'brawl_golds', coalesce((select count(*) from public.brawl_saves t,
                             jsonb_each(case when jsonb_typeof(t.progress -> 'rivals') = 'object' then t.progress -> 'rivals' else '{}'::jsonb end) w(id, v)
                             where t.player = who and w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold'), 0),
    'brawl_best_combo', coalesce((select (t.progress ->> 'bestCombo')::int from public.brawl_saves t where t.player = who), 0),
    -- Champion mode (this migration).
    'brawl_champ_wins', coalesce((select (t.progress ->> 'champWins')::int from public.brawl_saves t where t.player = who), 0),
    'brawl_champ_yard', coalesce((select count(*) from public.brawl_saves t,
                                  jsonb_each(case when jsonb_typeof(t.progress -> 'champ') = 'object' then t.progress -> 'champ' else '{}'::jsonb end) w(id, v)
                                  where t.player = who and w.id ~ '^[1-4]$' and coalesce((w.v ->> 'wins')::int, 0) > 0), 0),
    'brawl_champ_city', coalesce((select count(*) from public.brawl_saves t,
                                  jsonb_each(case when jsonb_typeof(t.progress -> 'champ') = 'object' then t.progress -> 'champ' else '{}'::jsonb end) w(id, v)
                                  where t.player = who and w.id ~ '^[5-8]$' and coalesce((w.v ->> 'wins')::int, 0) > 0), 0),
    'brawl_champ_tower', coalesce((select count(*) from public.brawl_saves t,
                                   jsonb_each(case when jsonb_typeof(t.progress -> 'champ') = 'object' then t.progress -> 'champ' else '{}'::jsonb end) w(id, v)
                                   where t.player = who and w.id ~ '^(9|1[0-2])$' and coalesce((w.v ->> 'wins')::int, 0) > 0), 0),
    'brawl_rival_paints', coalesce((select case when jsonb_typeof(t.progress -> 'paintsRival') = 'array' then jsonb_array_length(t.progress -> 'paintsRival') else 0 end
                                    from public.brawl_saves t where t.player = who), 0))
$$;

-- The lines on How points work: a first Champion win also earns the first-win points.
create or replace function public.brawl_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Win a fight: 2 points.',
    'Beat a rival (or its Champion rematch) for the first time: 5 more.',
    'A new gold medal: 3 more.',
    'Only your first 10 fights each day earn points. Right answers earn no points.'))
$$;

-- ---------------------------------------------------------------------------
-- Achievements (sort after the ten already there)
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure)
values ('brawl_champ_wins'), ('brawl_champ_yard'), ('brawl_champ_city'), ('brawl_champ_tower'), ('brawl_rival_paints');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('brawl-champ-challenger', 'brawl', 'Champion Challenger', '⚔️', 'brawl_champ_wins', 1, 11, 'Win your first Champion rematch.', 1),
  ('brawl-champ-yard', 'brawl', 'Champion of the Yard', '🔧', 'brawl_champ_yard', 4, 12, 'Win the 4 Rookie Yard Champion rematches.', 2),
  ('brawl-champ-city', 'brawl', 'Champion of the City', '🌆', 'brawl_champ_city', 4, 13, 'Win the 4 Neon City Champion rematches.', 2),
  ('brawl-champ-tower', 'brawl', 'Champion of the Tower', '☁️', 'brawl_champ_tower', 4, 14, 'Win the 4 Sky Tower Champion rematches.', 3),
  ('brawl-paint-collector', 'brawl', 'Paint Collector', '🎨', 'brawl_rival_paints', 6, 15, 'Unlock 6 rival paints.', 2);

-- ---------------------------------------------------------------------------
-- Trophy
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('champion-crown', 'brawl', 'Champion Crown', 'Win all 12 Champion rematches in Bolt Brawlers.', 'trophy', 'once', null, 398);

-- The watcher from 20261218001930_brawl.sql with the Champion Crown added at the end.
create or replace function public.brawl_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_p jsonb := '{}'::jsonb;
  now_golds integer;
  was_golds integer := 0;
  now_champs integer;
  was_champs integer := 0;
begin
  if tg_op = 'UPDATE' then
    old_p := old.progress;
  end if;
  -- Bolt Brawlers Belt: Mega Bolt beaten.
  if coalesce((new.progress -> 'rivals' -> '12' ->> 'wins')::int, 0) > 0
     and coalesce((old_p -> 'rivals' -> '12' ->> 'wins')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'bolt-brawlers-belt', '{}'::jsonb);
  end if;
  -- Golden Gloves: a gold on all 12 rivals.
  select count(*) into now_golds from jsonb_each(case when jsonb_typeof(new.progress -> 'rivals') = 'object' then new.progress -> 'rivals' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
  if now_golds >= 12 then
    select count(*) into was_golds from jsonb_each(case when jsonb_typeof(old_p -> 'rivals') = 'object' then old_p -> 'rivals' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
    if was_golds < 12 then
      perform public.award_trophy(new.player, 'golden-gloves', '{}'::jsonb);
    end if;
  end if;
  -- Champion Crown: all 12 Champion rematches won.
  select count(*) into now_champs from jsonb_each(case when jsonb_typeof(new.progress -> 'champ') = 'object' then new.progress -> 'champ' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^([1-9]|1[0-2])$' and coalesce((w.v ->> 'wins')::int, 0) > 0;
  if now_champs >= 12 then
    select count(*) into was_champs from jsonb_each(case when jsonb_typeof(old_p -> 'champ') = 'object' then old_p -> 'champ' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^([1-9]|1[0-2])$' and coalesce((w.v ->> 'wins')::int, 0) > 0;
    if was_champs < 12 then
      perform public.award_trophy(new.player, 'champion-crown', '{}'::jsonb);
    end if;
  end if;
  return null;
exception when others then
  raise warning 'a Bolt Brawlers trophy failed (%)', sqlstate;
  return null;
end;
$$;

revoke execute on function public.brawl_counts(uuid), public.brawl_point_rules(), public.brawl_save_trophies() from public, anon, authenticated;
