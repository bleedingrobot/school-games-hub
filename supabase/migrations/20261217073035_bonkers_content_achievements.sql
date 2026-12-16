-- Smash Quest (id bonkers) more content C1-C6 (docs/plans/bonkers-content/PLAN.md): achievements and trophies for the new
-- parts. James, 17 Dec 2026 NZ: "make sure you plan achievements and trophies for all of the new changes".
-- None measures maths. Everything is read from the saved progress, so the server function's save doesn't change.
--   1. Counts        bonkers_counts gains bonkers_gold (golden monsters' kinds), bonkers_zones (zones with every Monster
--                    Book page filled), bonkers_peeks (Mystery Door sneak peeks), bonkers_set (lowest gear tier: a set),
--                    bonkers_legend (Legend ranks past level 10) and bonkers_dances (victory dances bought).
--   2. Achievements  9 new; Full Monster Book now needs all 40 (16 new monsters; nobody had 24 yet, the most was 17).
--   3. Trophies      Golden Book (golden kinds 1, 10, 25), Zone Explorer (zones done 3, 6, 10), Smash Legend (Legend ranks
--                    1, 3, 5), given by the same after-save trigger as the Smash Quest Trophy.

-- ---------------------------------------------------------------------------
-- 1. Counts
-- ---------------------------------------------------------------------------

