-- Stage 8 security review, kept checked: who can read, write or call what, across the
-- whole database, so a future change can't quietly open something up.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(51);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.act_as_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true),
         set_config('realtime.topic', '', true);
$$;

-- ---- The whole database, checked from the catalogue ----
select is_empty($$
  select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
$$, 'every table has row level security on');

select is_empty($$
  select table_name || ' ' || privilege_type from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'PUBLIC')
$$, 'signed-out visitors have no rights on any table');

select is_empty($$
  select table_name || ' ' || privilege_type from information_schema.role_table_grants
  where table_schema = 'public' and grantee = 'authenticated' and privilege_type <> 'SELECT'
$$, 'signed-in users can only read tables, never write to them');

select set_eq($$
  select table_name::text from information_schema.role_table_grants
  where table_schema = 'public' and grantee = 'authenticated'
$$, array['achievement_types', 'app_settings', 'archery_duels', 'board_invites', 'bot_games', 'lord_clashes', 'clan_duels', 'card_game_seats', 'mp_games', 'name_words', 'profiles',
  'power_games', 'classlive_players', 'classlive_rooms', 'classlive_screens', 'showdown_feed', 'showdown_players', 'showdown_rooms', 'space_game_log', 'space_games'],
  'signed-in users can read only these tables (row level security narrows them further)');

select is_empty($$
  select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')
$$, 'signed-out visitors cannot call any function');

