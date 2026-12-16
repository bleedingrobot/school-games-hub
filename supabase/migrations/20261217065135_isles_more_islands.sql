-- Sky Isles: more islands (docs/plans/isles-expansions/PLAN.md, James 16 Dec 2026).
--
-- Finishing an island's landmark lets a pupil pick a new island (Frost Isle, Sunny Shores ...) and sail there; the
-- islands they leave are kept inside the island jsonb (`theme`, `away`, shared/isles/engine.ts), so this season's
-- islands go with New Season like today. The islands a pupil has reached are kept for good in the new `unlocked`
-- column, so next season they can start on any of them.
--
-- 1. isles_islands.unlocked (themes, never 'sky'), and room for up to nine islands in the island jsonb.
-- 2. isles_load also gives `unlocked`.
-- 3. record_isles_sail: keeps the island after sailing and the islands reached, only at the expected version.
--
-- Depends on 20261104000100_isles.sql.

alter table public.isles_islands add column unlocked text[] not null default '{}'
  check (unlocked <@ array['frost', 'shore', 'ember', 'ngahere', 'matariki', 'oasis', 'coral', 'candy']::text[]);

alter table public.isles_islands drop constraint isles_islands_island_check;
alter table public.isles_islands add constraint isles_islands_island_check
  check (island is null or (jsonb_typeof(island) = 'object' and pg_column_size(island) < 60000));

create or replace function public.isles_load(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'saved', (select jsonb_build_object('seed', i.seed, 'season', i.season, 'version', i.version, 'day', i.day, 'island', i.island,
                'guideDone', i.guide_done, 'keeper', i.keeper, 'name', i.name, 'unlocked', to_jsonb(i.unlocked))
              from public.isles_islands i where i.player = isles_load.player),
    'classMiddle', coalesce((
      select percentile_disc(0.5) within group (order by jsonb_array_length(o.island -> 'spots'))
      from public.isles_islands o join public.class_members m on m.student_id = o.player
      where m.class_id = public.current_class_of(isles_load.player) and o.island is not null), 0),
    'openRace', (select public.isles_race_json(r) from public.isles_races r where r.player = isles_load.player and r.status = 'open'),
    'racesThisSeason', (select count(*) from public.isles_races r join public.isles_islands i on i.player = r.player
                        where r.player = isles_load.player and r.status = 'done' and r.season = i.season),
    'post', coalesce((
      select jsonb_agg(jsonb_build_object('id', o.id, 'from', o.from_player, 'fromName', coalesce(p.display_name, 'A classmate'), 'kind', o.kind,
          'gift', o.gift, 'homeWin', o.home_win, 'coins', o.coins) order by o.id)
      from (select * from public.isles_post o where o.to_player = isles_load.player and not o.opened order by o.id limit 50) o
      left join public.profiles p on p.id = o.from_player), '[]'::jsonb))
$$;

create function public.record_isles_sail(player uuid, expected_version integer, island jsonb, day integer, unlocked text[])
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(island) <> 'object' then
    raise exception 'That island is not right.' using errcode = '22023';
  end if;
  update public.isles_islands i set
    island = record_isles_sail.island, day = record_isles_sail.day, version = i.version + 1,
    unlocked = (select coalesce(array_agg(distinct u), '{}') from unnest(i.unlocked || record_isles_sail.unlocked) u),
    updated_at = now()
  where i.player = record_isles_sail.player and i.version = expected_version and i.island is not null;
  return found;
end;
$$;

revoke execute on function public.record_isles_sail(uuid, integer, jsonb, integer, text[]) from public, anon, authenticated;
grant execute on function public.record_isles_sail(uuid, integer, jsonb, integer, text[]) to service_role;

