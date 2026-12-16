-- Diamond Drop: the Asteroid Mine (James, 17 Dec 2026; docs/DIAMOND-ASTEROID-PLAN.md, shared/diamond/space.ts). Ten
-- asteroid levels (31 to 40) below the Fossil Dig, open for good once a pupil passes the last fossil bed. Things move
-- (drift, orbit rings, meteor showers, a black hole's pull), all from the level's seed and the tick, so the function's
-- replay matches the pupil's screen. The rules live in diamond_players.state (rocks: this season's asteroids;
-- lifetime.space: the Star Chart, find id -> count and first date; lifetime.shootingStars; lifetime.dodges;
-- lifetime.rockStars; lifetime.bedBest).
--
--   1. Levels         diamond_levels may keep asteroid levels (31 to 40) and the Tractor Beam and Star Scanner boosts.
--   2. Achievements   seven, counted by diamond_counts (five new measures).
--   3. Trophies       the Star Chart trophy (4, 8 and all 12 kinds; config STAR_CHART_CUP_STEPS) and the Full Star Chart picture.
--   4. Trigger        on diamond_players, like the Fossil Museum's. A trophy that fails never stops a save.
--   5. Way in         lifetime.bedBest from this season's beds, so New Season never shuts the Asteroid Mine again.
--   No back-award: nobody has been to the Asteroid Mine yet.

-- ---------------------------------------------------------------------------
-- 1. Levels
-- ---------------------------------------------------------------------------

alter table public.diamond_levels drop constraint if exists diamond_levels_level_check;
alter table public.diamond_levels add constraint diamond_levels_level_check check (level between 1 and 40);

alter table public.diamond_levels drop constraint if exists diamond_levels_boosts_check;
alter table public.diamond_levels add constraint diamond_levels_boosts_check
  check (boosts <@ array['strongWinch', 'luckyCharm', 'extraTime', 'rockBlaster', 'monsterLure', 'monsterNet', 'fossilBrush', 'digMap', 'tractorBeam', 'starScanner']);

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('diamond_space_kinds'), ('diamond_space_shooting'), ('diamond_space_heart'), ('diamond_space_dodger'), ('diamond_space_stars');

