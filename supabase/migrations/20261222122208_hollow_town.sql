-- Harvest Hollow stages 2 to 4 (docs/HOLLOW-PLAN.md section 7): townsfolk friends, the golden crops book and the weekly
-- Harvest Fair. The farm's row gains farm.friends, hearts, picks, golden, goldenKinds, fair and blue; old rows read as none.
-- Adds 3 measures, 8 achievements, 3 trophies and a leaderboard measure. Replaces only Harvest Hollow's own functions.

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
    'hollow_places', coalesce(floor((f.s ->> 'fixed')::numeric)::int, 0),
    'hollow_hearts', coalesce(floor((f.s ->> 'hearts')::numeric)::int, 0),
    'hollow_golden', coalesce(floor((f.s ->> 'goldenKinds')::numeric)::int, 0),
    'hollow_ribbons', least(coalesce(floor((f.s ->> 'blue')::numeric), 0), 2000000000)::bigint)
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
    'Fix a place in the valley: 5 points.',
    'Win a blue ribbon at the Harvest Fair: 1 point.'))
$$;

insert into public.achievement_measures (measure) values ('hollow_hearts'), ('hollow_golden'), ('hollow_ribbons');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('hollow-heart-1', 'hollow', 'New Friend', '💛', 'hollow_hearts', 1, 15, 'Earn your first friend heart in Harvest Hollow.', 1),
  ('hollow-heart-15', 'hollow', 'Friendly Farmer', '🤗', 'hollow_hearts', 15, 16, 'Earn 15 friend hearts in Harvest Hollow.', 2),
  ('hollow-heart-35', 'hollow', 'Everyone’s Best Friend', '💖', 'hollow_hearts', 35, 17, 'Earn all 35 friend hearts in Harvest Hollow.', 3),
  ('hollow-golden-1', 'hollow', 'Struck Gold', '✨', 'hollow_golden', 1, 18, 'Find a golden crop in Harvest Hollow.', 1),
  ('hollow-golden-10', 'hollow', 'Golden Fingers', '🏅', 'hollow_golden', 10, 19, 'Find 10 different golden crops in Harvest Hollow.', 2),
  ('hollow-golden-20', 'hollow', 'Golden Book', '📖', 'hollow_golden', 20, 20, 'Find all 20 golden crops in Harvest Hollow.', 3),
  ('hollow-ribbon-1', 'hollow', 'Blue Ribbon', '🎀', 'hollow_ribbons', 1, 21, 'Win a blue ribbon at the Harvest Fair in Harvest Hollow.', 1),
  ('hollow-ribbon-15', 'hollow', 'Pride of the Fair', '🎪', 'hollow_ribbons', 15, 22, 'Win 15 blue ribbons at the Harvest Fair in Harvest Hollow.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('hollow-friends', 'hollow', 'Best Friend Trophy', 'Earn friend hearts in Harvest Hollow: 10 for bronze, 20 for silver, all 35 for gold.', 'trophy', 'steps', null, 378),
  ('hollow-golden', 'hollow', 'Golden Harvest Trophy', 'Find different golden crops in Harvest Hollow: 6 for bronze, 13 for silver, all 20 for gold.', 'trophy', 'steps', null, 379),
  ('hollow-fair', 'hollow', 'Harvest Fair Trophy', 'Win blue ribbons at the Harvest Fair in Harvest Hollow: 3 for bronze, 12 for silver, 30 for gold.', 'trophy', 'steps', null, 380);

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('hollow', 'ribbons', 5, 'Blue ribbons', '🎀', 'ribbons', 1, 0, false, 'hollow_farms', 'data', array['farm', 'blue'], 'max', 1, 10000,
   'Blue ribbons you have won at the weekly Harvest Fair.');

create or replace function public.hollow_rewards(who uuid, data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  best integer := coalesce((data -> 'farm' ->> 'best')::int, 1);
  fixed integer := coalesce((data -> 'farm' ->> 'fixed')::int, 0);
  hearts integer := coalesce((data -> 'farm' ->> 'hearts')::int, 0);
  golden integer := coalesce((data -> 'farm' ->> 'goldenKinds')::int, 0);
  blue integer := coalesce((data -> 'farm' ->> 'blue')::int, 0);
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
    if hearts >= (array[10, 20, 35])[step] then
      perform public.award_trophy(who, 'hollow-friends', jsonb_build_object('step', step));
    end if;
    if golden >= (array[6, 13, 20])[step] then
      perform public.award_trophy(who, 'hollow-golden', jsonb_build_object('step', step));
    end if;
    if blue >= (array[3, 12, 30])[step] then
      perform public.award_trophy(who, 'hollow-fair', jsonb_build_object('step', step));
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
    if (select bool_or(new.data -> 'farm' -> k is distinct from old.data -> 'farm' -> k)
        from unnest(array['best', 'fixed', 'hearts', 'goldenKinds', 'blue']) k) then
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
