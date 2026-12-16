-- Diamond Drop: Dig Pets (James, 17 Dec 2026; docs/DIAMOND-PET-PLAN.md, shared/diamond/pets.ts). Once a pupil has passed
-- level 5 a Pet Egg appears; they hatch a kiwi, tuatara, weta or little blue penguin that rides on the claw and grows
-- from pet XP (goes, and a daily Treat Time of 5 ladder questions marked by the diamond function). Everything lives in
-- diamond_players.state: lifetime.pets (kind -> { xp, hatched }), lifetime.treatDays, petActive, petXpDay { date, xp },
-- treatDate, treatSeed and petGo. Treat Time's questions are kept in diamond_levels like a level's (as level 1, with
-- no boosts), so nothing new is needed there: no table, column or check changes.
--
--   1. Achievements   five, counted by diamond_counts (three new measures). Pet levels from XP: 100, 250, 500, 900
--                     (config PET_LEVEL_XP).
--   2. Trophies       the Dig Pet trophy: bronze a pet at level 3, silver a pet at level 5, gold two pets at level 5.
--   3. Trigger        on diamond_players, like the Rare Bone Book's. A trophy that fails never stops a save.
--   No back-award: nobody has a pet yet.
-- Runs after the Asteroid Mine's (20261217071618_diamond_asteroid.sql) and the Jeweller's Bench's
-- (20261217073317_diamond_jeweller.sql) migrations: diamond_counts keeps their space and jewel measures, achievement
-- sorts carry on after theirs (42 to 46), and the trophy sort after theirs (293). Treat Time's level-1 rows fit the
-- Asteroid Mine's level check (1 to 40).

-- ---------------------------------------------------------------------------
-- 1. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values ('diamond_pet_count'), ('diamond_pet_level'), ('diamond_pet_treats');

-- Each real hatched pet and its level (1 to 5) from its XP.
create function public.diamond_pet_levels(state jsonb)
returns table (kind text, level integer)
language sql
immutable
set search_path = ''
as $$
  select p.key,
    case when (p.value ->> 'xp')::integer >= 900 then 5 when (p.value ->> 'xp')::integer >= 500 then 4
         when (p.value ->> 'xp')::integer >= 250 then 3 when (p.value ->> 'xp')::integer >= 100 then 2 else 1 end
  from jsonb_each(case when jsonb_typeof(state #> '{lifetime,pets}') = 'object' then state #> '{lifetime,pets}' else '{}' end) p
  where p.key in ('kiwi', 'tuatara', 'weta', 'penguin')
    and jsonb_typeof(p.value) = 'object' and coalesce(p.value ->> 'xp', '') ~ '^[0-9]{1,9}$'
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
    'diamond_jewel_crown', (select count(*) from public.diamond_jewel_case(d.state) j where j.piece = 'heart-diamond-crown'),
    'diamond_pet_count', (select count(*) from public.diamond_pet_levels(d.state)),
    'diamond_pet_level', (select coalesce(max(p.level), 0) from public.diamond_pet_levels(d.state) p),
    'diamond_pet_treats', case when coalesce(d.state #>> '{lifetime,treatDays}', '') ~ '^[0-9]+$' then (d.state #>> '{lifetime,treatDays}')::integer else 0 end)
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-pet-hatched', 'diamond', 'Hatched!', '🥚', 'diamond_pet_count', 1, 42, 'Pass level 5, then hatch your first Dig Pet from the Pet Egg.', 1),
  ('diamond-pet-friends', 'diamond', 'Best Friends: pet level 3', '🤝', 'diamond_pet_level', 3, 43, 'Grow a Dig Pet to level 3 by playing goes and Treat Time.', 2),
  ('diamond-pet-super', 'diamond', 'Super Pet: pet level 5', '🌟', 'diamond_pet_level', 5, 44, 'Grow a Dig Pet all the way to level 5.', 3),
  ('diamond-pet-two', 'diamond', 'Two Pets', '🐾', 'diamond_pet_count', 2, 45, 'Hatch a second Dig Pet (its egg comes when your first pet reaches level 5).', 3),
  ('diamond-pet-treats', 'diamond', 'Treat Time: 10 days', '🍪', 'diamond_pet_treats', 10, 46, 'Play Treat Time with your Dig Pet on 10 different days.', 2);

-- ---------------------------------------------------------------------------
-- 2. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-pet', 'diamond', 'Dig Pet Trophy', 'Grow a Diamond Drop Dig Pet to level 3, then level 5, then two pets to level 5.', 'trophy', 'steps', null, 293);

-- ---------------------------------------------------------------------------
-- 3. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's pets have earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_pet_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  best integer := (select coalesce(max(p.level), 0) from public.diamond_pet_levels(state) p);
  tops integer := (select count(*) from public.diamond_pet_levels(state) p where p.level >= 5);
begin
  if best >= 3 then
    perform public.award_trophy(who, 'diamond-pet', jsonb_build_object('step', 1));
  end if;
  if best >= 5 then
    perform public.award_trophy(who, 'diamond-pet', jsonb_build_object('step', 2));
  end if;
  if tops >= 2 then
    perform public.award_trophy(who, 'diamond-pet', jsonb_build_object('step', 3));
  end if;
end;
$$;

create function public.diamond_pet_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_pet_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond pet rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_pet_levels(jsonb), public.diamond_pet_rewards(uuid, jsonb), public.diamond_pet_after_save()
from public, anon, authenticated;

create trigger diamond_pet_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,pets}' is not null and new.state #> '{lifetime,pets}' <> '{}'::jsonb)
execute function public.diamond_pet_after_save();
