-- Magnet Mates (migration 20261222224317_mates.sql, id mates): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/mates.test.sql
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

select is((select count(*)::int from public.app_settings where not mates_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'mates'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'mates'), 10, 'it has ten achievements');
select is((select count(*)::int from public.game_measures where game = 'mates'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%mates%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.mates_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_mates(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.mates_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_mates(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('mates', true, current_setting('test.cls')::uuid) $$, '... and give unlimited levels today');
select pg_temp.reset();
select is((select mates_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'mates');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, right_count = 30,
  sums = '{"levels": 12, "bolts": 15, "stars": 20, "big": 2, "rushes": 5}',
  stash = '{"board": {"levels": 12, "stars": 28, "bolts": 17, "rush": 9}}' where player = pg_temp.id('0a');
select is(public.mates_counts(pg_temp.id('0a')),
  '{"mates_finishes": 80, "mates_finish_days": 19, "mates_friends": 6, "mates_maths_right": 30, "mates_bolts": 15, "mates_stars": 20, "mates_big": 2, "mates_rushes": 5}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'mates-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'mates-trophy'), 1, 'the Golden Magnet Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_mates_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
-- The boards read the save.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('mates', 'levels', 'school') #> '{rows,0,value}', '12'::jsonb, 'the levels board reads the save');
select is(public.game_bests_board('mates', 'stars', 'school') #> '{rows,0,value}', '28'::jsonb, 'the stars board reads the save');
select is(public.game_bests_board('mates', 'rush', 'school') #> '{rows,0,value}', '9'::jsonb, 'the rush board reads the save');
select is(public.game_bests_board('mates', 'bolts', 'school') #> '{rows,0,value}', '17'::jsonb, 'the bolts board reads the save');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'mates-%'), 2, 'it has two class quests');
select * from finish();
rollback;
