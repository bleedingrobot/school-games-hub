-- Falcon Flight's Far Islands rewards (docs/plans/falcon-areas/PLAN.md stage A.5): 10 achievements, 3 trophies, and the counts
-- for them, all read from falcon_saves.progress (shared/falcon/collection.ts).
--
-- What stays the same for the Home Islands: waves 13 to 40 now exist, so two old counts would have drifted. Gold Wings
-- ("a gold medal on all 12 waves") and the Golden Falcon trophy ("a gold medal on all 12 waves") count golds on waves 1 to 12
-- only, as they always meant; Wheels Up, the three boss achievements (waves 4, 8, 12) and the Falcon Flight Trophy (wave 12)
-- already name their waves. Nothing is dropped or deleted: achievements and trophies already earned stay earned.
--
-- New counts (falcon_counts adds keys; the old keys keep their names):
--   falcon_boss_16, _20, _24, _28, _32, _36, _40  1 once that boss's wave is cleared, else 0
--   falcon_waves                                  now reaches 40, used by "clear all 40 waves" (goal 40)
--   falcon_far_golds                              gold medals on waves 13 to 40
--   falcon_far_popped                             progress.farPopped (Swarm robots popped in waves 13 to 40)
-- Trophies (the trigger from 20261217151112_falcon.sql, same mechanism: only when the feat comes true in that save):
--   falcon-queen      Swarm Queen's Crown: wave 40 cleared
--   falcon-far-ace    Far Islands Ace: a gold on all 28 waves, 13 to 40
--   falcon-boss-rush  Boss Rush Champion: modes.rush.finished above 0
-- No trophy is handed out by a backfill: the Far Islands are new, so nobody has these feats yet.

-- ---------------------------------------------------------------------------
-- Counts (body of 20261217151112_falcon.sql; falcon_golds is waves 1-12, the new keys are at the end)
-- ---------------------------------------------------------------------------

