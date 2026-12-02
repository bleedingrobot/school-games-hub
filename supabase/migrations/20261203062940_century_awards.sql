-- Century Club recognition (docs/plans/ladder-100/PLAN.md, stage L3): achievements, trophies, 10 special titles and 4
-- ladder-only avatar frames. All for effort (days, answers, sets, streaks), never for maths results.
--
-- 1. 34 achievements on the measures century_counts() already gives (kept at New Season, keep_achievements).
-- 2. 4 trophies: Century Club Medal (full weeks, steps), Century Cup (20 daily 100s this season), Ladder Legend (100 daily
--    100s this year), Hard Climber (school days in a row, steps).
-- 3. 10 special titles: special_title_ids() gains them (mirrors SPECIAL_TITLES in shared/quests/titles.ts; a test checks).
-- 4. century_frame_ids(): 4 frames only Century Club gives (mirrors CENTURY_FRAMES in shared/quests/frames.ts; a test
--    checks). owned_frames now takes quest and Century frames; use_quest_reward still only offers quest_frame_ids().
-- 5. century_awards(): gives the trophies, titles and frames a pupil's totals have earned; century_record() calls it
--    after a daily 100. Safe to call again. A failed award never stops an answer being counted.

-- 1. Achievements -----------------------------------------------------------