-- Two functions every game may have need no line in the list below: teacher_set_<id> (its switch) and teacher_<id>_student (one
-- pupil's tallies), for an id in public.hub_games. Instead each must ask for a teacher itself, which is checked first.
create temp table t_game_functions as
  select p.proname::text as name, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  join public.hub_games h on p.proname in ('teacher_set_' || replace(h.id, '-', '_'), 'teacher_' || replace(h.id, '-', '_') || '_student')
  where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute');
select is_empty($$ select name from t_game_functions where prosrc !~ 'perform\s+public\.require_teacher(_of)?\(' $$,
  'each game''s own two teacher functions check for a teacher');

select set_eq($$
  select p.proname::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute')
$$, array[
  'admin_archive_classes', 'admin_copy_defaults_to_classes', 'admin_school_defaults', 'admin_set_school_default', 'admin_classes', 'admin_clans_new_season', 'admin_create_class', 'admin_delete_leavers', 'admin_mark_step', 'admin_new_points_season', 'admin_year', 'admin_legacy_requests', 'admin_legacy_decide', 'admin_overview', 'admin_students', 'admin_teachers', 'admin_set_lord_holiday', 'admin_set_lord_season', 'archery_here', 'duo_here', 'board_invite_cancel', 'board_invite_decline', 'board_invite_send', 'hub_here', 'hub_online_now', 'teacher_online_now', 'showdown_here', 'showdown_in_class', 'showdown_teaches_room', 'teacher_set_showdown', 'classlive_avatars', 'classlive_clash_paint', 'classlive_clash_board', 'classlive_crew_move', 'classlive_ghost_move', 'classlive_here', 'classlive_in_class', 'classlive_move', 'classlive_my_school', 'classlive_positions', 'classlive_teaches_room', 'classlive_times_list', 'classlive_games_running', 'classlive_times_save', 'classlive_times_remove', 'teacher_set_classlive', 'lobby_here', 'lobby_star', 'lobby_star_clan', 'lord_here', 'lord_clash_cheer', 'clan_duel_here', 'clan_duel_cheer', 'can_manage_student', 'cancel_warp_request', 'card_lobby_games', 'choose_my_name', 'clan_hall_of_legends', 'clan_scoreboard', 'clan_season_seen', 'clan_season_summary', 'clear_my_maths_focus',
  'gem_keep_leaderboard', 'hub_answer_totals', 'is_player_in', 'is_school_admin', 'is_school_email', 'is_school_user', 'is_site_owner',
  'is_teacher', 'is_valid_avatar', 'leaderboard', 'lobby', 'lobby_games', 'log_page_away', 'log_questions', 'lord_first_five', 'lord_hall', 'lord_news', 'lord_school_season', 'lord_season_seen', 'lord_season_summary', 'lord_warriors', 'marble_board', 'marble_ghost', 'mine_board',
  'monsters_leaderboard', 'my_bond_match', 'my_bot_game_stats', 'my_card_game_stats', 'my_class', 'my_friend_game_stats',
  'mark_my_achievements_seen', 'mark_my_trophies_seen', 'my_gem_keep', 'my_gem_keep_extras', 'my_home_layout', 'my_home_page', 'my_ladder', 'my_lord', 'my_marble', 'my_maths_focus', 'my_mine', 'my_monsters', 'my_moves_left', 'my_new_achievements', 'my_new_trophies', 'my_next_parts', 'my_power_game_stats', 'my_progress', 'my_school', 'my_school_info', 'my_top_games',
  'my_settings_id', 'my_student_ids', 'my_space_game_stats', 'my_training', 'my_training_lock', 'my_trophies', 'my_trophy_shelf', 'my_trophy_pairs', 'my_season_note', 'mark_season_note_seen', 'my_stories_seen', 'mark_story_seen', 'hall_of_fame', 'owner_add_school', 'owner_add_school_domain',
  'owner_schools', 'owner_set_school_active', 'owner_set_school_contact', 'power_lobby_games', 'progress_rules',
  'save_my_avatar', 'save_my_home_layout', 'school_set_admin', 'school_set_default_class', 'server_time', 'set_my_favourite_trophies', 'set_my_maths_focus', 'space_lobby_games',
  'teacher_add_co_teacher', 'teacher_add_to_class', 'teacher_answer_warp', 'teacher_archive_class', 'teacher_bond_match_student',
  'teacher_clan_info', 'teacher_clan_maths_class', 'teacher_clan_maths_student', 'teacher_clans_new_season',
  'teacher_class_detail', 'teacher_class_events', 'teacher_class_overview', 'teacher_class_settings', 'teacher_class_skill_map', 'teacher_classes', 'teacher_create_class', 'teacher_create_group',
  'teacher_create_village', 'teacher_delete_group', 'teacher_delete_student', 'teacher_delete_village', 'teacher_end_maths_focus', 'teacher_extend_maths_focus',
  'teacher_gem_keep_class', 'teacher_gem_keep_student', 'teacher_lord_class', 'teacher_lord_student',
  'teacher_maths_focus_history', 'teacher_maths_focus_results', 'teacher_maths_focuses', 'teacher_monster_class', 'teacher_monster_student', 'teacher_move_pupil', 'teacher_move_student',
  'teacher_new_season', 'teacher_question_skips', 'teacher_remove_co_teacher', 'teacher_remove_from_class', 'teacher_rename_group', 'teacher_rename_village',
  'teacher_reset_clan', 'teacher_list_hero_names', 'teacher_reset_lord_hero', 'teacher_reset_name', 'teacher_reset_placement', 'teacher_ladder_caps', 'teacher_set_ladder_cap', 'teacher_training_excused', 'teacher_set_training_excused', 'teacher_ladder_taught', 'teacher_set_ladder_taught', 'teacher_reset_warp_code',
  'teacher_school_teachers', 'teacher_set_clan_maths', 'teacher_set_clan_raids', 'teacher_set_clan_typed_names', 'teacher_set_clans',
  'teacher_set_games', 'teacher_settings_changes', 'teacher_set_gem_keep', 'teacher_set_group_member', 'teacher_set_kingdom', 'teacher_set_maths_auto', 'teacher_set_hidden', 'teacher_set_lord', 'teacher_set_marble_maths', 'teacher_set_marble_rescue', 'teacher_set_maths_focus',
  'teacher_archery_summary', 'teacher_set_archery', 'teacher_set_archery_duels', 'teacher_set_lord_live_arena', 'teacher_set_clan_live_duels', 'teacher_set_play_other_classes', 'teacher_set_bond_match', 'teacher_set_mine', 'teacher_set_mine_maths', 'teacher_set_monsters', 'teacher_set_multiplayer', 'teacher_set_non_maths_games', 'teacher_set_unlimited_today', 'teacher_set_discount_today', 'teacher_set_question_skips', 'teacher_set_role', 'teacher_set_space_maths', 'teacher_set_students_choose_focus', 'teacher_set_trader', 'teacher_reset_trader', 'teacher_reset_my_turns', 'teacher_set_trader_forge', 'teacher_set_trader_forge_typing', 'teacher_clear_trader_names', 'teacher_trader_class_systems',
  'diamond_hall', 'teacher_diamond_class', 'teacher_diamond_student', 'teacher_diamond_restart', 'teacher_set_diamond',
  'teacher_set_isles', 'my_isles', 'isles_sky', 'teacher_isles_class', 'teacher_isles_student', 'teacher_reset_isles', 'teacher_isles_halls',
  'my_xmas', 'teacher_xmas_class', 'admin_xmas', 'admin_start_xmas', 'admin_stop_xmas',
  'my_holiday', 'teacher_holiday_class', 'admin_holidays', 'admin_set_holiday',
  'my_class_quest', 'my_class_quests', 'teacher_class_quests', 'teacher_start_class_quest', 'teacher_stop_class_quest', 'my_quest_rewards', 'use_quest_reward', 'set_my_title', 'my_titles', 'set_my_frame', 'my_frames',
  'my_chess_looks', 'set_chess_look', 'mark_chess_looks_seen',
  'trophy_shelves', 'teacher_set_beanstalk', 'teacher_beanstalk_student',
  'teacher_set_hop', 'teacher_hop_student',
  'teacher_set_pipi', 'teacher_pipi_student',
  'teacher_set_korora', 'teacher_korora_student',
  'teacher_set_weka', 'teacher_weka_student',
  'teacher_set_tui', 'teacher_tui_student',
  'teacher_set_pigeon', 'teacher_pigeon_student',
  'teacher_set_parrot', 'teacher_parrot_student',
  'teacher_set_lizard', 'teacher_lizard_student',
  'teacher_set_swamphen', 'teacher_swamphen_student',
  'teacher_set_robin', 'teacher_robin_student',
  'teacher_set_toonflap', 'teacher_toonflap_class', 'teacher_toonflap_student',
  'teacher_set_glyph', 'my_glyph', 'teacher_glyph_class', 'teacher_glyph_student',
  'teacher_set_orderup', 'teacher_orderup_class',
  'teacher_set_goblinstorm', 'my_goblinstorm', 'goblinstorm_guide_seen', 'buy_goblinstorm', 'goblinstorm_board',
  'teacher_set_circuit', 'teacher_set_circuit_maths', 'teacher_reset_circuit',
  'teacher_set_starweb', 'teacher_starweb_class',
  'teacher_set_bonkers',
  'teacher_set_potion', 'teacher_potion_class', 'potion_board', 'potion_stones_board',
  'teacher_set_neonjump', 'neonjump_board', 'teacher_neonjump_student', 'teacher_set_falcon', 'teacher_falcon_student', 'teacher_set_brawl', 'teacher_brawl_student', 'teacher_set_hivebound', 'teacher_hivebound_student', 'teacher_set_deepglow', 'teacher_deepglow_student', 'teacher_set_cinderwatch', 'teacher_set_hollow', 'teacher_hollow_class', 'teacher_set_cozy', 'teacher_cozy_student', 'teacher_set_snack', 'teacher_snack_student', 'teacher_set_spout', 'teacher_spout_student', 'teacher_set_thrill', 'teacher_thrill_student', 'teacher_set_merry', 'teacher_merry_student', 'teacher_set_menagerie', 'teacher_menagerie_student', 'teacher_set_claw', 'teacher_claw_student', 'teacher_set_blocky', 'teacher_blocky_student', 'teacher_set_citty', 'teacher_citty_student', 'teacher_set_klepto', 'teacher_klepto_student', 'teacher_set_boat', 'teacher_boat_student', 'teacher_set_salvage', 'teacher_salvage_student', 'teacher_set_squirm', 'teacher_squirm_student', 'teacher_set_pulsegrid', 'teacher_pulsegrid_student', 'teacher_set_golf', 'teacher_golf_student', 'teacher_set_catduck', 'teacher_catduck_student', 'teacher_set_cranky', 'teacher_cranky_student', 'teacher_set_snowdrift', 'teacher_snowdrift_student', 'teacher_set_halfpipe', 'teacher_halfpipe_student', 'teacher_set_quimble', 'teacher_quimble_student', 'teacher_set_attic', 'teacher_attic_student', 'teacher_set_whisker', 'teacher_whisker_student', 'teacher_set_doodle', 'teacher_doodle_student', 'teacher_set_plane', 'teacher_plane_student', 'teacher_set_crayon', 'teacher_crayon_student', 'teacher_set_rails', 'teacher_rails_student', 'teacher_set_match', 'teacher_match_student', 'teacher_set_moon', 'teacher_moon_student', 'teacher_set_rugby', 'teacher_rugby_student', 'teacher_set_safari', 'teacher_safari_student', 'teacher_set_discdogs', 'teacher_discdogs_student', 'teacher_set_hotair', 'teacher_hotair_student', 'teacher_set_parkour', 'teacher_parkour_student', 'teacher_set_kaiju', 'teacher_kaiju_student', 'teacher_set_derby', 'teacher_derby_student', 'teacher_set_magicstar', 'teacher_magicstar_student', 'teacher_set_fluff', 'teacher_fluff_student', 'teacher_set_slime', 'teacher_slime_student', 'teacher_set_skyway', 'teacher_skyway_student', 'teacher_set_tanks', 'teacher_tanks_student', 'teacher_set_wand', 'teacher_wand_student', 'teacher_set_roadster', 'teacher_roadster_student', 'teacher_set_wobble', 'teacher_wobble_student', 'teacher_set_hockey', 'teacher_hockey_student', 'teacher_set_fruit', 'teacher_fruit_student', 'teacher_set_hearthlight', 'teacher_hearthlight_student', 'teacher_set_reel', 'teacher_set_tinytown', 'teacher_tinytown_student', 'iron_board',
  'teacher_set_skybreak', 'teacher_skybreak_student',
  'teacher_set_bashers', 'teacher_bashers_student',
  'teacher_set_clay', 'teacher_clay_student',
  'teacher_set_mist', 'teacher_mist_student',
  'teacher_set_pingpong', 'teacher_pingpong_student',
  'teacher_set_blob', 'teacher_blob_student',
  'teacher_set_skijump', 'teacher_skijump_student',
  'teacher_set_hyperforge', 'teacher_hyperforge_student',
  'teacher_set_pelico', 'teacher_pelico_student',
  'teacher_set_waveriders', 'teacher_waveriders_student',
  'teacher_set_overdrive', 'teacher_overdrive_student',
  'teacher_set_pizza', 'teacher_pizza_student',
  'teacher_set_iron', 'my_iron', 'teacher_set_boostball',
  'teacher_set_century', 'teacher_century_week', 'my_century', 'my_century_days',
  'teacher_monster_aliens', 'monster_alien_board', 'teacher_set_monsters_alien',
  'teacher_progress_other_games', 'teacher_page_away', 'teacher_facts_checks', 'my_facts_check',
  'my_name_status', 'ask_for_my_name', 'cancel_my_name_request', 'teacher_name_requests', 'teacher_answer_name', 'teacher_name_history', 'teacher_made_up_name_back', 'teacher_give_name_scroll', 'teacher_name_scrolls',
  'achievements_board', 'hard_workers_board', 'achievements_by_game', 'recent_trophies', 'trophies_board', 'trophies_of', 'game_board', 'game_bests_board',
  'admin_trophy_season', 'admin_set_trophy_season', 'teacher_pupil_trophies', 'teacher_reset_avatar', 'teacher_new_trophies',
  'teacher_game_sets', 'teacher_save_game_set', 'teacher_use_game_set', 'teacher_delete_game_set',
  'teacher_set_decree',
  'teacher_foundational_class', 'teacher_quick_looks_class', 'teacher_junior_classes',
  'teacher_class_badges', 'teacher_renew_badge', 'teacher_add_pupils_by_email', 'teacher_find_pupils',
  'teacher_set_space_reactions', 'teacher_set_training_first', 'teacher_set_warp_mode', 'teacher_marker_report', 'teacher_ladder_moves', 'teacher_maths_week', 'teacher_school_pupils', 'teacher_student_card', 'teacher_student_detail', 'teacher_student_ladder', 'teacher_students',
  'teacher_training_student', 'trophies_of', 'teacher_unassigned_students', 'teacher_update_class', 'teacher_villages',
  'teacher_warp_requests', 'warp_join', 'warp_preview',
  'my_year', 'set_my_year', 'teacher_student_years', 'teacher_set_student_year', 'class_years',
  'maths_help_opened', 'maths_help_cancel', 'teacher_help_uses', 'maths_help_show', 'maths_help_watch', 'teacher_help_report',
  'maths_feedback_add', 'maths_feedback_list', 'maths_feedback_set_status',
  -- Admin > Ladder timing (20261202091436): the switched skills for everyone, the admin's list and switch.
  'ladder_timing_list', 'admin_ladder_timing', 'set_ladder_timing',
  -- Admin > Site health (20261209162007): anyone signed in sends errors (capped); only an admin reads the list.
  -- Avatar maker (20261224070100): the caller's own unlocked pieces.
  'my_avatar_items', 'mark_my_avatar_items_seen',
  'log_site_errors', 'site_errors_list',
  'teacher_pulse',
  -- Second review (20261223230109): Training answers for the parent report, and the class's hardest questions.
  'teacher_training_answered', 'teacher_class_hardest',
  -- Lesson videos (Khan Academy): a teacher sets one, the pupil sees and watches it.
  'teacher_set_lesson_video', 'teacher_lesson_videos', 'teacher_take_back_lesson_video', 'my_lesson_videos', 'lesson_video_seen',
  'assessment_selections_mine', 'assessment_selection_save', 'assessment_selection_delete', 'assessment_open', 'assessment_class_sittings', 'assessment_teacher_view', 'assessment_end', 'assessment_join', 'assessment_mine', 'assessment_save', 'assessment_hand_in',
  'assessment_class_marking', 'assessment_review', 'assessment_record_auto', 'assessment_set_mark',
  'assessment_report', 'assessment_school_sittings', 'teacher_assessment_results',
  'school_terms', 'admin_school_terms', 'admin_set_school_terms', 'admin_pulse_edges',
  -- Games that come out a few at a time (20261228073824): the plan, for admins, and what a signed-in person's settings read adds.
  'admin_game_releases', 'admin_set_game_releases', 'releases',
  'facts_check_open', 'facts_check_class_sittings', 'facts_check_teacher_view', 'facts_check_end', 'facts_check_pupil_state', 'facts_check_join',
  'set_my_subject', 'my_literacy', 'my_literacy_ladder', 'my_literacy_open', 'set_my_literacy_focus', 'literacy_open_class', 'teacher_class_literacy', 'my_word_game', 'save_word_game',
  -- Weekly spelling tests (docs/plans/spelling-tests/PLAN.md).
  'spelling_class', 'spelling_week_save', 'spelling_week_stage', 'spelling_set_colour', 'spelling_results', 'spelling_change_mark', 'spelling_let_again', 'spelling_ask', 'spelling_unask', 'spelling_open_class',
  'my_spelling', 'my_spelling_waiting', 'spelling_start', 'spelling_save', 'spelling_finish', 'spelling_practise', 'spelling_week_days', 'spelling_day_done'
] || (select array_agg(name) from t_game_functions),
  'signed-in users can call only this list of functions, and each game''s own two (each checks who is asking)');

select is_empty($$
  select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) as c where c like 'search_path=%')
