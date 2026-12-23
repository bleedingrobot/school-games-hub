-- Cuttle Cove (migration 20261223210315_cuttle.sql, id cuttle): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/cuttle.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;
create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;

select is((select count(*)::int from public.app_settings where not cuttle_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'cuttle'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'cuttle'), 9, 'it has nine achievements');
select is((select count(*)::int from public.game_measures where game = 'cuttle'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%cuttle%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.cuttle_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_cuttle(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.cuttle_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_cuttle(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('cuttle', true, current_setting('test.cls')::uuid) $$, '... and give unlimited rivals today');
select pg_temp.reset();
select is((select cuttle_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'cuttle');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, friend_wins = 5, right_count = 32, stash = '{"beaten": 7, "total": 17, "deep": 9, "quick": 4}',
  sums = '{"scuttled": 15}', won = '{"pearls": 27, "air": 5}' where player = pg_temp.id('0a');
select is(public.cuttle_counts(pg_temp.id('0a')),
  '{"cuttle_finishes": 80, "cuttle_finish_days": 19, "cuttle_friends": 6, "cuttle_friend_wins": 5, "cuttle_maths_right": 32, "cuttle_pearl_maths_right": 27, "cuttle_air_maths_right": 5, "cuttle_scuttled": 15}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'cuttle-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'cuttle-trophy'), 1, 'the Golden Cuttlefish after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_cuttle_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'cuttle-%'), 2, 'it has two class quests');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('cuttle', 'stars', 'school') #> '{rows,0,value}', '17'::jsonb, 'the boards read the save: stars');
select is(public.game_bests_board('cuttle', 'deep', 'school') #> '{rows,0,value}', '900'::jsonb, '... the dive in metres');
select is(public.game_bests_board('cuttle', 'quick', 'school') #> '{rows,0,value}', '4'::jsonb, '... and the fastest win');
select pg_temp.reset();
select * from finish();
rollback;
