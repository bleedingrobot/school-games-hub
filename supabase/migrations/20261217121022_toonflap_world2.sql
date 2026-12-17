-- Toon Flap World 2, Toon Studios (docs/plans/toonflap-expansions/PLAN.md; James's picks 17 Dec 2026): levels 11 to 20.
--
-- The server function already saves World 2 inside each pupil's progress (shared/toonflap/collection.ts): its level records
-- under progress.world2 (kept apart, so World 1's measures and the Rainbow Toon stay about the first 10), and the counts
-- checks2, clean2, bounces and portals. This migration only adds what the hub gives for them:
--   1. Measures     toonflap_counts() gains World 2's keys (one exact replace of the function as it is now).
--   2. Achievements 10, kept at New Season like the rest of Toon Flap (keep_achievements is on for the game).
--   3. Trophies     Golden Reel (steps: all 10 World 2 levels finished, 5 golds, 10 golds) and the Director's Cut picture
--                   (gold on all 20 levels), given by a trigger on toonflap_progress like the Rainbow Toon. A trophy that
--                   fails never stops a save.

-- ---------------------------------------------------------------------------
-- 1. Measures
-- ---------------------------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('toonflap2_levels'), ('toonflap2_golds'), ('toonflap2_flyers'), ('toonflap_bounces'), ('toonflap_portals'),
  ('toonflap_popart_clean'), ('toonflap_woods_clean'), ('toonflap_all_golds');

-- A whole number from a progress field (0 if missing or not a number).
create function public.toonflap_whole(v text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(v, '') ~ '^[0-9]{1,9}$' then v::integer else 0 end
$$;

-- World 2 levels with at least `finishes` finishes, or with a gold when `gold`.
create function public.toonflap2_count(progress jsonb, finishes integer, gold boolean)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(progress -> 'world2') = 'object' then (
    select count(*)::integer from jsonb_each(progress -> 'world2') l
    where jsonb_typeof(l.value) = 'object'
      and public.toonflap_whole(l.value ->> 'finishes') >= finishes
      and (not gold or l.value ->> 'medal' = 'gold'))
  else 0 end
$$;

create or replace function public.toonflap_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'toonflap_levels', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                 where t.player = who and coalesce((l.v ->> 'finishes')::int, 0) > 0), 0),
    'toonflap_clean', coalesce((select (t.progress ->> 'cleanFlights')::int from public.toonflap_progress t where t.player = who), 0),
    'toonflap_gaps', coalesce((select (t.progress ->> 'rightGaps')::int from public.toonflap_progress t where t.player = who), 0),
    'toonflap_golds', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                where t.player = who and l.v ->> 'medal' = 'gold'), 0),
    'toonflap_flyers', coalesce((select count(*) from public.toonflap_progress t, jsonb_each(t.progress -> 'levels') l(id, v)
                                 where t.player = who and coalesce((l.v ->> 'finishes')::int, 0) >= 3), 0))
  -- ---- World 2, Toon Studios (this migration): keep these keys together when rebasing ----
  || coalesce((select jsonb_build_object(
    'toonflap2_levels', public.toonflap2_count(t.progress, 1, false),
    'toonflap2_golds', public.toonflap2_count(t.progress, 1, true),
    'toonflap2_flyers', public.toonflap2_count(t.progress, 10, false),
    'toonflap_bounces', public.toonflap_whole(t.progress ->> 'bounces'),
    'toonflap_portals', public.toonflap_whole(t.progress ->> 'portals'),
    'toonflap_popart_clean', least(1, public.toonflap_whole(t.progress #>> '{world2,popart,clean}')),
    'toonflap_woods_clean', least(1, public.toonflap_whole(t.progress #>> '{world2,woods,clean}')),
    'toonflap_all_golds', public.toonflap_golds(t.progress) + public.toonflap2_count(t.progress, 1, true))
    from public.toonflap_progress t where t.player = who), jsonb_build_object(
    'toonflap2_levels', 0, 'toonflap2_golds', 0, 'toonflap2_flyers', 0, 'toonflap_bounces', 0, 'toonflap_portals', 0,
    'toonflap_popart_clean', 0, 'toonflap_woods_clean', 0, 'toonflap_all_golds', 0))
  -- ---- end World 2 ----
$$;

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('toonflap-reel', 'toonflap', 'Second Reel', '🎞️', 'toonflap2_levels', 1, 11, 'Finish level 11, Old Reel, the first level of World 2 in Toon Flap.', 1),
  ('toonflap-studio5', 'toonflap', 'Studio Tour', '🎬', 'toonflap2_levels', 5, 12, 'Finish 5 levels of World 2, Toon Studios.', 2),
  ('toonflap-wrap', 'toonflap', 'That''s a Wrap', '📽️', 'toonflap2_levels', 10, 13, 'Finish all 10 levels of World 2, up to Saturday Showdown.', 3),
  ('toonflap-springs', 'toonflap', 'Spring Loaded', '🌀', 'toonflap_bounces', 100, 14, 'Bounce on 100 springs in Toon Flap.', 2),
  ('toonflap-portals', 'toonflap', 'Portal Hopper', '🖼️', 'toonflap_portals', 30, 15, 'Fly through 30 portal panels in Toon Flap.', 2),
  ('toonflap-upside', 'toonflap', 'Upside Down', '🙃', 'toonflap_popart_clean', 1, 16, 'Fly Pop Art City without a single bump.', 3),
  ('toonflap-fog', 'toonflap', 'Out of the Fog', '🦉', 'toonflap_woods_clean', 1, 17, 'Fly Mystery Woods without a single bump.', 2),
  ('toonflap-studio-gold', 'toonflap', 'Studio Gold', '🏅', 'toonflap2_golds', 5, 18, 'Get gold on 5 levels of World 2.', 2),
  ('toonflap-hangar2', 'toonflap', 'Hangar Two', '🛸', 'toonflap2_flyers', 5, 19, 'Unlock 5 World 2 flyers (finish a World 2 level 10 times for its flyer).', 2),
  ('toonflap-directors', 'toonflap', 'Director''s Cut', '🎥', 'toonflap_all_golds', 20, 20, 'Get gold on all 20 levels of Toon Flap.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('toonflap-golden-reel', 'toonflap', 'Golden Reel', 'Finish all 10 World 2 levels of Toon Flap, then win gold on 5, then on all 10.', 'trophy', 'steps', null, 311),
  ('toonflap-directors-cut', 'toonflap', 'Director''s Cut', 'Win gold on all 20 levels of Toon Flap.', 'picture', 'year', null, 312);

-- What a pupil's World 2 has earned. Safe to call again: award_trophy adds nothing twice. Server only.
create function public.toonflap_world2_rewards(who uuid, progress jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  finished integer := public.toonflap2_count(progress, 1, false);
  golds integer := public.toonflap2_count(progress, 1, true);
begin
  if finished >= 10 then perform public.award_trophy(who, 'toonflap-golden-reel', jsonb_build_object('step', 1)); end if;
  if golds >= 5 then perform public.award_trophy(who, 'toonflap-golden-reel', jsonb_build_object('step', 2)); end if;
  if golds >= 10 then perform public.award_trophy(who, 'toonflap-golden-reel', jsonb_build_object('step', 3)); end if;
  if golds >= 10 and public.toonflap_golds(progress) >= 10 then perform public.award_trophy(who, 'toonflap-directors-cut'); end if;
end;
$$;

create function public.toonflap_world2_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.toonflap_world2_rewards(new.player, new.progress);
  exception when others then
    raise warning 'toonflap world 2 rewards for %: %', new.player, sqlerrm;
  end;
  return null;
end;
$$;

revoke execute on function
  public.toonflap_whole(text), public.toonflap2_count(jsonb, integer, boolean), public.toonflap_world2_rewards(uuid, jsonb),
  public.toonflap_world2_after_save()
from public, anon, authenticated;
revoke execute on function public.toonflap_counts(uuid) from public, anon, authenticated;

create trigger toonflap_world2_rewards after insert or update of progress on public.toonflap_progress
for each row when (new.progress -> 'world2' is not null)
execute function public.toonflap_world2_after_save();