create or replace function public.bonkers_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'bonkers_fights', coalesce((select (b.progress -> 'stats' ->> 'fightsWon')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_level', coalesce((select (b.progress ->> 'level')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_quests', coalesce((select (b.progress -> 'stats' ->> 'quests')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_book', coalesce((select count(*)::int from public.bonkers_progress b, jsonb_each(case when jsonb_typeof(b.progress -> 'book') = 'object' then b.progress -> 'book' else '{}'::jsonb end) e
      where b.player = who and e.value <> '0'::jsonb), 0),
    'bonkers_shop', coalesce((select jsonb_array_length(b.progress -> 'owned') from public.bonkers_progress b
      where b.player = who and jsonb_typeof(b.progress -> 'owned') = 'array'), 0),
    'bonkers_gold', coalesce((select count(*)::int from public.bonkers_progress b, jsonb_each(case when jsonb_typeof(b.progress -> 'goldBook') = 'object' then b.progress -> 'goldBook' else '{}'::jsonb end) e
      where b.player = who and e.value <> '0'::jsonb), 0),
    'bonkers_zones', coalesce((select (b.progress ->> 'zonesDone')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_peeks', coalesce((select (b.progress -> 'stats' ->> 'peeks')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_set', coalesce((select least((b.progress -> 'gear' ->> 'weapon')::int, (b.progress -> 'gear' ->> 'shoes')::int,
      (b.progress -> 'gear' ->> 'cape')::int, (b.progress -> 'gear' ->> 'shield')::int) from public.bonkers_progress b where b.player = who), 0),
    'bonkers_legend', coalesce((select (b.progress ->> 'legend')::int from public.bonkers_progress b where b.player = who), 0),
    'bonkers_dances', coalesce((select count(*)::int from public.bonkers_progress b, jsonb_array_elements_text(case when jsonb_typeof(b.progress -> 'owned') = 'array' then b.progress -> 'owned' else '[]'::jsonb end) o
      where b.player = who and o like 'dance-%'), 0))
$$;

insert into public.achievement_measures (measure) values
  ('bonkers_gold'), ('bonkers_zones'), ('bonkers_peeks'), ('bonkers_set'), ('bonkers_legend'), ('bonkers_dances');

-- ---------------------------------------------------------------------------
-- 2. Achievements
-- ---------------------------------------------------------------------------

update public.achievement_types
set name = 'Full Monster Book: all 40', goal = 40, how = 'Smash all 40 monsters to fill your Smash Quest Monster Book.'
where id = 'bonkers-monster-book';

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('bonkers-golden-bonker', 'bonkers', 'Golden Bonker', '✨', 'bonkers_gold', 1, 11, 'Smash a golden monster in Smash Quest.', 1),
  ('bonkers-gold-collector', 'bonkers', 'Gold Collector: 10 kinds', '🌟', 'bonkers_gold', 10, 12, 'Smash 10 different golden monsters in Smash Quest.', 3),
  ('bonkers-mystery-door', 'bonkers', 'Through the Mystery Door', '🚪', 'bonkers_peeks', 1, 13, 'Take a Wednesday sneak peek through Granny''s Mystery Door in Smash Quest.', 1),
  ('bonkers-zone-explorer', 'bonkers', 'Zone Explorer: 3 zones', '🗺️', 'bonkers_zones', 3, 14, 'Fill every Monster Book page for 3 zones in Smash Quest.', 2),
  ('bonkers-dressed-to-smash', 'bonkers', 'Dressed to Smash', '🧥', 'bonkers_set', 1, 15, 'Get all four Smash Quest gear slots to the same tier for a gear set.', 2),
  ('bonkers-golden-set', 'bonkers', 'Golden Set', '👑', 'bonkers_set', 6, 16, 'Wear the Golden Set: the best gear in all four Smash Quest slots.', 3),
  ('bonkers-dance-party', 'bonkers', 'Dance Party', '💃', 'bonkers_dances', 1, 17, 'Buy a victory dance in the Smash Quest sticker shop.', 1),
  ('bonkers-bronze-legend', 'bonkers', 'Bronze Legend', '🥉', 'bonkers_legend', 1, 18, 'Keep smashing past level 10 to become a Bronze Legend in Smash Quest.', 3),
  ('bonkers-rainbow-legend', 'bonkers', 'Rainbow Legend', '🌈', 'bonkers_legend', 5, 19, 'Reach the Rainbow Legend rank past level 10 in Smash Quest.', 3);

-- ---------------------------------------------------------------------------
-- 3. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('bonkers-golden-book', 'bonkers', 'Golden Book Trophy', 'Smash 1, 10 or 25 different golden monsters in Smash Quest.', 'trophy', 'steps', null, 363),
  ('bonkers-explorer', 'bonkers', 'Zone Explorer Trophy', 'Fill every Monster Book page for 3, 6 or all 10 zones in Smash Quest.', 'trophy', 'steps', null, 364),
  ('bonkers-legend-rank', 'bonkers', 'Smash Legend Trophy', 'Reach Bronze, Gold or Rainbow Legend past level 10 in Smash Quest.', 'trophy', 'steps', null, 365);

-- What a pupil's hero has earned (the Smash Quest Trophy, and now the three above). Safe to call again: award_trophy adds
-- nothing twice. Server only.
create or replace function public.bonkers_rewards(who uuid, progress jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  level integer := coalesce((progress ->> 'level')::int, 1);
  golds integer := (select count(*)::int from jsonb_each(case when jsonb_typeof(progress -> 'goldBook') = 'object' then progress -> 'goldBook' else '{}'::jsonb end));
  zones integer := coalesce((progress ->> 'zonesDone')::int, 0);
  legend integer := coalesce((progress ->> 'legend')::int, 0);
  step integer;
begin
  for step in 1..3 loop
    if level >= (array[4, 7, 10])[step] then
      perform public.award_trophy(who, 'bonkers-hero', jsonb_build_object('step', step));
    end if;
    if golds >= (array[1, 10, 25])[step] then
      perform public.award_trophy(who, 'bonkers-golden-book', jsonb_build_object('step', step));
    end if;
    if zones >= (array[3, 6, 10])[step] then
      perform public.award_trophy(who, 'bonkers-explorer', jsonb_build_object('step', step));
    end if;
    if legend >= (array[1, 3, 5])[step] then
      perform public.award_trophy(who, 'bonkers-legend-rank', jsonb_build_object('step', step));
    end if;
  end loop;
end;
$$;

revoke execute on function public.bonkers_rewards(uuid, jsonb) from public, anon, authenticated;
