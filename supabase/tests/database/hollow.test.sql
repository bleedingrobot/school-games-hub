-- Harvest Hollow (migration 20261218041340, id hollow): the farm row, the switch and the hub hooks.
-- Pupils can't read or change any of it directly (the row holds the questions' answers); the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh hollow, then scripts/scratch-test.sh hollow supabase/tests/database/hollow.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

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
create function pg_temp.act_as_server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.row(best integer, orders integer, harvested integer, right_all integer) returns jsonb language sql as $$
  select jsonb_build_object('farm', jsonb_build_object('coins', 10, 'best', best, 'level', best, 'ordersDone', orders, 'harvested', harvested),
    'batch', jsonb_build_object('seed', 'abc', 'list', jsonb_build_array(jsonb_build_object('answer', 42))),
    'slot', 0, 'day', ((now() at time zone 'Pacific/Auckland')::date)::text, 'rightToday', 7, 'rightAll', right_all)
$$;

select is((select bool_and(hollow_enabled) from public.app_settings), true, 'the game is on everywhere (the code switch keeps it from pupils)');
select is((select count(*)::int from public.achievement_types where game = 'hollow'), 22, 'Harvest Hollow has 22 achievements');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.hollow_farms $$, '42501', null, 'a pupil cannot read any farm (or the answers in it)');
select throws_ok($$ select public.hollow_load(auth.uid()) $$, '42501', null, '... or load one through the server functions');
select throws_ok($$ select public.hollow_save(auth.uid(), 0, '{"farm": {"coins": 1e15}}') $$, '42501', null, '... or save any coins they like');
select throws_ok($$ select public.teacher_set_hollow(false) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The server saves only while the version matches ----
select pg_temp.act_as_server();
select is(public.hollow_load(pg_temp.id('0a')), null, 'a new pupil has no farm yet');
select ok(public.hollow_save(pg_temp.id('0a'), 0, pg_temp.row(1, 0, 0, 0)), 'the first save');
select ok(not public.hollow_save(pg_temp.id('0a'), 0, pg_temp.row(1, 0, 0, 0)), '... once (a second first save is refused)');
select ok(public.hollow_save(pg_temp.id('0a'), 1, pg_temp.row(5, 1, 30, 1)), 'a save while the version matches');
select ok(not public.hollow_save(pg_temp.id('0a'), 1, pg_temp.row(9, 9, 1, 1)), '... but not from a stale tab');
select is(public.hollow_load(pg_temp.id('0a')) -> 'version', '2'::jsonb, 'the version moved on');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'hollow-farm'), 1, 'farm level 5 wins the Harvest Hollow Trophy');
select throws_ok($$ select public.hollow_save(pg_temp.id('0a'), 2, '{"nope": 1}') $$, '22023', null, 'a row with no farm is refused');
select pg_temp.reset();
select is(public.hollow_counts(pg_temp.id('0a')), '{"hollow_level": 5, "hollow_orders": 1, "hollow_harvest": 30, "hollow_places": 0, "hollow_hearts": 0, "hollow_golden": 0, "hollow_ribbons": 0}'::jsonb, 'the achievements count the best level, orders filled and crops harvested');

-- ---- Fix the Valley and the big farm ----
select pg_temp.act_as_server();
select ok(public.hollow_save(pg_temp.id('0a'), 2, jsonb_set(pg_temp.row(25, 1, 30, 1), '{farm,fixed}', '3')), 'a save with 3 places fixed at farm level 25');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('hollow-valley', 'hollow-master')),
  array['hollow-master', 'hollow-valley'], '... wins the Valley Hero and Farm Master trophies');
select is(public.hollow_counts(pg_temp.id('0a')) -> 'hollow_places', '3'::jsonb, '... and counts the places');

select pg_temp.act_as_server();
select public.hollow_save(pg_temp.id('0a'), 3, jsonb_set(pg_temp.row(25, 1, 30, 1), '{farm}',
  pg_temp.row(25, 1, 30, 1) -> 'farm' || '{"fixed": 3, "hearts": 10, "goldenKinds": 6, "blue": 3}'));
select pg_temp.reset();
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy in ('hollow-friends', 'hollow-golden', 'hollow-fair')), 3,
  'hearts, golden crops and blue ribbons win their trophies');

-- ---- The teacher ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is(public.teacher_hollow_class(current_setting('test.cls')::uuid) - 'players',
  '{"level": 25, "orders": 1, "rightToday": 7}'::jsonb, 'the teacher sees the best level, orders filled and right answers today');
select lives_ok($$ select public.teacher_set_hollow(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');

select * from finish();
rollback;