-- Kinds of space find in the Star Chart (only the 12 real finds, brought up at least once).
create function public.diamond_space_kinds(state jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
  from jsonb_each(case when jsonb_typeof(state #> '{lifetime,space}') = 'object' then state #> '{lifetime,space}' else '{}' end) p
  where p.key in ('ironMeteorite', 'moonGlass', 'stardust', 'cometIce', 'marsRock', 'pallasite', 'ringShard', 'spaceCrystal',
                  'nebulaOpal', 'blackHolePearl', 'sunFragment', 'starHeart')
    and jsonb_typeof(p.value) = 'object' and coalesce(p.value ->> 'count', '') ~ '^[0-9]+$' and (p.value ->> 'count')::integer >= 1
$$;

-- A whole number kept in the save, or 0.
create function public.diamond_whole(v text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(v, '') ~ '^[0-9]{1,9}$' then v::integer else 0 end
$$;

create or replace function public.diamond_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'diamond_gems', coalesce((d.state #>> '{lifetime,gems}')::integer, 0),
    'diamond_grips', coalesce((d.state #>> '{lifetime,grips}')::integer, 0),
    'diamond_level', coalesce((d.state #>> '{lifetime,bestLevel}')::integer, 0),
    'diamond_kinds', (select count(*) from jsonb_array_elements_text(coalesce(d.state #> '{lifetime,kinds}', '[]')) k where k <> 'heartDiamond'),
    'diamond_found', coalesce((d.state #>> '{lifetime,found}')::integer, 0),
    'diamond_stars', coalesce((d.state #>> '{lifetime,bestStars}')::integer, 0),
    'diamond_rare_kinds', public.diamond_rare_kinds(d.state),
    'diamond_rare_total', (select coalesce(sum((p.value ->> 'count')::integer), 0) from jsonb_each(public.diamond_rare_book(d.state)) p),
    'diamond_phoenix', coalesce((d.state #>> '{lifetime,rare,phoenixGem,count}')::integer, 0),
    'diamond_monster_kinds', public.diamond_monster_kinds(d.state),
    'diamond_monster_total', (select coalesce(sum((p.value ->> 'count')::integer), 0) from jsonb_each(public.diamond_monster_book(d.state)) p),
    'diamond_monster_shiny', (select count(*) from jsonb_each(public.diamond_monster_book(d.state)) p where coalesce(p.value ->> 'shiny', '') ~ '^[1-9][0-9]*$'),
    'diamond_monster_giant', (select count(*) from jsonb_object_keys(public.diamond_monster_book(d.state)) k
      where k in ('dozepebble-1', 'dozepebble-2', 'napsea-1', 'napsea-2', 'blinkberg-1', 'blinkberg-2')),
    'diamond_monster_ultra', (select count(*) from jsonb_object_keys(public.diamond_monster_book(d.state)) k
      where k in ('infinitail-1', 'primerald-1', 'equalizard-1')),
    'diamond_fossil_bones', (select count(*) from public.diamond_fossil_museum(d.state)),
    'diamond_fossil_skeletons', public.diamond_fossil_skeletons(d.state),
    'diamond_fossil_half', (select count(*) from (
      select m.skeleton from public.diamond_fossil_museum(d.state) m group by m.skeleton, m.bones having 2 * count(distinct m.bone) >= m.bones
    ) half),
    'diamond_fossil_ammonite', case when coalesce(d.state #>> '{lifetime,ammonites}', '') ~ '^[0-9]+$' then (d.state #>> '{lifetime,ammonites}')::integer else 0 end,
    'diamond_fossil_megalodon', (select count(*) from public.diamond_fossil_museum(d.state) m where m.skeleton = 'megalodon'),
    'diamond_find_kinds', public.diamond_find_kinds(d.state),
    'diamond_find_lily', case when coalesce(d.state #>> '{lifetime,finds,lilyWhite,count}', '') ~ '^[0-9]+$' then (d.state #>> '{lifetime,finds,lilyWhite,count}')::integer else 0 end,
    'diamond_space_kinds', public.diamond_space_kinds(d.state),
    'diamond_space_shooting', public.diamond_whole(d.state #>> '{lifetime,shootingStars}'),
    'diamond_space_heart', public.diamond_whole(d.state #>> '{lifetime,space,starHeart,count}'),
    'diamond_space_dodger', public.diamond_whole(d.state #>> '{lifetime,dodges}'),
    'diamond_space_stars', least(30, public.diamond_whole(d.state #>> '{lifetime,rockStars}')))
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-space-first', 'diamond', 'First Meteorite', '☄️', 'diamond_space_kinds', 1, 30, 'Bring up your first space find in the Asteroid Mine.', 1),
  ('diamond-space-half', 'diamond', 'Half the Chart: 6 kinds', '🔭', 'diamond_space_kinds', 6, 31, 'Find 6 different space finds for the Star Chart.', 2),
  ('diamond-space-chart', 'diamond', 'Full Star Chart: all 12', '🌌', 'diamond_space_kinds', 12, 32, 'Find all 12 space finds for the Star Chart.', 3),
  ('diamond-space-shooting', 'diamond', 'Shooting Star', '🌠', 'diamond_space_shooting', 1, 33, 'Catch a Shooting Star in the Asteroid Mine (1 in 80 find spots).', 2),
  ('diamond-space-heart', 'diamond', 'Star Heart', '💫', 'diamond_space_heart', 1, 34, 'Bring up the Star Heart from the deepest asteroid.', 3),
  ('diamond-space-dodger', 'diamond', 'Shower Dodger', '🛡️', 'diamond_space_dodger', 1, 35, 'Pass a meteor shower level in the Asteroid Mine without one empty drop.', 2),
  ('diamond-space-ace', 'diamond', 'Space Ace: all 30 stars', '🚀', 'diamond_space_stars', 30, 36, 'Get 3 stars on all 10 asteroid levels.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-star-chart', 'diamond', 'Star Chart Trophy', 'Find 4, 8 or all 12 kinds of space find in the Diamond Drop Asteroid Mine.', 'trophy', 'steps', null, 289),
  ('diamond-star-chart-full', 'diamond', 'Full Star Chart', 'Find every space find for the Star Chart in Diamond Drop.', 'picture', 'once', null, 291);

-- ---------------------------------------------------------------------------
-- 4. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's Star Chart has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_space_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  kinds integer := public.diamond_space_kinds(state);
  step integer;
begin
  for step in 1..3 loop
    if kinds >= (array[4, 8, 12])[step] then
      perform public.award_trophy(who, 'diamond-star-chart', jsonb_build_object('step', step));
    end if;
  end loop;
  if kinds >= 12 then
    perform public.award_trophy(who, 'diamond-star-chart-full');
  end if;
end;
$$;

create function public.diamond_space_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_space_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond star chart rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_space_kinds(jsonb), public.diamond_whole(text), public.diamond_space_rewards(uuid, jsonb), public.diamond_space_after_save()
from public, anon, authenticated;

create trigger diamond_space_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,space}' is not null and new.state #> '{lifetime,space}' <> '{}'::jsonb)
execute function public.diamond_space_after_save();

-- ---------------------------------------------------------------------------
-- 5. Way in: keep how deep each pupil has been in the fossil beds, for good
-- ---------------------------------------------------------------------------

update public.diamond_players
set state = jsonb_set(state, '{lifetime,bedBest}', to_jsonb((state #>> '{beds,deepest}')::integer))
where coalesce(state #>> '{beds,deepest}', '') ~ '^[1-9][0-9]?$'
  and jsonb_typeof(state -> 'lifetime') = 'object'
  and public.diamond_whole(state #>> '{lifetime,bedBest}') < (state #>> '{beds,deepest}')::integer;
