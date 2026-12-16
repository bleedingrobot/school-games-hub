-- Diamond Drop: Burrow Boss (James, 17 Dec 2026; docs/DIAMOND-BOSS-PLAN.md, shared/diamond/bosses.ts). Four boss fights,
-- one at the bottom of each part (Grumble after level 10, Queen Wriggla after cavern 20, Old Bonejaw after bed 30, the
-- Meteor Mole King after asteroid 40), each open for good once that part's last level was ever passed. The boss, its weak
-- spots and the rocks it kicks up all come from the fight's seed and the tick, so the function's replay matches the
-- pupil's screen. The rules live in diamond_players.state (lifetime.bosses: boss id -> wins, best seconds, last counted
-- win date; lifetime.rockBest: the deepest asteroid ever passed).
--
--   1. Levels         diamond_levels may keep boss fights (ids 101 to 104, clear of the digging levels 1 to 40), and a
--                     fight keeps up to 12 Strike! questions (diamond_start took at most 8).
--   2. Achievements   seven, counted by diamond_counts (six new measures, in one marked block).
--   3. Trophies       the Boss trophy (1, 3 and all 4 bosses beaten; config BOSS_CUP_STEPS).
--   4. Trigger        on diamond_players, like the Star Chart's. A trophy that fails never stops a save.
--   5. Way in         lifetime.rockBest from this season's asteroids, so New Season never shuts the Mole King's lair.
--   No back-award: nobody has fought a boss yet.
--   Runs after the Asteroid Mine, Jeweller's Bench and Dig Pets migrations: diamond_counts keeps all their keys (space,
--   jewel, pet), achievement sorts carry on after theirs (50 to 56; pets end at 46), trophy sort 295 (theirs: 289, 291 to
--   293). Their Treat Time level-1 rows still fit the level check. Neither changed diamond_start.

-- ---------------------------------------------------------------------------
-- 1. Levels
-- ---------------------------------------------------------------------------

alter table public.diamond_levels drop constraint if exists diamond_levels_level_check;
alter table public.diamond_levels add constraint diamond_levels_level_check check (level between 1 and 40 or level between 101 and 104);

