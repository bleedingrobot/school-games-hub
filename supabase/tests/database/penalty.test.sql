-- Penalty Shootout (migration 20261222223329_penalty.sql, id penalty): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/penalty.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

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

select is((select count(*)::int from public.app_settings where not penalty_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'penalty'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'penalty'), 10, 'it has ten achievements');
select is((select count(*)::int from public.game_measures where game = 'penalty'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%penalty%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.penalty_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_penalty(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.penalty_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_penalty(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('penalty', true, current_setting('test.cls')::uuid) $$, '... and give unlimited rivals today');
select pg_temp.reset();
select is((select penalty_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'penalty');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, friend_wins = 5, right_count = 30,
  sums = '{"saves": 15}', won = '{"power": 12, "look": 3}' where player = pg_temp.id('0a');
select is(public.penalty_counts(pg_temp.id('0a')),
  '{"penalty_finishes": 80, "penalty_finish_days": 19, "penalty_friends": 6, "penalty_friend_wins": 5, "penalty_maths_right": 30, "penalty_power_maths_right": 12, "penalty_look_maths_right": 3, "penalty_saves": 15}'::jsonb,
  'the achievements count the shared tallies');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'penalty-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'penalty-trophy'), 1, 'the Golden Gloves Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_penalty_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'penalty-%'), 2, 'it has two class quests');
select * from finish();
rollback;