$$, 'every function has a fixed search_path');

select set_eq($$
  select schemaname || '.' || tablename from pg_publication_tables where pubname = 'supabase_realtime'
$$, array['public.archery_duels', 'public.board_invites', 'public.card_game_seats', 'public.clan_duels', 'public.lord_clashes', 'public.mp_games', 'public.power_games', 'public.classlive_players', 'public.classlive_rooms', 'public.classlive_screens', 'public.showdown_feed', 'public.showdown_players', 'public.showdown_rooms', 'public.space_games'],
  'live updates are switched on for friend games, space games, Power Clash games, 101 seat rows, Archery classmate fights, Dragon Maths clashes, Clan Quest duels, board game invites, Class Showdown rooms and Class Live rooms only');

-- A table made by a future migration starts locked, even if it forgets to say so.
create table public.zz_security_test (id integer);
select ok(not has_table_privilege('anon', 'public.zz_security_test', 'select'), 'a new table is closed to signed-out visitors');
select ok(not has_table_privilege('authenticated', 'public.zz_security_test', 'select,insert,update,delete'),
  'a new table is closed to signed-in users until a migration opens it');
drop table public.zz_security_test;

-- ---- Students can't reach the score tables or the scoring code ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok('select * from public.scored_games', '42501', null, 'a student cannot read scores directly');
select throws_ok('select * from public.ratings', '42501', null, 'a student cannot read ratings directly');
select throws_ok('select * from public.achievements', '42501', null, 'a student cannot read achievements directly');
select throws_ok($$ insert into public.ratings values ('00000000-0000-0000-0000-00000000000a', 'chess', 2000, 50, 3) $$,
  '42501', null, 'a student cannot give themself a rating');
