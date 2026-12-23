-- Tower Tussle (migration 20261223195003_tussle.sql, id tussle): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/tussle.test.sql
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

select is((select count(*)::int from public.app_settings where not tussle_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'tussle'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'tussle'), 9, 'it has nine achievements');
select is((select count(*)::int from public.game_measures where game = 'tussle'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%tussle%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.tussle_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_tussle(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.tussle_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_tussle(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('tussle', true, current_setting('test.cls')::uuid) $$, '... and give unlimited rivals today');
select pg_temp.reset();
select is((select tussle_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'tussle');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, friend_wins = 5, right_count = 32, stash = '{"beaten": 7, "climb": 9, "bump": 31}',
  sums = '{"bumped": 200}', won = '{"stars": 27, "mend": 5}' where player = pg_temp.id('0a');
select is(public.tussle_counts(pg_temp.id('0a')),
  '{"tussle_finishes": 80, "tussle_finish_days": 19, "tussle_friends": 6, "tussle_friend_wins": 5, "tussle_maths_right": 32, "tussle_star_maths_right": 27, "tussle_mend_maths_right": 5, "tussle_bumped": 200}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'tussle-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'tussle-trophy'), 1, 'the Golden Tower Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_tussle_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'tussle-%'), 2, 'it has two class quests');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('tussle', 'rivals', 'school') #> '{rows,0,value}', '7'::jsonb, 'the boards read the save: rivals');
select is(public.game_bests_board('tussle', 'climb', 'school') #> '{rows,0,value}', '9'::jsonb, '... the climb');
select is(public.game_bests_board('tussle', 'bump', 'school') #> '{rows,0,value}', '31'::jsonb, '... and the biggest bump');
select pg_temp.reset();
select * from finish();
rollback;