-- ---------------------------------------------------------------------------
-- 4. New Season keeps every island for good (James, 17 Dec 2026 NZ, question card "Keep islands for good").
-- ---------------------------------------------------------------------------
-- A New Season now only fills the Hall of the Skies: the islands, their names and keepers stay. So the Hall stays a fair
-- race, it ranks the worth each pupil ADDED this season (all their islands together), and an island goes in for a lit
-- landmark only when a landmark was finished this season. The turns, questions, races and news still go, and Sky Races
-- won start again at 0.

alter table public.isles_islands add column worth_start integer not null default 0;
alter table public.isles_islands add column lit_count integer not null default 0;
-- Turns played before this season (the island's `turn` keeps counting now), so "played a turn this season" still works.
alter table public.isles_islands add column turn_start integer not null default 0;

-- Every island the pupil has (the one they're on and the ones in `away`), added up.
create function public.isles_total_worth(island jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when island is null then 0 else
    public.isles_worth(island) + coalesce((select sum(public.isles_worth(a.value)) from jsonb_each(coalesce(island -> 'away', '{}'::jsonb)) a), 0)::integer
  end
$$;

-- How many of the pupil's islands have their landmark finished (all 4 stages).
create function public.isles_lit_count(island jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when island is null then 0 else
    (case when coalesce((island ->> 'lighthouse')::integer, 0) >= 4 then 1 else 0 end)
    + coalesce((select count(*) from jsonb_each(coalesce(island -> 'away', '{}'::jsonb)) a where coalesce((a.value ->> 'lighthouse')::integer, 0) >= 4), 0)::integer
  end
$$;

create or replace function public.isles_season(players uuid[])
returns void
language sql
set search_path = ''
as $$
  with a as (delete from public.isles_turns where player = any (players)),
  b as (delete from public.isles_questions where player = any (players)),
  c as (delete from public.isles_races where player = any (players)),
  -- The news goes; the post stays.
  d as (delete from public.isles_news where player = any (players)),
  -- The Hall of the Skies: each class's top 3 by worth added this season, and every landmark finished this season.
  -- Only islands that played a turn this season count.
  ranked as (
    select i.player, public.current_class_of(i.player) as class_id, i.name, i.keeper,
           greatest(0, public.isles_total_worth(i.island) - i.worth_start) as worth,
           public.isles_lit_count(i.island) > i.lit_count as lit
    from public.isles_islands i
    where i.player = any (players) and i.island is not null
      and coalesce((i.island ->> 'turn')::integer, 0) > i.turn_start
  ),
  placed as (
    select r.*, row_number() over (partition by r.class_id order by r.worth desc, r.player) as place
    from ranked r where r.class_id is not null
  ),
  h as (
    insert into public.isles_hall (player, class_id, island_name, keeper, worth, place, lit)
    select p.player, p.class_id, p.name, p.keeper, p.worth, case when p.place <= 3 then p.place end, p.lit
    from placed p where p.place <= 3 or p.lit
  )
  update public.isles_islands i set
    island = case when i.island is null then null else jsonb_set(i.island, '{racesWon}', '0'::jsonb) end,
    worth_start = public.isles_total_worth(i.island),
    lit_count = public.isles_lit_count(i.island),
    turn_start = coalesce((i.island ->> 'turn')::integer, 0),
    season = i.season + 1, version = i.version + 1, updated_at = now()
  where i.player = any (players)
$$;

-- The Hall's trophy names the season that ended: the island now stays, so that is always one less than the row's number.
create or replace function public.isles_hall_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  island_no integer;
begin
  if new.place is null then
    return null;
  end if;
  select i.season - 1 into island_no from public.isles_islands i where i.player = new.player;
  island_no := greatest(coalesce(island_no, 1), 1);
  perform public.award_trophy(new.player, 'isles-keeper', jsonb_build_object('island', island_no, 'place', new.place), island_no);
  return null;
exception when others then
  raise warning 'a Sky Isles trophy failed (%)', sqlstate;
  return null;
end;
$$;

revoke execute on function public.isles_total_worth(jsonb), public.isles_lit_count(jsonb) from public, anon, authenticated;
