-- Diamond Drop: the Rare Bone Book (James, 4 Dec 2026; docs/DIAMOND-RARE-BONES-PLAN.md, shared/diamond/fossils.ts
-- RARE_FINDS). In the fossil beds a go sometimes buries one rare find (8 kinds, the Lily White Bone the rarest at 0.5%).
-- Each find's page lives in diamond_players.state lifetime.finds (count, first date), kept for good.
--
--   1. Achievements   four, counted by diamond_counts (two new measures).
--   2. Trophies       the Rare Bone Book trophy (3, 6 and all 8 kinds; config FIND_CUP_STEPS) and the Lily White Bone picture.
--   3. Trigger        on diamond_players, like the Fossil Museum's. A trophy that fails never stops a save.
--   No back-award: nobody has dug a rare find yet.

-- ---------------------------------------------------------------------------
-- 1. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values ('diamond_find_kinds'), ('diamond_find_lily');

-- Kinds of rare find dug up at least once (only real finds).
create function public.diamond_find_kinds(state jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
  from jsonb_each(case when jsonb_typeof(state #> '{lifetime,finds}') = 'object' then state #> '{lifetime,finds}' else '{}' end) p
  where p.key in ('moaEgg', 'footprint', 'trilobite', 'amberMosquito', 'raptorClaw', 'pteroSkull', 'crystalFern', 'lilyWhite')
    and jsonb_typeof(p.value) = 'object' and coalesce(p.value ->> 'count', '') ~ '^[0-9]+$' and (p.value ->> 'count')::integer >= 1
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
    'diamond_find_lily', case when coalesce(d.state #>> '{lifetime,finds,lilyWhite,count}', '') ~ '^[0-9]+$' then (d.state #>> '{lifetime,finds,lilyWhite,count}')::integer else 0 end)
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-find-first', 'diamond', 'Lucky Dig', '🥚', 'diamond_find_kinds', 1, 26, 'Dig up your first rare find in the Fossil Dig.', 1),
  ('diamond-find-hunter', 'diamond', 'Rare Bone Hunter: 4 finds', '🔍', 'diamond_find_kinds', 4, 27, 'Dig up 4 different rare finds for the Rare Bone Book.', 2),
  ('diamond-find-book', 'diamond', 'Full Rare Bone Book: all 8', '📕', 'diamond_find_kinds', 8, 28, 'Dig up all 8 rare finds for the Rare Bone Book.', 3),
  ('diamond-find-lily', 'diamond', 'Lily White Finder', '🤍', 'diamond_find_lily', 1, 29, 'Dig up the Lily White Bone, the rarest find (1 in 200 goes in the deepest beds).', 3);

-- ---------------------------------------------------------------------------
-- 2. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-find-book', 'diamond', 'Rare Bone Book Trophy', 'Dig up 3, 6 or all 8 rare finds in the Diamond Drop Fossil Dig.', 'trophy', 'steps', null, 287),
  ('diamond-find-lily', 'diamond', 'The Lily White Bone', 'Dig up the Lily White Bone in Diamond Drop.', 'picture', 'once', null, 288);

-- ---------------------------------------------------------------------------
-- 3. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's Rare Bone Book has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_find_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  kinds integer := public.diamond_find_kinds(state);
  step integer;
begin
  for step in 1..3 loop
    if kinds >= (array[3, 6, 8])[step] then
      perform public.award_trophy(who, 'diamond-find-book', jsonb_build_object('step', step));
    end if;
  end loop;
  if coalesce(state #>> '{lifetime,finds,lilyWhite,count}', '') ~ '^[1-9][0-9]*$' then
    perform public.award_trophy(who, 'diamond-find-lily');
  end if;
end;
$$;

create function public.diamond_find_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_find_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond rare find rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_find_kinds(jsonb), public.diamond_find_rewards(uuid, jsonb), public.diamond_find_after_save()
from public, anon, authenticated;

create trigger diamond_find_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,finds}' is not null and new.state #> '{lifetime,finds}' <> '{}'::jsonb)
execute function public.diamond_find_after_save();
