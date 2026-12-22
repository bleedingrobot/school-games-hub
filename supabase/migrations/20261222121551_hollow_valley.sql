-- Harvest Hollow grows (docs/HOLLOW-PLAN.md section 7; James, 22 Dec 2026 NZ: make it last longer).
-- Stage 1: levels 21 to 40 and Fix the Valley (eight run-down places to rebuild). The farm's row keeps the same shape
-- plus farm.valley, farm.fixed (places finished) and farm.lvOrders; old rows read as nothing fixed yet.
-- Adds: a measure, 6 achievements, 2 trophies, a leaderboard measure. Replaces Harvest Hollow's own functions
-- (hollow_counts, hollow_point_rules, hollow_rewards, hollow_after_save) and nothing shared.

create or replace function public.hollow_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with f as (select coalesce((select h.data -> 'farm' from public.hollow_farms h where h.player = who), '{}'::jsonb) as s)
  select jsonb_build_object(
    'hollow_level', coalesce(floor((f.s ->> 'best')::numeric)::int, 0),
    'hollow_orders', least(coalesce(floor((f.s ->> 'ordersDone')::numeric), 0), 2000000000)::bigint,
    'hollow_harvest', least(coalesce(floor((f.s ->> 'harvested')::numeric), 0), 2000000000)::bigint,
    'hollow_places', coalesce(floor((f.s ->> 'fixed')::numeric)::int, 0))
  from f
$$;

create or replace function public.hollow_point_rules()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('lines', jsonb_build_array(
    'Every 5 right answers: 1 point (up to 10 points a day).',
    'Reach a new farm level: 2 points.',
    'Fix a place in the valley: 5 points.'))
$$;

insert into public.achievement_measures (measure) values ('hollow_places');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('hollow-place-1', 'hollow', 'Helping Hands', '🌉', 'hollow_places', 1, 9, 'Fix your first place in the valley in Harvest Hollow.', 1),
  ('hollow-place-4', 'hollow', 'Valley Builder', '🔨', 'hollow_places', 4, 10, 'Fix 4 places in the valley in Harvest Hollow.', 2),
  ('hollow-place-8', 'hollow', 'Heart of the Valley', '🏘️', 'hollow_places', 8, 11, 'Fix all 8 places in the valley in Harvest Hollow.', 3),
  ('hollow-level-30', 'hollow', 'Big Farm', '🚜', 'hollow_level', 30, 12, 'Reach farm level 30 in Harvest Hollow.', 3),
  ('hollow-level-40', 'hollow', 'Farming Legend', '👑', 'hollow_level', 40, 13, 'Reach farm level 40 in Harvest Hollow.', 3),
  ('hollow-harvest-5000', 'hollow', 'Mountain of Crops', '⛰️', 'hollow_harvest', 5000, 14, 'Harvest 5,000 crops in Harvest Hollow.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('hollow-valley', 'hollow', 'Valley Hero Trophy', 'Fix places in the valley in Harvest Hollow: 3 for bronze, 6 for silver, all 8 for gold.', 'trophy', 'steps', null, 376),
  ('hollow-master', 'hollow', 'Farm Master Trophy', 'Grow a big farm in Harvest Hollow: level 25 for bronze, 32 for silver, 40 for gold.', 'trophy', 'steps', null, 377);

-- The leaderboard: farm levels now go to 40, and places fixed get their own board.
update public.game_measures set high = 40 where game = 'hollow' and id = 'level';
insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('hollow', 'places', 4, 'Places fixed', '🏘️', 'places', 1, 0, false, 'hollow_farms', 'data', array['farm', 'fixed'], 'max', 1, 8,
   'Run-down places in the valley you have rebuilt.');

-- Server only. Safe to call again: award_trophy adds nothing twice.
create or replace function public.hollow_rewards(who uuid, data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  best integer := coalesce((data -> 'farm' ->> 'best')::int, 1);
  fixed integer := coalesce((data -> 'farm' ->> 'fixed')::int, 0);
  step integer;
begin
  for step in 1..3 loop
    if best >= (array[5, 10, 20])[step] then
      perform public.award_trophy(who, 'hollow-farm', jsonb_build_object('step', step));
    end if;
    if best >= (array[25, 32, 40])[step] then
      perform public.award_trophy(who, 'hollow-master', jsonb_build_object('step', step));
    end if;
    if fixed >= (array[3, 6, 8])[step] then
      perform public.award_trophy(who, 'hollow-valley', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

create or replace function public.hollow_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  right_more integer := coalesce((new.data ->> 'rightAll')::int, 0) - coalesce((old.data ->> 'rightAll')::int, 0);
  filled_more integer := coalesce((new.data -> 'farm' ->> 'ordersDone')::int, 0) - coalesce((old.data -> 'farm' ->> 'ordersDone')::int, 0);
begin
  begin
    if coalesce((new.data -> 'farm' ->> 'best')::int, 1) is distinct from coalesce((old.data -> 'farm' ->> 'best')::int, 1)
       or coalesce((new.data -> 'farm' ->> 'fixed')::int, 0) is distinct from coalesce((old.data -> 'farm' ->> 'fixed')::int, 0) then
      perform public.hollow_rewards(new.player, new.data);
    end if;
  exception when others then
    raise warning 'hollow rewards failed (%)', sqlstate;
  end;
  begin
    if right_more between 1 and 5 then
      perform public.quest_add(new.player, 'hollow_right', right_more);
    end if;
    if filled_more between 1 and 50 then
      perform public.quest_add(new.player, 'hollow_filled', filled_more);
    end if;
  exception when others then
    raise warning 'a Harvest Hollow quest tally failed (%)', sqlstate;
  end;
  return null;
end;
$$;
