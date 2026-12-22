-- Egg Attack (migration 20261222232315_egg.sql, id egg): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/egg.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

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

select is((select count(*)::int from public.app_settings where not egg_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'egg'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'egg'), 10, 'it has ten achievements');
select is((select count(*)::int from public.game_measures where game = 'egg'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%egg%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.egg_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_egg(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.egg_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_egg(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('egg', true, current_setting('test.cls')::uuid) $$, '... and give unlimited nests today');
select pg_temp.reset();
select is((select egg_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'egg');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, right_count = 30,
  sums = '{"won": 10, "fed": 20, "shooed": 100, "downs": 3}',
  bests = '{"waves": 8, "low": 90}', stash = '{"board": {"nests": 12, "stars": 28, "watch": 9, "fast": 47}}' where player = pg_temp.id('0a');
select is(public.egg_counts(pg_temp.id('0a')),
  '{"egg_finishes": 80, "egg_finish_days": 19, "egg_friends": 6, "egg_maths_right": 30, "egg_won": 10, "egg_fed": 20, "egg_shooed": 100, "egg_waves": 8}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'egg-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'egg-trophy'), 1, 'the Golden Egg Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_egg_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
-- The boards read the save.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('egg', 'nests', 'school') #> '{rows,0,value}', '12'::jsonb, 'the nests board reads the save');
select is(public.game_bests_board('egg', 'stars', 'school') #> '{rows,0,value}', '28'::jsonb, 'the stars board reads the save');
select is(public.game_bests_board('egg', 'watch', 'school') #> '{rows,0,value}', '9'::jsonb, 'the Egg Watch board reads the save');
select is(public.game_bests_board('egg', 'fast', 'school') #> '{rows,0,value}', '47'::jsonb, 'the fastest board reads the save');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'egg-%'), 2, 'it has two class quests');
select * from finish();
rollback;
