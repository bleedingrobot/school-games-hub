-- Boost Ball (migration 20261218042102, id boostball): progress, matches, the switch, the hub hooks and the trophies.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh boostball, then scripts/scratch-test.sh boostball supabase/tests/database/boostball.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(23);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.act_as_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
-- Two matches, four goals, a hat-trick, the Rookie Cup won, three cars owned.
create function pg_temp.progress(cups integer, goals integer) returns jsonb language sql as $$
  select jsonb_build_object('cup', cups + 1, 'round', 0, 'cupsWon', cups, 'matches', 2, 'wins', 1, 'draws', 0, 'goals', goals, 'hattricks', 1,
    'coins', 40, 'owned', jsonb_build_array('hatch', 'sports', 'suv', 'paint-blue', 'boost-fire'),
    'fitted', jsonb_build_object('car', 'hatch', 'paint', 'paint-blue', 'boost', 'boost-fire'), 'guideDone', true, 'bestWinBy', 2)
$$;

-- ---- On to start ----
select is((select count(*)::int from public.app_settings where not boostball_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.boostball_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.boostball_matches $$, '42501', null, '... or the matches (with their answers)');
select throws_ok($$ select public.boostball_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.boostball_match(auth.uid(), '123456') $$, '42501', null, '... or read a match through the server functions');
select throws_ok($$ select public.boostball_finish(auth.uid(), '123456', 0, '{}', 9, 0, 'win', 1, 99) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.boostball_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own coins');
select throws_ok($$ select public.teacher_set_boostball(false) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_boostball(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch the game off for a class');
select throws_ok($$ select public.teacher_set_boostball(null, current_setting('test.cls')::uuid) $$, '22023', null, '... but must give a setting');
select lives_ok($$ select public.teacher_set_unlimited_today('boostball', true, current_setting('test.cls')::uuid) $$, 'a teacher can give an Unlimited today day to Boost Ball');
select pg_temp.reset();
select is((select not boostball_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the switch stays');
select is((select s.unlimited_days ? 'boostball' from public.app_settings s where s.id = public.settings_id_of(pg_temp.id('0e'))), true, '... and Unlimited today is set');

-- ---- A match: started once, each answer marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.boostball_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.boostball_start(pg_temp.id('0a'), '123456', (now() at time zone 'Pacific/Auckland')::date, 'league', 1, 0, 1, 0.15, '[{"answer": 42}]'), 'a match starts');
select ok(not public.boostball_start(pg_temp.id('0a'), '123456', (now() at time zone 'Pacific/Auckland')::date, 'league', 1, 0, 1, 0.15, '[]'), 'a seed is used once per pupil');
select ok(public.boostball_claim(pg_temp.id('0a'), '123456', 0, true) and not public.boostball_claim(pg_temp.id('0a'), '123456', 0, false), 'an answer is marked once');
select ok(public.boostball_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 4), 3, 1, 'win', 1, 35)
  and not public.boostball_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(1, 7), 3, 1, 'win', 1, 35), 'the match finishes once, making the pupil''s progress');
select is(public.boostball_matches_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 1}'::jsonb, 'matches today are counted');
select ok(public.boostball_start(pg_temp.id('0a'), '654321', (now() at time zone 'Pacific/Auckland')::date, 'quick', 0, 0, 2, 0.35, '[]')
  and public.boostball_quit(pg_temp.id('0a'), '654321') and not public.boostball_quit(pg_temp.id('0a'), '654321'), 'a quit match closes once');
select pg_temp.reset();

-- ---- In the hub and the trophies ----
select ok(exists (select 1 from public.hub_games where id = 'boostball' and switch_column = 'boostball_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Boost Ball is registered with its hooks and keeps its achievements through New Season');
select is(public.boostball_counts(pg_temp.id('0a')),
  '{"boostball_matches": 2, "boostball_goals": 4, "boostball_hattricks": 1, "boostball_cups": 1, "boostball_cars": 3}'::jsonb,
  'matches, goals, hat-tricks, cups won and cars owned are counted from the progress');
select pg_temp.act_as_server();
select public.boostball_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(4, 100));
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy like 'boostball-%'),
  array['boostball-champions', 'boostball-golden-boot', 'boostball-star-pic'], 'four cups and 100 goals give the Champions Cup and the Golden Boot (and the Rocket Superstar picture, 20261218112603)');

select * from finish();
rollback;
