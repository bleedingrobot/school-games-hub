-- Diamond Drop: the Jeweller's Bench (James, 17 Dec 2026; docs/DIAMOND-JEWELLER-PLAN.md, shared/diamond/jeweller.ts).
-- Every gem banked also drops into the Gem Pouch; the bench makes 16 pieces from pouch gems and coins, each polished with
-- 3 ladder questions (0 to 3 sparkles). Everything lives in diamond_players.state: lifetime.pouch (gem id -> count),
-- lifetime.jewels (piece id -> sparkles, date, polishes), jewelWorn, and polish (the open Polish! round, whose questions
-- the diamond function keeps to itself, like diamond_levels' questions). No new table: pupils still can't read the state.
--
--   1. Achievements   five, counted by diamond_counts (three new measures).
--   2. Trophies       the Jewel Case trophy (4, 10 and all 16 pieces; jeweller.ts JEWEL_CUP_STEPS).
--   3. Trigger        on diamond_players, like the Rare Bone Book's. A trophy that fails never stops a save.
--   No back-award: nobody has made a piece yet. New Season (diamond_season) keeps lifetime and jewelWorn as they are.
-- Runs after the Asteroid Mine's migration (20261217071618_diamond_asteroid.sql): diamond_counts keeps its five space
-- measures, achievement sorts carry on from its 36 (37 to 41), and the trophy sorts after its 289 and 291 (292).

-- ---------------------------------------------------------------------------
-- 1. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values ('diamond_jewel_kinds'), ('diamond_jewel_sparkle'), ('diamond_jewel_crown');

-- The Jewel Case: only real pieces, each with its sparkles (anything odd counts as 0 sparkles).
create function public.diamond_jewel_case(state jsonb)
returns table (piece text, sparkles integer)
language sql
immutable
set search_path = ''
as $$
  select p.key, case when coalesce(p.value ->> 'sparkles', '') ~ '^[0-3]$' then (p.value ->> 'sparkles')::integer else 0 end
  from jsonb_each(case when jsonb_typeof(state #> '{lifetime,jewels}') = 'object' then state #> '{lifetime,jewels}' else '{}' end) p
  where p.key in ('quartz-ring', 'jade-bangle', 'amethyst-earrings', 'topaz-brooch', 'emerald-pendant', 'sapphire-bracelet', 'ruby-ring', 'fire-opal-hairpin', 'star-sapphire-medal', 'rainbow-necklace', 'pounamu-toki', 'monster-charm', 'amber-fossil-locket', 'meteorite-cufflinks', 'rare-gem-tiara', 'heart-diamond-crown')
    and jsonb_typeof(p.value) = 'object'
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
    'diamond_space_stars', least(30, public.diamond_whole(d.state #>> '{lifetime,rockStars}')),
    'diamond_jewel_kinds', (select count(*) from public.diamond_jewel_case(d.state)),
    'diamond_jewel_sparkle', (select count(*) from public.diamond_jewel_case(d.state) j where j.sparkles >= 3),
    'diamond_jewel_crown', (select count(*) from public.diamond_jewel_case(d.state) j where j.piece = 'heart-diamond-crown'))
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-jewel-first', 'diamond', 'First Jewel', '💍', 'diamond_jewel_kinds', 1, 37, 'Make your first piece of jewellery at the Jeweller’s Bench in Diamond Drop.', 1),
  ('diamond-jewel-five', 'diamond', 'Five Jewels', '📿', 'diamond_jewel_kinds', 5, 38, 'Make 5 different pieces at the Jeweller’s Bench.', 2),
  ('diamond-jewel-sparkle', 'diamond', 'Sparkle Master', '✨', 'diamond_jewel_sparkle', 1, 39, 'Polish a piece of jewellery to 3 sparkles.', 2),
  ('diamond-jewel-royal', 'diamond', 'Royal Collection: all 16', '🏰', 'diamond_jewel_kinds', 16, 40, 'Make all 16 pieces for your Jewel Case.', 3),
  ('diamond-jewel-crown', 'diamond', 'Crowned', '👑', 'diamond_jewel_crown', 1, 41, 'Make the Heart Diamond Crown at the Jeweller’s Bench.', 3);

-- ---------------------------------------------------------------------------
-- 2. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-jewel-case', 'diamond', 'Jewel Case Trophy', 'Make 4, 10 or all 16 pieces at the Diamond Drop Jeweller’s Bench.', 'trophy', 'steps', null, 292);

-- ---------------------------------------------------------------------------
-- 3. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's Jewel Case has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_jewel_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  pieces integer := (select count(*)::integer from public.diamond_jewel_case(state));
  step integer;
begin
  for step in 1..3 loop
    if pieces >= (array[4, 10, 16])[step] then
      perform public.award_trophy(who, 'diamond-jewel-case', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

create function public.diamond_jewel_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_jewel_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond jewel rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_jewel_case(jsonb), public.diamond_jewel_rewards(uuid, jsonb), public.diamond_jewel_after_save()
from public, anon, authenticated;

create trigger diamond_jewel_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,jewels}' is not null and new.state #> '{lifetime,jewels}' <> '{}'::jsonb)
execute function public.diamond_jewel_after_save();
