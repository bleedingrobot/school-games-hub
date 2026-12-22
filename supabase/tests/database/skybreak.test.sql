-- Skybreak Protocol (migration 20261221195429_skybreak.sql, id skybreak): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh skybreak, then scripts/scratch-test.sh skybreak supabase/tests/database/skybreak.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(36);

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

select is((select count(*)::int from public.app_settings where not skybreak_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.skybreak_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.skybreak_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.skybreak_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.skybreak_claim(auth.uid(), '123456', 0, true, 'plane') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.skybreak_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.teacher_set_skybreak(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_skybreak(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select skybreak_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set skybreak_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.skybreak_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.skybreak_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.skybreak_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.skybreak_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.skybreak_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.skybreak_claim(pg_temp.id('0a'), '123456', 0, true, 'power'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.skybreak_claim(pg_temp.id('0a'), '123456', 0, false, 'power'), null, '... once');
select throws_ok($$ select public.skybreak_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'dive') $$, '22023', null, 'only the maths moments count');
select is(public.skybreak_claim(pg_temp.id('0a'), '123456', 1, false, 'plane'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.skybreak_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.skybreak_load(pg_temp.id('0a')) -> 'tallies', '{"power": 1, "heal": 0, "plane": 0, "bonus": 0, "visits": 1, "days": 1}'::jsonb, 'right answers and the visit are tallied');
select ok(public.skybreak_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.skybreak_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.skybreak_save(pg_temp.id('0b'), 0, jsonb_build_object('text', repeat('x', 59000))), 'a first stash save lands, even a big one (12 saved planes)');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'skybreak' and switch_column = 'skybreak_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Skybreak Protocol is registered with its hooks');
select is(public.skybreak_counts(pg_temp.id('0a')) -> 'skybreak_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'skybreak');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'skybreak-first')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'skybreak-power5'), '... and First Set with it, but not Powered Up (5 needed)');

-- ---- The Golden Skybreak Trophy: 20 different days ----
update public.skybreak_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'skybreak-trophy'), 0, 'no Golden Skybreak Trophy at 19 days');
update public.skybreak_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'skybreak-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a finished visit counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'skybreak-%'), 2, 'Skybreak Protocol has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'skybreak-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.skybreak_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another visit starts');
select ok((public.skybreak_claim(pg_temp.id('0a'), '900001', 0, false, 'heal') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.skybreak_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.skybreak_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'skybreak_finishes'), 1, 'only the finished visit counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_skybreak_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%skybreak_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Skybreak Protocol block and still has the others');

select * from finish();
rollback;