create or replace function public.falcon_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'falcon_waves', coalesce((select count(*) from public.falcon_saves t,
                              jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                              where t.player = who and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'falcon_popped', coalesce((select (t.progress ->> 'popped')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_bosses', coalesce((select count(*) from public.falcon_saves t,
                               jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                               where t.player = who and w.id in ('4', '8', '12') and coalesce((w.v ->> 'clears')::int, 0) > 0), 0),
    'falcon_crates', coalesce((select (t.progress ->> 'crates')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_stars_total', coalesce((select (t.progress ->> 'starsTotal')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_weapons', coalesce((select
                                  (select count(*) from jsonb_each(case when jsonb_typeof(t.progress -> 'gear' -> 'owned') = 'object'
                                                                         then t.progress -> 'gear' -> 'owned' else '{}'::jsonb end) o(k, v)
                                   where o.k in ('spread', 'homing', 'laser') and jsonb_typeof(o.v) = 'number' and (o.v #>> '{}')::numeric >= 1)
                                  + case when coalesce((t.progress -> 'gear' ->> 'guns')::int, 1) >= 4 then 1 else 0 end
                                from public.falcon_saves t where t.player = who), 0),
    'falcon_flawless', coalesce((select (t.progress ->> 'flawless')::int from public.falcon_saves t where t.player = who), 0),
    -- Home Islands golds only (waves 1 to 12), so Gold Wings still means all 12 home waves.
    'falcon_golds', coalesce((select count(*) from public.falcon_saves t,
                              jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                              where t.player = who and w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold'), 0),
    'falcon_wingmates', coalesce((select (t.progress -> 'gear' ->> 'wingmates')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_bombs', coalesce((select (t.progress ->> 'bombsUsed')::int from public.falcon_saves t where t.player = who), 0),
    -- The Far Islands (this migration).
    'falcon_far_golds', coalesce((select count(*) from public.falcon_saves t,
                                  jsonb_each(case when jsonb_typeof(t.progress -> 'waves') = 'object' then t.progress -> 'waves' else '{}'::jsonb end) w(id, v)
                                  where t.player = who and w.id ~ '^(1[3-9]|[23][0-9]|40)$' and w.v ->> 'medal' = 'gold'), 0),
    'falcon_far_popped', coalesce((select (t.progress ->> 'farPopped')::int from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_16', coalesce((select case when coalesce((t.progress -> 'waves' -> '16' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_20', coalesce((select case when coalesce((t.progress -> 'waves' -> '20' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_24', coalesce((select case when coalesce((t.progress -> 'waves' -> '24' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_28', coalesce((select case when coalesce((t.progress -> 'waves' -> '28' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_32', coalesce((select case when coalesce((t.progress -> 'waves' -> '32' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_36', coalesce((select case when coalesce((t.progress -> 'waves' -> '36' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0),
    'falcon_boss_40', coalesce((select case when coalesce((t.progress -> 'waves' -> '40' ->> 'clears')::int, 0) > 0 then 1 else 0 end from public.falcon_saves t where t.player = who), 0))
$$;

-- ---------------------------------------------------------------------------
-- Achievements (sort after the twelve already there)
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure)
values ('falcon_far_golds'), ('falcon_far_popped'), ('falcon_boss_16'), ('falcon_boss_20'), ('falcon_boss_24'),
       ('falcon_boss_28'), ('falcon_boss_32'), ('falcon_boss_36'), ('falcon_boss_40');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('falcon-octopus', 'falcon', 'Kelp Coast Hero', '🐙', 'falcon_boss_16', 1, 13, 'Beat the Iron Octopus.', 2),
  ('falcon-kite', 'falcon', 'Storm Chaser', '⛈️', 'falcon_boss_20', 1, 14, 'Beat the Storm Kite.', 2),
  ('falcon-walrus', 'falcon', 'Ice Breaker', '🧊', 'falcon_boss_24', 1, 15, 'Beat the Walrus Plough.', 2),
  ('falcon-drill', 'falcon', 'Canyon Cleaner', '🏜️', 'falcon_boss_28', 1, 16, 'Beat the Sand Drill.', 2),
  ('falcon-crane', 'falcon', 'Scrap City Saviour', '🏗️', 'falcon_boss_32', 1, 17, 'Beat the Mega Crane.', 3),
  ('falcon-owl', 'falcon', 'Night Flyer', '🦉', 'falcon_boss_36', 1, 18, 'Beat the Owl-bot.', 3),
  ('falcon-swarm-queen', 'falcon', 'Queen Beater', '👸', 'falcon_boss_40', 1, 19, 'Beat the Swarm Queen.', 3),
  ('falcon-all-waves', 'falcon', 'Every Sky Cleared', '🗺️', 'falcon_waves', 40, 20, 'Clear all 40 waves.', 3),
  ('falcon-far-gold', 'falcon', 'Far Islands Gold', '🥇', 'falcon_far_golds', 10, 21, 'Win a gold medal on 10 Far Islands waves (waves 13 to 40).', 3),
  ('falcon-far-popper', 'falcon', 'Swarm Sweeper', '🤖', 'falcon_far_popped', 1000, 22, 'Pop 1,000 Swarm robots in the Far Islands.', 2);

-- ---------------------------------------------------------------------------
-- Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('falcon-queen', 'falcon', 'Swarm Queen''s Crown', 'Beat the Swarm Queen on wave 40 of Falcon Flight.', 'trophy', 'once', null, 384),
  ('falcon-far-ace', 'falcon', 'Far Islands Ace', 'Win a gold medal on all 28 Far Islands waves (13 to 40) of Falcon Flight.', 'trophy', 'once', null, 385),
  ('falcon-boss-rush', 'falcon', 'Boss Rush Champion', 'Finish Boss Rush in Falcon Flight.', 'trophy', 'once', null, 386);

-- The watcher from 20261217151112_falcon.sql with the three new feats, and Golden Falcon on waves 1 to 12 only. Same signature,
-- same trigger (it keeps pointing at this function name).
create or replace function public.falcon_save_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_p jsonb := '{}'::jsonb;
  now_home integer;
  was_home integer := 0;
  now_far integer;
  was_far integer := 0;
begin
  if tg_op = 'UPDATE' then
    old_p := old.progress;
  end if;
  -- Falcon Flight Trophy: wave 12 cleared.
  if coalesce((new.progress -> 'waves' -> '12' ->> 'clears')::int, 0) > 0
     and coalesce((old_p -> 'waves' -> '12' ->> 'clears')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'falcon-flight', '{}'::jsonb);
  end if;
  -- Golden Falcon: a gold on all 12 Home Islands waves (1 to 12).
  select count(*) into now_home from jsonb_each(case when jsonb_typeof(new.progress -> 'waves') = 'object' then new.progress -> 'waves' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
  if now_home >= 12 then
    select count(*) into was_home from jsonb_each(case when jsonb_typeof(old_p -> 'waves') = 'object' then old_p -> 'waves' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^([1-9]|1[0-2])$' and w.v ->> 'medal' = 'gold';
    if was_home < 12 then
      perform public.award_trophy(new.player, 'golden-falcon', '{}'::jsonb);
    end if;
  end if;
  -- Swarm Queen's Crown: wave 40 cleared.
  if coalesce((new.progress -> 'waves' -> '40' ->> 'clears')::int, 0) > 0
     and coalesce((old_p -> 'waves' -> '40' ->> 'clears')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'falcon-queen', '{}'::jsonb);
  end if;
  -- Far Islands Ace: a gold on all 28 waves, 13 to 40.
  select count(*) into now_far from jsonb_each(case when jsonb_typeof(new.progress -> 'waves') = 'object' then new.progress -> 'waves' else '{}'::jsonb end) w(id, v)
  where w.id ~ '^(1[3-9]|[23][0-9]|40)$' and w.v ->> 'medal' = 'gold';
  if now_far >= 28 then
    select count(*) into was_far from jsonb_each(case when jsonb_typeof(old_p -> 'waves') = 'object' then old_p -> 'waves' else '{}'::jsonb end) w(id, v)
    where w.id ~ '^(1[3-9]|[23][0-9]|40)$' and w.v ->> 'medal' = 'gold';
    if was_far < 28 then
      perform public.award_trophy(new.player, 'falcon-far-ace', '{}'::jsonb);
    end if;
  end if;
  -- Boss Rush Champion: Boss Rush finished at least once.
  if coalesce((new.progress #>> '{modes,rush,finished}')::int, 0) > 0
     and coalesce((old_p #>> '{modes,rush,finished}')::int, 0) = 0 then
    perform public.award_trophy(new.player, 'falcon-boss-rush', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Falcon Flight trophy failed (%)', sqlstate;
  return null;
end;
$$;
