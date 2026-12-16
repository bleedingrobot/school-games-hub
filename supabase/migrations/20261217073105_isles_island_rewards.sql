-- Sky Isles: achievements and trophies for the new islands (docs/plans/isles-expansions/PLAN.md, section 7;
-- James, 17 Dec 2026: "plan achievements and trophies for all of the new changes").
--
-- 1. isles_counts counts every island the pupil has: islands reached (new measure isles_islands) and landmarks finished
--    on any island (isles_lighthouses, was the Sky Lighthouse only).
-- 2. Achievements: Island Hopper (2 islands), Island Explorer (5), Sky Explorer (all 9), Landmark Builder (3 landmarks).
--    Lighthouse Keeper now says "any landmark".
-- 3. Trophies: a picture for each new island's landmark (once each), and Master of the Skies (bronze 3 landmarks,
--    silver 6, gold all 9). The Lighthouse picture stays Sky Isle's.
-- 4. How points work says "landmark".
--
-- Depends on 20261217065135_isles_more_islands.sql (isles_lit_count, unlocked).

-- Islands a pupil has reached: Sky Isle, the ones in `unlocked`, and the ones in this island jsonb.
create function public.isles_reached_count(island jsonb, unlocked text[])
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(distinct t)::integer from (
    select 'sky' as t
    union all select u from unnest(coalesce(unlocked, '{}')) u
    union all select coalesce(island ->> 'theme', 'sky') where island is not null
    union all select a.key from jsonb_each(coalesce(island -> 'away', '{}'::jsonb)) a
  ) x
$$;

create or replace function public.isles_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'isles_chunks', coalesce(greatest(0, jsonb_array_length(i.island -> 'spots') - 6), 0),
    'isles_farms', coalesce((select count(*) from jsonb_array_elements(i.island -> 'spots') s where s ->> 'kind' = 'farm'), 0),
    'isles_islanders', coalesce((i.island ->> 'islanders')::integer, 0),
    'isles_decorations', coalesce(jsonb_array_length(i.island -> 'decorations'), 0),
    'isles_races_won', coalesce((i.island ->> 'racesWon')::integer, 0),
    'isles_grand', case when jsonb_array_length(i.island -> 'spots') >= 16 then 1 else 0 end,
    'isles_lighthouses', coalesce(public.isles_lit_count(i.island), 0),
    'isles_islands', case when i.player is null then 0 else public.isles_reached_count(i.island, i.unlocked) end,
    'isles_gifts_sent', (select count(*) from public.isles_post o where o.from_player = w.who and o.kind = 'gift'))
  from (select who) w left join public.isles_islands i on i.player = w.who
$$;

insert into public.achievement_measures (measure) values ('isles_islands') on conflict do nothing;

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('isles-island-hopper', 'isles', 'Island Hopper', '🧭', 'isles_islands', 2, 9, 'Finish an island and sail to a new one.', 1),
  ('isles-island-explorer', 'isles', 'Island Explorer: 5 islands', '🗺️', 'isles_islands', 5, 10, 'Reach 5 different islands.', 2),
  ('isles-sky-explorer', 'isles', 'Sky Explorer: all 9 islands', '🌏', 'isles_islands', 9, 11, 'Reach all 9 islands in Sky Isles.', 3),
  ('isles-landmark-builder', 'isles', 'Landmark Builder: 3 landmarks', '🏗️', 'isles_lighthouses', 3, 12, 'Finish the landmark on 3 different islands.', 3)
on conflict (id) do nothing;

update public.achievement_types set how = 'Finish a landmark on any island: the Sky Lighthouse, the Aurora Beacon, the Great Sandcastle ...'
where id = 'isles-lighthouse-keeper';

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('isles-frost-beacon', 'isles', 'Aurora Beacon', 'Profile picture: finish the Aurora Beacon on Frost Isle.', 'picture', 'once', null, 291),
  ('isles-shore-castle', 'isles', 'Great Sandcastle', 'Profile picture: finish the Great Sandcastle on Sunny Shores.', 'picture', 'once', null, 292),
  ('isles-ember-phoenix', 'isles', 'Phoenix', 'Profile picture: hatch the phoenix on Ember Isle.', 'picture', 'once', null, 293),
  ('isles-ngahere-tree', 'isles', 'Singing Tree', 'Profile picture: make the Singing Tree bloom on Ngahere Isle.', 'picture', 'once', null, 294),
  ('isles-matariki-kite', 'isles', 'Star Kite', 'Profile picture: fly the Star Kite on Matariki Isle.', 'picture', 'once', null, 295),
  ('isles-oasis-fountain', 'isles', 'Sun Fountain', 'Profile picture: finish the Sun Fountain on Oasis Isle.', 'picture', 'once', null, 296),
  ('isles-coral-pearl', 'isles', 'Glowing Pearl', 'Profile picture: open the Pearl Palace on Coral Isle.', 'picture', 'once', null, 297),
  ('isles-candy-cake', 'isles', 'Birthday Cake', 'Profile picture: light the Giant Birthday Cake on Candy Isle.', 'picture', 'once', null, 298),
  ('isles-sky-master', 'isles', 'Master of the Skies', 'Finish island landmarks in Sky Isles. 3 for bronze, 6 for silver, all 9 for gold.', 'trophy', 'steps', null, 299)
on conflict (id) do nothing;

-- The landmark trophies: the Lighthouse picture for Sky Isle (each season, as before), a picture for each other
-- island's landmark (once), and Master of the Skies at 3, 6 and 9 landmarks.
create or replace function public.isles_island_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pic constant jsonb := '{"frost": "isles-frost-beacon", "shore": "isles-shore-castle", "ember": "isles-ember-phoenix",
    "ngahere": "isles-ngahere-tree", "matariki": "isles-matariki-kite", "oasis": "isles-oasis-fountain",
    "coral": "isles-coral-pearl", "candy": "isles-candy-cake"}';
  here text := coalesce(new.island ->> 'theme', 'sky');
  lit integer;
  r record;
begin
  if coalesce((new.island ->> 'lighthouse')::integer, 0) >= 4
     and (tg_op = 'INSERT' or coalesce((old.island ->> 'lighthouse')::integer, 0) < 4 or coalesce(old.island ->> 'theme', 'sky') <> here) then
    if here = 'sky' then
      perform public.award_trophy(new.player, 'isles-lighthouse', jsonb_build_object('island', new.season), new.season);
    elsif pic ? here then
      perform public.award_trophy(new.player, pic ->> here, jsonb_build_object('island', new.season));
    end if;
  end if;
  lit := public.isles_lit_count(new.island);
  if tg_op = 'INSERT' or lit > public.isles_lit_count(old.island) then
    for r in select s from (values (1, 3), (2, 6), (3, 9)) v(s, need) where lit >= v.need loop
      perform public.award_trophy(new.player, 'isles-sky-master', jsonb_build_object('step', r.s));
    end loop;
  end if;
  return null;
exception when others then
  raise warning 'a Sky Isles trophy failed (%)', sqlstate;
  return null;
end;
$$;

create or replace function public.isles_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Each turn you play: 1 point.',
    'Win a Sky Race: 2 points.',
    'Grow an island to a Grand Isle (16 building spots): 10 points.',
    'Each stage of an island''s landmark (the Sky Lighthouse, the Aurora Beacon ...): 5 points.'))
$$;

revoke execute on function public.isles_reached_count(jsonb, text[]) from public, anon, authenticated;