insert into public.achievement_measures (measure) values
  ('century_days'), ('century_answers'), ('century_streak'), ('century_full_weeks'), ('century_best_day'),
  ('century_speed_sets'), ('century_chill_sets'), ('century_both_days'), ('century_past'), ('century_early'),
  ('century_home'), ('century_weekend'), ('century_comebacks'), ('century_new_step'), ('century_flame_step');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('century-first', 'century', 'First Hundred', '💯', 'century_days', 1, 1, 'Do your first daily 100 in Century Club.', 1),
  ('century-days-5', 'century', 'Century Climber', '🪜', 'century_days', 5, 2, 'Do your daily 100 on 5 days.', 1),
  ('century-days-20', 'century', 'Century Climber II', '🪜', 'century_days', 20, 3, 'Do your daily 100 on 20 days.', 2),
  ('century-days-50', 'century', 'Century Climber III', '🪜', 'century_days', 50, 4, 'Do your daily 100 on 50 days.', 3),
  ('century-days-100', 'century', 'Century Legend', '🏛️', 'century_days', 100, 5, 'Do your daily 100 on 100 days.', 3),
  ('century-answers-1000', 'century', 'Question Mountain', '⛰️', 'century_answers', 1000, 6, 'Answer 1,000 Century Club questions.', 1),
  ('century-answers-5000', 'century', 'Question Mountain II', '⛰️', 'century_answers', 5000, 7, 'Answer 5,000 Century Club questions.', 2),
  ('century-answers-20000', 'century', 'Question Mountain III', '⛰️', 'century_answers', 20000, 8, 'Answer 20,000 Century Club questions.', 3),
  ('century-streak-3', 'century', 'On a Roll', '🔥', 'century_streak', 3, 9, 'Do your daily 100 on 3 school days in a row.', 1),
  ('century-streak-5', 'century', 'On a Roll II', '🔥', 'century_streak', 5, 10, 'Do your daily 100 on 5 school days in a row.', 2),
  ('century-streak-10', 'century', 'On a Roll III', '🔥', 'century_streak', 10, 11, 'Do your daily 100 on 10 school days in a row.', 3),
  ('century-week-1', 'century', 'Full Week', '📅', 'century_full_weeks', 1, 12, 'Do your daily 100 every school day from Monday to Friday.', 1),
  ('century-week-4', 'century', 'Full Week II', '📅', 'century_full_weeks', 4, 13, 'Do 4 full weeks of daily 100s.', 2),
  ('century-week-10', 'century', 'Full Week III', '📅', 'century_full_weeks', 10, 14, 'Do 10 full weeks of daily 100s.', 3),
  ('century-extra-150', 'century', 'Extra Mile', '🥾', 'century_best_day', 150, 15, 'Answer 150 Century Club questions in one day.', 2),
  ('century-extra-200', 'century', 'Extra Mile II', '🥾', 'century_best_day', 200, 16, 'Answer 200 Century Club questions in one day.', 3),
  ('century-speed-50', 'century', 'Speed Demon', '⚡', 'century_speed_sets', 50, 17, 'Finish 50 Speed sets.', 1),
  ('century-speed-200', 'century', 'Speed Demon II', '⚡', 'century_speed_sets', 200, 18, 'Finish 200 Speed sets.', 2),
  ('century-speed-500', 'century', 'Speed Demon III', '⚡', 'century_speed_sets', 500, 19, 'Finish 500 Speed sets.', 3),
  ('century-chill-50', 'century', 'Deep Thinker', '🌿', 'century_chill_sets', 50, 20, 'Finish 50 Chill and think sets.', 1),
  ('century-chill-200', 'century', 'Deep Thinker II', '🌿', 'century_chill_sets', 200, 21, 'Finish 200 Chill and think sets.', 2),
  ('century-chill-500', 'century', 'Deep Thinker III', '🌿', 'century_chill_sets', 500, 22, 'Finish 500 Chill and think sets.', 3),
  ('century-both', 'century', 'Both Ways', '☯️', 'century_both_days', 10, 23, 'Do Speed and Chill on the same day you reach 100, 10 times.', 2),
  ('century-new-3', 'century', 'Explorer', '🧭', 'century_new_step', 3, 24, 'Try 3 new steps in Learn something new.', 1),
  ('century-new-10', 'century', 'Explorer II', '🧭', 'century_new_step', 10, 25, 'Try 10 new steps in Learn something new.', 2),
  ('century-new-25', 'century', 'Explorer III', '🧭', 'century_new_step', 25, 26, 'Try 25 new steps in Learn something new.', 3),
  ('century-past-500', 'century', 'Look Back', '🔙', 'century_past', 500, 27, 'Answer 500 questions in Past steps.', 2),
  ('century-early', 'century', 'Early Bird', '🐦', 'century_early', 10, 28, 'Finish your daily 100 before 9 am, 10 times.', 2),
  ('century-home', 'century', 'Homework Hero', '🏠', 'century_home', 10, 29, 'Finish your daily 100 at home time, 10 times.', 2),
  ('century-weekend', 'century', 'Weekend Warrior', '🛹', 'century_weekend', 5, 30, 'Do a daily 100 on a Saturday or Sunday, 5 times.', 2),
  ('century-comeback', 'century', 'Comeback', '🦸', 'century_comebacks', 1, 31, 'Come back to a daily 100 after a week or more away.', 1),
  ('century-flame-25', 'century', 'Flame Keeper', '🕯️', 'century_flame_step', 25, 32, 'Get 25 right in a row in Speed.', 1),
  ('century-flame-50', 'century', 'Flame Keeper II', '🕯️', 'century_flame_step', 50, 33, 'Get 50 right in a row in Speed.', 2),
  ('century-flame-100', 'century', 'Flame Keeper III', '🕯️', 'century_flame_step', 100, 34, 'Get 100 right in a row in Speed.', 3);

-- 2. Trophies -----------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('century-medal', 'century', 'Century Club Medal', 'Do your daily 100 every school day for a week: 1, 4 or 10 full weeks.', 'trophy', 'steps', null, 380),
  ('century-cup', 'century', 'Century Cup', 'Do your daily 100 on 20 days this season.', 'trophy', 'season', null, 381),
  ('century-legend', 'century', 'Ladder Legend', 'Do your daily 100 on 100 days this year.', 'trophy', 'year', null, 382),
  ('century-climber', 'century', 'Hard Climber', 'Do your daily 100 on 5, 10 or 20 school days in a row.', 'trophy', 'steps', null, 383);