select throws_ok($$ select public.record_bot_game('00000000-0000-0000-0000-00000000000a', 'chess', 'medium', 'white',
    array['e2e4'], 'won', 'checkmate', 10, true) $$, '42501', null, 'a student cannot save a bot game directly');
select throws_ok($$ select public.record_space_bot_game('00000000-0000-0000-0000-00000000000a', 'easy', 'first',
    array['roll'], 'won', 'docked', 10, true, '{"seed":"s1-made-up"}') $$, '42501', null,
  'a student cannot save a space game directly');
select throws_ok($$ select public.record_101_bot_game('00000000-0000-0000-0000-00000000000a', 'easy', 'first',
    array['peek'], 'won', 'finished', 10, true, '{"seed":"s1-made-up"}') $$, '42501', null,
  'a student cannot save a 101 game directly');
select throws_ok('select public.rebuild_progress()', '42501', null, 'a student cannot rebuild the scores');
select throws_ok('select public.mp_tidy()', '42501', null, 'a student cannot run the tidy-up');
select throws_ok('select public.space_tidy()', '42501', null, 'a student cannot run the space tidy-up');
select throws_ok($$ select public.space_add_reaction('10000000-0000-0000-0000-000000000002', 0, '🚀') $$, '42501', null,
  'a student cannot send a reaction without the server');
