-- Diamond Drop: the Fossil Dig (James, 4 Dec 2026; docs/DIAMOND-FOSSILS-PLAN.md, shared/diamond/fossils.ts). Ten fossil
-- beds (levels 21 to 30) below the Monster Dig, open for good once a pupil passes the last cavern. Every bone is a
-- fraction of one of 12 skeletons. The rules and the Fossil Museum live in diamond_players.state (beds: this season's
-- beds; lifetime.fossils: each bone's count, first date and Fit the bone mark; lifetime.ammonites; lifetime.caveBest).
--
--   1. Levels         diamond_levels may keep beds (21 to 30) and the Fossil Brush and Dig Map boosts.
--   2. Achievements   seven, counted by diamond_counts (five new measures).
--   3. Trophies       the Fossil Museum trophy (3, 8 and all 12 skeletons; config FOSSIL_CUP_STEPS) and the Full Museum picture.
--   4. Trigger        on diamond_players, like the Monster Book's. A trophy that fails never stops a save.
--   5. School year    the diamond function reads year_level_of() for the Fit the bone questions (server only).
--   6. Way in         lifetime.caveBest from this season's caverns, so New Season never shuts the Fossil Dig again.
--   No back-award: nobody has dug a fossil yet.

-- ---------------------------------------------------------------------------
-- 1. Levels
-- ---------------------------------------------------------------------------

alter table public.diamond_levels drop constraint if exists diamond_levels_level_check;
alter table public.diamond_levels add constraint diamond_levels_level_check check (level between 1 and 30);

alter table public.diamond_levels drop constraint if exists diamond_levels_boosts_check;
alter table public.diamond_levels add constraint diamond_levels_boosts_check
  check (boosts <@ array['strongWinch', 'luckyCharm', 'extraTime', 'rockBlaster', 'monsterLure', 'monsterNet', 'fossilBrush', 'digMap']);

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('diamond_fossil_bones'), ('diamond_fossil_skeletons'), ('diamond_fossil_half'), ('diamond_fossil_ammonite'), ('diamond_fossil_megalodon');

-- The Museum's bones: only real bones ("<skeleton>-<n>", n within the skeleton) found at least once.
create function public.diamond_fossil_museum(state jsonb)
returns table (skeleton text, bone integer, bones integer)
language sql
immutable
set search_path = ''
as $$
  select s.id, (regexp_match(p.key, '-([0-9]+)$'))[1]::integer, s.bones
  from jsonb_each(case when jsonb_typeof(state #> '{lifetime,fossils}') = 'object' then state #> '{lifetime,fossils}' else '{}' end) p
  join (values ('moa', 2), ('haast', 3), ('kumimanu', 4), ('triceratops', 4), ('stegosaurus', 5), ('sabretooth', 5),
               ('mosasaur', 6), ('plesiosaur', 6), ('mammoth', 8), ('trex', 8), ('brachiosaurus', 10), ('megalodon', 12)) s(id, bones)
    on p.key ~ ('^' || s.id || '-[0-9]+$')
  where jsonb_typeof(p.value) = 'object' and coalesce(p.value ->> 'count', '') ~ '^[0-9]+$' and (p.value ->> 'count')::integer >= 1
    and (regexp_match(p.key, '-([0-9]+)$'))[1]::integer between 1 and s.bones
$$;

-- Whole skeletons: every bone found.
create function public.diamond_fossil_skeletons(state jsonb)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer from (
    select m.skeleton from public.diamond_fossil_museum(state) m group by m.skeleton, m.bones having count(distinct m.bone) = m.bones
  ) whole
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
    'diamond_fossil_megalodon', (select count(*) from public.diamond_fossil_museum(d.state) m where m.skeleton = 'megalodon'))
  from public.diamond_players d where d.player = who
$$;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('diamond-fossil-first', 'diamond', 'First Fossil', '🦴', 'diamond_fossil_bones', 1, 19, 'Dig up your first fossil bone in the Fossil Dig.', 1),
  ('diamond-fossil-half', 'diamond', 'Half a Dino', '🦕', 'diamond_fossil_half', 1, 20, 'Find half the bones of any skeleton in the Fossil Dig.', 1),
  ('diamond-fossil-whole', 'diamond', 'Whole Skeleton', '🦖', 'diamond_fossil_skeletons', 1, 21, 'Find every bone of a skeleton in the Fossil Dig.', 2),
  ('diamond-fossil-five', 'diamond', 'Five Skeletons', '🏛️', 'diamond_fossil_skeletons', 5, 22, 'Finish 5 skeletons in the Fossil Museum.', 2),
  ('diamond-fossil-ammonite', 'diamond', 'Golden Ammonite', '🐚', 'diamond_fossil_ammonite', 1, 23, 'Dig up a Golden Ammonite (1 in 80 fossils).', 2),
  ('diamond-fossil-megalodon', 'diamond', 'Megalodon!', '🦈', 'diamond_fossil_megalodon', 1, 24, 'Bring up a Megalodon bone from the deepest fossil bed.', 3),
  ('diamond-fossil-museum', 'diamond', 'Full Museum: all 12', '🏆', 'diamond_fossil_skeletons', 12, 25, 'Finish all 12 skeletons in the Fossil Museum.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('diamond-fossil-museum', 'diamond', 'Fossil Museum Trophy', 'Finish 3, 8 or all 12 skeletons in the Diamond Drop Fossil Dig.', 'trophy', 'steps', null, 285),
  ('diamond-fossil-full', 'diamond', 'Full Fossil Museum', 'Finish every skeleton in the Fossil Museum in Diamond Drop.', 'picture', 'once', null, 286);

-- ---------------------------------------------------------------------------
-- 4. Giving them
-- ---------------------------------------------------------------------------

-- What a pupil's Museum has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.diamond_fossil_rewards(who uuid, state jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  whole integer := public.diamond_fossil_skeletons(state);
  step integer;
begin
  for step in 1..3 loop
    if whole >= (array[3, 8, 12])[step] then
      perform public.award_trophy(who, 'diamond-fossil-museum', jsonb_build_object('step', step));
    end if;
  end loop;
  if whole >= 12 then
    perform public.award_trophy(who, 'diamond-fossil-full');
  end if;
end;
$$;

create function public.diamond_fossil_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.diamond_fossil_rewards(new.player, new.state);
  exception when others then
    raise warning 'diamond fossil rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.diamond_fossil_museum(jsonb), public.diamond_fossil_skeletons(jsonb),
  public.diamond_fossil_rewards(uuid, jsonb),
  public.diamond_fossil_after_save()
from public, anon, authenticated;

create trigger diamond_fossil_rewards after insert or update of state on public.diamond_players
for each row when (new.state #> '{lifetime,fossils}' is not null and new.state #> '{lifetime,fossils}' <> '{}'::jsonb)
execute function public.diamond_fossil_after_save();

-- ---------------------------------------------------------------------------
-- 5. School year (the diamond function signs in as the service role)
-- ---------------------------------------------------------------------------

grant execute on function public.year_level_of(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 6. Way in: keep how deep each pupil has been in the caverns, for good
-- ---------------------------------------------------------------------------

update public.diamond_players
set state = jsonb_set(state, '{lifetime,caveBest}', to_jsonb((state #>> '{caves,deepest}')::integer))
where coalesce(state #>> '{caves,deepest}', '') ~ '^[1-9][0-9]*$'
  and jsonb_typeof(state -> 'lifetime') = 'object'
  and coalesce((state #>> '{lifetime,caveBest}')::integer, 0) < (state #>> '{caves,deepest}')::integer;
