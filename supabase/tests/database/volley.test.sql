-- Blobby Beach Volley (migration 20261222215702_volley.sql, id volley): its place in the hub. Its matches, questions and saves are the shared
-- ones, tested in duo.test.sql. Run: scripts/plain-db.sh test supabase/tests/database/volley.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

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

select is((select count(*)::int from public.app_settings where not volley_enabled), 0, 'the game is on for every class to start');
select is((select count(*)::int from public.duo_games where id = 'volley'), 1, 'it is on the two-player list');
select is((select count(*)::int from public.achievement_types where game = 'volley'), 9, 'it has nine achievements');
select is((select count(*)::int from public.game_measures where game = 'volley'), 4, 'and four boards');
select ok(public.century_turns_games()::text like '%volley%', 'it is on the Bonus Turns Day list');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.volley_saves $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select public.teacher_set_volley(true) $$, null, null, '... or switch the game');
select throws_ok($$ select public.volley_counts(auth.uid()) $$, '42501', null, '... or call the hub''s hooks');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_volley(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select lives_ok($$ select public.teacher_set_unlimited_today('volley', true, current_setting('test.cls')::uuid) $$, '... and give unlimited rivals today');
select pg_temp.reset();
select is((select volley_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, 'it stays off');

insert into public.duo_players (player, game) values (pg_temp.id('0a'), 'volley');
update public.duo_players set finishes = 80, finish_days = 19, friends = 6, friend_wins = 5, right_count = 60,
  won = '{"stars": 30, "look": 4, "gold": 7, "double": 2}',
  stash = '{"best": {"king": 9, "rally": 21, "points": 140, "stars": 12}}' where player = pg_temp.id('0a');
select is(public.volley_counts(pg_temp.id('0a')),
  '{"volley_finishes": 80, "volley_finish_days": 19, "volley_friends": 6, "volley_friend_wins": 5, "volley_maths_right": 60, "volley_won_stars_maths_right": 30, "volley_won_look_maths_right": 4, "volley_won_gold_maths_right": 7}'::jsonb,
  'the achievements count the shared tallies');
select is((select string_agg(m.id || '=' || (case when m.path = '{}' then to_jsonb(v) -> m.src_col else (to_jsonb(v) -> m.src_col) #> m.path end)::text, ' ' order by m.sort)
  from public.game_measures m, public.volley_saves v where m.game = 'volley' and v.player = pg_temp.id('0a')),
  'friendwins=5 king=9 rally=21 points=140', 'the boards read the save the game writes');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'volley-trophy'), 0, 'no trophy after 19 days');
update public.duo_players set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'volley-trophy'), 1, 'the Golden Beach Ball Trophy after 20');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((public.teacher_volley_student(pg_temp.id('0a')) ->> 'finishes')::int, 80, 'a teacher sees how a pupil is going');
select pg_temp.reset();
select is((select count(*)::int from public.quest_kinds where id like 'volley-%'), 2, 'it has two class quests');
select * from finish();
rollback;