select throws_ok($$ select * from public.space_player_status('00000000-0000-0000-0000-00000000000b') $$, '42501', null,
  'a student cannot look up another player''s status for space games');
select throws_ok($$ select * from public.power_player_status('00000000-0000-0000-0000-00000000000b') $$, '42501', null,
  'a student cannot look up another player''s status for Power Clash games');
select throws_ok('select public.power_tidy()', '42501', null, 'a student cannot run the Power Clash tidy-up');
select throws_ok($$ select public.score_power_game(g) from public.power_games g $$, '42501', null,
  'a student cannot run Power Clash scoring');
select throws_ok($$ select public.mp_player_status('00000000-0000-0000-0000-00000000000b') $$, '42501', null,
  'a student cannot look up another player''s status');
select throws_ok($$ select public.points_total('00000000-0000-0000-0000-00000000000b') $$, '42501', null,
  'a student cannot look up another player''s points');

-- ---- Teacher tools: students, and teachers whose token isn't a school one ----
select throws_ok('select * from public.teacher_students()', '42501', null, 'a student cannot list everyone');
select throws_ok($$ select public.teacher_student_detail('00000000-0000-0000-0000-00000000000b') $$, '42501', null,
  'a student cannot see another student''s details');
select throws_ok($$ select public.teacher_new_season('NEW SEASON') $$, '42501', null, 'a student cannot start a new season');
select throws_ok('select public.teacher_set_multiplayer(false)', '42501', null, 'a student cannot pause friend games');
select throws_ok('select public.teacher_set_space_reactions(true)', '42501', null, 'a student cannot switch on reactions');
select throws_ok($$select public.teacher_set_space_maths('on')$$, '42501', null, 'a student cannot change the maths switch');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@gmail.com');
select throws_ok('select * from public.teacher_students()', '42501', null,
  'a teacher''s ID with a non-school email in the token gets no teacher powers');

