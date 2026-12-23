-- Booster Draft (migration 20261223210841_booster.sql, id booster): its place in the hub. Its questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/booster.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(27);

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

select is((select count(*)::int from public.app_settings where not booster_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'booster'), 1, 'it uses the shared questions and saves');
select is((select count(*)::int from public.achievement_types where game = 'booster'), 9, 'it has nine achievements');
select is((select count(*)::int from public.game_measures where game = 'booster'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%booster%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.booster_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_booster(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.booster_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_booster(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('booster', true, current_setting('test.cls')::uuid) $$, '... and give unlimited tables today');
select pg_temp.reset();
select is((select booster_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'booster');
update public.duo_players set finishes = 60, finish_days = 19, friends = 6, friend_wins = 3, right_count = 52, stash = '{"beaten": 7, "far": 9, "stickers": 31}',
  sums = '{"battles": 20, "class": 6}', won = '{"snack": 40, "parade": 12}' where player = pg_temp.id('0a');
select is(public.booster_counts(pg_temp.id('0a')),
  '{"booster_finishes": 60, "booster_finish_days": 19, "booster_class": 6, "booster_class_wins": 3, "booster_battles": 20, "booster_maths_right": 52, "booster_snack_maths_right": 40, "booster_parade_maths_right": 12}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'booster-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'booster-trophy'), 1, 'the Golden Booster Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_booster_student(pg_temp.id('0a')) ->> 'finishes')::int, 60, 'a teacher sees how a pupil is going');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'booster-%'), 2, 'it has two class quests');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('booster', 'tour', 'school') #> '{rows,0,value}', '7'::jsonb, 'the boards read the save: Tour tables');
select is(public.game_bests_board('booster', 'parade', 'school') #> '{rows,0,value}', '9'::jsonb, '... the Parade');
select is(public.game_bests_board('booster', 'stickers', 'school') #> '{rows,0,value}', '31'::jsonb, '... and the stickers');
select throws_ok($$ select public.booster_rooms(auth.uid()) $$, '42501', null, 'a pupil cannot ask for a table past the server function');
select throws_ok($$ select public.booster_finish(auth.uid(), 'x', true, '{}', '{}') $$, '42501', null, '... or count a class draft');
select pg_temp.reset();

-- The class tables.
insert into public.class_members (class_id, student_id) values (current_setting('test.cls')::uuid, pg_temp.id('0a')) on conflict do nothing;
select is(public.booster_rooms(pg_temp.id('0a')) #>> '{rooms,0,id}', current_setting('test.cls'), 'a pupil may sit at their own class''s table');
select is((public.booster_rooms(pg_temp.id('0e')) ->> 'teacher')::boolean, true, 'a teacher at the tables of the classes they teach');
update public.profiles set hidden = true where id = pg_temp.id('0a');
select is(public.booster_rooms(pg_temp.id('0a')), null, 'a hidden pupil has no class table');
update public.profiles set hidden = false where id = pg_temp.id('0a');
select is(public.booster_finish(pg_temp.id('0a'), 'room:1', true, '{"battles": 3, "class": 1}', '{"crowns": 9}'), true, 'a finished class draft counts');
select is(public.booster_finish(pg_temp.id('0a'), 'room:1', true, '{"battles": 3, "class": 1}', '{"crowns": 9}'), false, '... once');
select is((select jsonb_build_array(finishes, friend_wins, sums -> 'battles', bests -> 'crowns') from public.duo_players where player = pg_temp.id('0a') and game = 'booster'), '[61, 4, 23, 9]'::jsonb, '... with its win and battles');
select * from finish();
rollback;
