-- Mini Golf (migration 20261220180714_golf.sql, id golf): saves, maths sets, rounds, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh golf, then scripts/scratch-test.sh golf supabase/tests/database/golf.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(39);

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

select is((select count(*)::int from public.app_settings where not golf_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.golf_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.golf_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.golf_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.golf_claim(auth.uid(), '123456', 0, true, 'ball') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.golf_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.golf_round(auth.uid(), 0) $$, '42501', null, '... or count a round');
select throws_ok($$ select public.teacher_set_golf(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_golf(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select golf_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set golf_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.golf_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.golf_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.golf_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.golf_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.golf_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.golf_claim(pg_temp.id('0a'), '123456', 0, true, 'line'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.golf_claim(pg_temp.id('0a'), '123456', 0, false, 'line'), null, '... once');
select throws_ok($$ select public.golf_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the three moments count');
select is(public.golf_claim(pg_temp.id('0a'), '123456', 1, false, 'ball'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.golf_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.golf_load(pg_temp.id('0a')) -> 'tallies', '{"line": 1, "mulligan": 0, "ball": 0, "visits": 1, "days": 1, "rounds": 0, "roundDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.golf_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.golf_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.golf_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select ok(public.golf_round(pg_temp.id('0a'), 90000), 'a round counts');
select ok(not public.golf_round(pg_temp.id('0a'), 90000), '... but not another one straight after');
select ok(public.golf_round(pg_temp.id('0a'), 0), '... unless the gap has passed');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'golf' and switch_column = 'golf_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Mini Golf is registered with its hooks');
select is(public.golf_counts(pg_temp.id('0a')) -> 'golf_visits', '1'::jsonb, 'its counts give the visits');
select is(public.golf_counts(pg_temp.id('0a')) -> 'golf_rounds', '2'::jsonb, '... and the rounds');
select public.game_progress_changed(pg_temp.id('0a'), 'golf');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'golf-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'golf-line1'), '... and First Round and Read the Green with it');

-- ---- The Golden Putter Trophy: rounds on 20 different days ----
update public.golf_saves set round_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'golf-trophy'), 0, 'no Golden Putter Trophy at 19 days');
update public.golf_saves set round_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'golf-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a counted round counts, one too soon doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'golf-%'), 2, 'Mini Golf has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'golf-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.golf_round(pg_temp.id('0a'), 0), 'Ana plays another round');
select ok(not public.golf_round(pg_temp.id('0a'), 90000), '... and one too soon');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'golf_rounds'), 1, 'only the counted round counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_golf_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%golf_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Mini Golf block and still has the others');

select * from finish();
rollback;