-- ---- The private "who's here" channel for a friend game ----
select pg_temp.reset();
insert into public.mp_games (id, game, code, created_by, first_player, second_player, status, started_at, turn_started_at)
values ('10000000-0000-0000-0000-000000000001', 'chess', 'KMTPX', '00000000-0000-0000-0000-00000000000a',
  '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'playing', now(), now());
insert into realtime.messages (topic, extension, payload, private)
values ('mp-game:10000000-0000-0000-0000-000000000001', 'presence', '{"here":true}', true);

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select set_config('realtime.topic', 'mp-game:10000000-0000-0000-0000-000000000001', true);
select lives_ok($$ insert into realtime.messages (topic, extension, payload, private)
  values ('mp-game:10000000-0000-0000-0000-000000000001', 'presence', '{"here":true}', true) $$,
  'a player can say they''re here');
select throws_ok($$ insert into realtime.messages (topic, extension, payload, event, private)
  values ('mp-game:10000000-0000-0000-0000-000000000001', 'broadcast', '{"text":"hi"}', 'chat', true) $$,
  '42501', null, 'a player cannot send messages on the channel (no hidden chat)');
select is((select count(*)::int from realtime.messages where topic = 'mp-game:10000000-0000-0000-0000-000000000001'), 2,
  'a player can see who''s here');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz');
select set_config('realtime.topic', 'mp-game:10000000-0000-0000-0000-000000000001', true);
select is((select count(*)::int from realtime.messages where topic = 'mp-game:10000000-0000-0000-0000-000000000001'), 0,
  'someone else cannot listen in on the game''s channel');
select throws_ok($$ insert into realtime.messages (topic, extension, payload, private)
  values ('mp-game:10000000-0000-0000-0000-000000000001', 'presence', '{"here":true}', true) $$,
  '42501', null, 'someone else cannot join the game''s channel');
select is((select count(*)::int from public.mp_games), 0, 'someone else cannot read the game');
select ok(not public.is_player_in('mp-game:10000000-0000-0000-0000-000000000001'), 'and is not counted as a player in it');

-- ---- The "who's here" channel for a space game: presence only, players only ----
select pg_temp.reset();
insert into public.space_games (id, code, host, seat1, seat2, status, setup, rockets, seat_info, state)
values ('10000000-0000-0000-0000-000000000002', 'KMTPY', '00000000-0000-0000-0000-00000000000a',
  '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', 'playing', '{}', 2, '[]', '{}');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select set_config('realtime.topic', 'space-game:10000000-0000-0000-0000-000000000002', true);
select lives_ok($$ insert into realtime.messages (topic, extension, payload, private)
  values ('space-game:10000000-0000-0000-0000-000000000002', 'presence', '{"here":true}', true) $$,
  'a space player can say they''re here');
select throws_ok($$ insert into realtime.messages (topic, extension, payload, event, private)
  values ('space-game:10000000-0000-0000-0000-000000000002', 'broadcast', '{"text":"hi"}', 'chat', true) $$,
  '42501', null, 'a space player cannot send messages on the channel (no hidden chat)');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz');
select set_config('realtime.topic', 'space-game:10000000-0000-0000-0000-000000000002', true);
select throws_ok($$ insert into realtime.messages (topic, extension, payload, private)
  values ('space-game:10000000-0000-0000-0000-000000000002', 'presence', '{"here":true}', true) $$,
  '42501', null, 'someone else cannot join a space game''s channel');
select pg_temp.reset();

-- ---- Saving the same bot game twice ----
select pg_temp.act_as_server();
create temporary table saves (n integer, id uuid) on commit drop;
grant all on saves to service_role;
insert into saves select 1, public.record_bot_game('00000000-0000-0000-0000-00000000000a', 'chess', 'medium', 'white',
  array['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6','h5f7','a7a6','a2a3','a6a5','b2b3','a5a4','c2c3','h7h6',
        'd2d3','h6h5','e1d1','h5h4','d1e2','h4h3'], 'lost', 'resigned', 10, true);
insert into saves select 2, public.record_bot_game('00000000-0000-0000-0000-00000000000a', 'chess', 'medium', 'white',
  array['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6','h5f7','a7a6','a2a3','a6a5','b2b3','a5a4','c2c3','h7h6',
        'd2d3','h6h5','e1d1','h5h4','d1e2','h4h3'], 'lost', 'resigned', 10, true);
select pg_temp.reset();
select is((select count(distinct id)::int from saves), 1, 'sending the same game twice hands back the saved game');
select is((select count(*)::int from public.bot_games where player = '00000000-0000-0000-0000-00000000000a'), 1,
  'and saves it only once');
select is((select count(*)::int from public.scored_games where player = '00000000-0000-0000-0000-00000000000a'), 1,
  'and scores it only once');

select pg_temp.act_as_server();
select lives_ok($$ select public.record_bot_game('00000000-0000-0000-0000-00000000000a', 'chess', 'medium', 'white',
  array['e2e4'], 'lost', 'resigned', 1, false) $$, 'a short game that earns nothing...');
select lives_ok($$ select public.record_bot_game('00000000-0000-0000-0000-00000000000a', 'chess', 'medium', 'white',
  array['e2e4'], 'lost', 'resigned', 1, false) $$, '...can be played the same way again');
select pg_temp.reset();
select is((select count(*)::int from public.bot_games where player = '00000000-0000-0000-0000-00000000000a'), 3,
  'and both short games are kept in the history');

select * from finish();
rollback;