-- As before (20261102000200_diamond.sql), but a boss fight keeps up to 12 questions.
create or replace function public.diamond_start(
  player uuid, version integer, state jsonb, seed bigint, level integer, boosts text[], starter boolean, questions jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_array_length(questions) not between 1 and 12 then
    raise exception 'Those questions are not right.' using errcode = '22023';
  end if;
  if exists (select 1 from public.diamond_levels l where l.player = diamond_start.player and l.seed = diamond_start.seed) then
    return false;
  end if;
  if not public.diamond_keep(player, version, state) then
    return false;
  end if;
  update public.diamond_levels l set open = false where l.player = diamond_start.player and l.open;
  delete from public.diamond_levels l where l.player = diamond_start.player and not l.open and l.started_at < now() - interval '30 days';
  insert into public.diamond_levels (player, seed, level, boosts, starter, questions, marks)
  values (player, seed, level, boosts, starter, questions,
          (select jsonb_agg(null::boolean) from generate_series(1, jsonb_array_length(questions))));
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('diamond_boss_kinds'), ('diamond_boss_mole'), ('diamond_boss_worm'), ('diamond_boss_dragon'), ('diamond_boss_king'), ('diamond_boss_speed');

-- Wins of one boss in the Boss Hall (0 if none, or the page is broken).
create function public.diamond_boss_wins(state jsonb, boss text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(state #> array['lifetime', 'bosses', boss]) = 'object'
    then public.diamond_whole(state #>> array['lifetime', 'bosses', boss, 'wins']) else 0 end
$$;

-- Bosses beaten at least once.
create function public.diamond_boss_kinds(state jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer from unnest(array['grumble', 'wriggla', 'bonejaw', 'moleKing']) b(id)
  where public.diamond_boss_wins(state, b.id) >= 1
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
  -- ---- Burrow Boss (20261217080706_diamond_boss.sql): keep these six keys together when rebasing ----
  || jsonb_build_object(
    'diamond_boss_kinds', public.diamond_boss_kinds(d.state),
    'diamond_boss_mole', least(1, public.diamond_boss_wins(d.state, 'grumble')),
    'diamond_boss_worm', least(1, public.diamond_boss_wins(d.state, 'wriggla')),
    'diamond_boss_dragon', least(1, public.diamond_boss_wins(d.state, 'bonejaw')),
    'diamond_boss_king', least(1, public.diamond_boss_wins(d.state, 'moleKing')),
    -- Speed Strike: bosses beaten in 60 seconds or less on the clock (90-second fights, 30 seconds left).
    'diamond_boss_speed', (select count(*)::integer from unnest(array['grumble', 'wriggla', 'bonejaw', 'moleKing']) b(id)
      where public.diamond_whole(d.state #>> array['lifetime', 'bosses', b.id, 'best']) between 1 and 60))
  -- ---- end Burrow Boss ----
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-boss-first', 'diamond', 'Boss Beater', '🥊', 'diamond_boss_kinds', 1, 50, 'Beat your first Burrow Boss in Diamond Drop.', 1),
  ('diamond-boss-mole', 'diamond', 'Mole Mauler', '🐹', 'diamond_boss_mole', 1, 51, 'Beat Grumble the Giant Mole, below the Heart Diamond.', 1),
  ('diamond-boss-worm', 'diamond', 'Worm Wrangler', '🪱', 'diamond_boss_worm', 1, 52, 'Beat Queen Wriggla, the cave worm, below the Monster Dig.', 2),
  ('diamond-boss-dragon', 'diamond', 'Dragon Tamer', '🐉', 'diamond_boss_dragon', 1, 53, 'Beat Old Bonejaw, the fossil dragon, below the Fossil Dig.', 2),
  ('diamond-boss-king', 'diamond', 'Mole King Crusher', '👑', 'diamond_boss_king', 1, 54, 'Beat the Meteor Mole King, below the Asteroid Mine.', 3),
  ('diamond-boss-speed', 'diamond', 'Speed Strike', '⚡', 'diamond_boss_speed', 1, 55, 'Beat any Burrow Boss with 30 seconds still on the clock.', 2),
  ('diamond-boss-all', 'diamond', 'All Four Bosses', '🏆', 'diamond_boss_kinds', 4, 56, 'Beat all four Burrow Bosses.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-boss', 'diamond', 'Boss Trophy', 'Beat 1, 3 or all 4 Burrow Bosses in Diamond Drop.', 'trophy', 'steps', null, 295);

-- ---------------------------------------------------------------------------
-- 4. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's Boss Hall has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_boss_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  beaten integer := public.diamond_boss_kinds(state);
  step integer;
begin
  for step in 1..3 loop
    if beaten >= (array[1, 3, 4])[step] then
      perform public.award_trophy(who, 'diamond-boss', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

create function public.diamond_boss_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_boss_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond boss rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_boss_wins(jsonb, text), public.diamond_boss_kinds(jsonb), public.diamond_boss_rewards(uuid, jsonb), public.diamond_boss_after_save()
from public, anon, authenticated;

create trigger diamond_boss_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,bosses}' is not null and new.state #> '{lifetime,bosses}' <> '{}'::jsonb)
execute function public.diamond_boss_after_save();

-- ---------------------------------------------------------------------------
-- 5. Way in: keep how far each pupil has been in the Asteroid Mine, for good
-- ---------------------------------------------------------------------------

update public.diamond_players
set state = jsonb_set(state, '{lifetime,rockBest}', to_jsonb((state #>> '{rocks,deepest}')::integer))
where coalesce(state #>> '{rocks,deepest}', '') ~ '^[1-9][0-9]?$'
  and jsonb_typeof(state -> 'lifetime') = 'object'
  and public.diamond_whole(state #>> '{lifetime,rockBest}') < (state #>> '{rocks,deepest}')::integer;