-- 3. Titles -------------------------------------------------------------------

-- Mirrors SPECIAL_TITLES in shared/quests/titles.ts (shared/quests/titles.test.ts checks they match).
create or replace function public.special_title_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'ultimate-dragon-slayer',
    'tess-the-best',
    'the-famous',
    'the-gem-lord',
    'sky-isle-queen',
    'century-hero',
    'century-climber',
    'century-ninja',
    'century-brain',
    'century-rung-runner',
    'century-unstoppable',
    'century-crusher',
    'century-speed-spark',
    'century-calm',
    'century-centurion'
  ]::text[]
$$;

revoke execute on function public.special_title_ids() from public, anon, authenticated;

-- 4. Frames -------------------------------------------------------------------

-- Mirrors CENTURY_FRAMES in shared/quests/frames.ts (shared/quests/frames.test.ts checks they match).
create function public.century_frame_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'century-bronze',
    'century-silver',
    'century-gold',
    'century-diamond'
  ]::text[]
$$;

revoke execute on function public.century_frame_ids() from public, anon, authenticated;

alter table public.owned_frames drop constraint owned_frames_frame_check;
alter table public.owned_frames add constraint owned_frames_frame_check
  check (frame = any (public.quest_frame_ids()) or frame = any (public.century_frame_ids()));

-- 5. Giving them ---------------------------------------------------------------

-- What a pupil's Century Club totals have earned. `new_100` is true once for each daily 100 (the season and year counts
-- go up by one). Server only.
create function public.century_awards(who uuid, new_100 boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  st public.century_stats;
  step integer;
  this_season integer;
  this_year integer;
begin
  select * into st from public.century_stats t where t.player = who;
  if not found then return; end if;

  for step in 1..3 loop
    if st.full_weeks >= (array[1, 4, 10])[step] then
      perform public.award_trophy(who, 'century-medal', jsonb_build_object('step', step));
    end if;
    if st.best_streak >= (array[5, 10, 20])[step] then
      perform public.award_trophy(who, 'century-climber', jsonb_build_object('step', step));
    end if;
  end loop;

  if new_100 then
    -- A Century Chest (20261203063340_century_chests.sql).
    perform public.century_give_chest(who);
    this_season := public.season_count_add(who, 'century', 'days-100');
    this_year := public.season_count_add(who, 'century', 'days-100', 1, true);
    if this_season >= 20 then
      perform public.award_trophy(who, 'century-cup', jsonb_build_object('days', 20));
    end if;
    if this_year >= 100 then
      perform public.award_trophy(who, 'century-legend', jsonb_build_object('days', 100));
    end if;
  end if;

  insert into public.owned_titles (player, title)
  select who, t.title from (values
    ('century-hero', st.days_100 >= 1),
    ('century-climber', st.days_100 >= 10),
    ('century-ninja', st.days_100 >= 25),
    ('century-brain', st.days_100 >= 50),
    ('century-centurion', st.days_100 >= 100),
    ('century-rung-runner', st.best_streak >= 5),
    ('century-unstoppable', st.best_streak >= 20),
    ('century-crusher', st.answers >= 10000),
    ('century-speed-spark', st.speed_sets >= 200),
    ('century-calm', st.chill_sets >= 200)
  ) as t(title, earned)
  where t.earned
  on conflict do nothing;

  insert into public.owned_frames (player, frame)
  select who, f.frame from (values
    ('century-bronze', st.days_100 >= 5),
    ('century-silver', st.days_100 >= 20),
    ('century-gold', st.days_100 >= 50),
    ('century-diamond', st.days_100 >= 100)
  ) as f(frame, earned)
  where f.earned
  on conflict do nothing;
end;
$$;

revoke execute on function public.century_awards(uuid, boolean) from public, anon, authenticated;
