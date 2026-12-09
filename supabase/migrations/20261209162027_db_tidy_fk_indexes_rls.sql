-- Database tidy-up (9 Dec 2026): what Supabase's performance advisor flagged, minus the index removals.
--
-- 1. An index on every foreign key that had none (51). Without one, deleting or changing the row a key points at
--    (a pupil, a teacher, a room, a quest) reads the whole referencing table. All tables are small, so each index is tiny.
-- 2. Class Live / Class Showdown "own row" read rules call auth.uid() once per query, not once per row
--    ((select auth.uid()) is worked out once). Same rows visible as before.
-- 3. classlive_rooms had two read rules for signed-in users, so both ran on every row; now one rule with the two
--    conditions joined by OR. Same rows visible as before.
--
-- Unused indexes are NOT dropped here: 61 of the 81 the advisor lists are the only index on a foreign key, and the
-- rest serve clean-up jobs, join codes and seasonal quests; usage stats only cover a couple of school days.

-- 1. Foreign-key indexes
create index if not exists achievement_types_game_fk on public.achievement_types (game);
create index if not exists achievement_types_measure_fk on public.achievement_types (measure);
create index if not exists admin_log_actor_fk on public.admin_log (actor);
create index if not exists assessment_marks_marked_by_fk on public.assessment_marks (marked_by);
create index if not exists assessment_sittings_teacher_fk on public.assessment_sittings (teacher);
create index if not exists assessment_takers_pupil_fk on public.assessment_takers (pupil);
create index if not exists bonus_turns_reward_fk on public.bonus_turns (reward);
create index if not exists class_quests_kind_fk on public.class_quests (kind);
create index if not exists class_quests_started_by_fk on public.class_quests (started_by);
create index if not exists classlive_clash_painted_player_fk on public.classlive_clash_painted (player);
create index if not exists classlive_clash_tiles_painter_fk on public.classlive_clash_tiles (painter);
create index if not exists classlive_netstats_player_fk on public.classlive_netstats (player);
create index if not exists classlive_questions_player_fk on public.classlive_questions (player);
create index if not exists classlive_rooms_activity_fk on public.classlive_rooms (activity);
create index if not exists classlive_rooms_teacher_fk on public.classlive_rooms (teacher);
create index if not exists classlive_spots_player_fk on public.classlive_spots (player);
create index if not exists classlive_times_made_by_fk on public.classlive_times (made_by);
create index if not exists facts_check_sittings_teacher_fk on public.facts_check_sittings (teacher);
create index if not exists facts_check_takers_pupil_fk on public.facts_check_takers (pupil);
create index if not exists holiday_runs_on_by_fk on public.holiday_runs (on_by);
create index if not exists holiday_runs_quest_year_fk on public.holiday_runs (quest, year);
create index if not exists holiday_wins_quest_challenge_fk on public.holiday_wins (quest, challenge);
create index if not exists iron_live_host_fk on public.iron_live (host);
create index if not exists iron_live_racers_player_fk on public.iron_live_racers (player);
create index if not exists isles_hall_player_fk on public.isles_hall (player);
create index if not exists ladder_caps_set_by_id_fk on public.ladder_caps (set_by_id);
create index if not exists ladder_taught_set_by_id_fk on public.ladder_taught (set_by_id);
create index if not exists ladder_timing_changed_by_fk on public.ladder_timing (changed_by);
create index if not exists legacy_links_decided_by_fk on public.legacy_links (decided_by);
create index if not exists lobby_stars_star_fk on public.lobby_stars (star);
create index if not exists maths_help_followup_use_id_fk on public.maths_help_followup (use_id);
create index if not exists maths_question_feedback_author_fk on public.maths_question_feedback (author);
create index if not exists name_history_changed_by_fk on public.name_history (changed_by);
create index if not exists name_requests_answered_by_fk on public.name_requests (answered_by);
create index if not exists name_requests_scroll_id_fk on public.name_requests (scroll_id);
create index if not exists name_scrolls_given_by_fk on public.name_scrolls (given_by);
create index if not exists pupil_badges_made_by_fk on public.pupil_badges (made_by);
create index if not exists pupil_years_set_by_id_fk on public.pupil_years (set_by_id);
create index if not exists quest_days_kind_fk on public.quest_days (kind);
create index if not exists quest_rewards_kind_fk on public.quest_rewards (kind);
create index if not exists quest_wins_kind_fk on public.quest_wins (kind);
create index if not exists scored_games_game_fk on public.scored_games (game);
create index if not exists showdown_questions_player_fk on public.showdown_questions (player);
create index if not exists showdown_rooms_teacher_fk on public.showdown_rooms (teacher);
create index if not exists trader_quest_log_school_id_fk on public.trader_quest_log (school_id);
create index if not exists training_excused_set_by_id_fk on public.training_excused (set_by_id);
create index if not exists trophies_trophy_fk on public.trophies (trophy);
create index if not exists trophy_pairs_first_half_fk on public.trophy_pairs (first_half);
create index if not exists trophy_pairs_second_half_fk on public.trophy_pairs (second_half);
create index if not exists xmas_runs_started_by_fk on public.xmas_runs (started_by);
create index if not exists xmas_wins_challenge_fk on public.xmas_wins (challenge);

-- 2. auth.uid() once per query
alter policy "Pupils see their own Class Live row" on public.classlive_players
  using (player = (select auth.uid()) or public.classlive_teaches_room(room));

alter policy "Pupils see their own Class Showdown row" on public.showdown_players
  using (player = (select auth.uid()) or public.showdown_teaches_room(room));

-- 3. One read rule for Class Live rooms (class members, or the school's open lobby games)
alter policy "Pupils and teachers of the class see a Class Live room" on public.classlive_rooms
  using (
    public.classlive_in_class(class_id)
    or (code is not null and state <> 'over' and public.classlive_my_school(school_id))
  );

drop policy "Pupils of the school see open Class Live lobby games" on public.classlive_rooms;
