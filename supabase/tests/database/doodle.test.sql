-- Doodle Drive (migration 20261220183439_doodle.sql, id doodle): saves, maths sets, finishes, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh doodle, then scripts/scratch-test.sh doodle supabase/tests/database/doodle.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(46);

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

select is((select count(*)::int from public.app_settings where not doodle_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.doodle_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.doodle_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.doodle_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.doodle_claim(auth.uid(), '123456', 0, true, 'paint') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.doodle_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.doodle_finish(auth.uid(), 0) $$, '42501', null, '... or count a finish');
select throws_ok($$ select public.teacher_set_doodle(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_doodle(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select doodle_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set doodle_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.doodle_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.doodle_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.doodle_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.doodle_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.doodle_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.doodle_claim(pg_temp.id('0a'), '123456', 0, true, 'turbo'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.doodle_claim(pg_temp.id('0a'), '123456', 0, false, 'turbo'), null, '... once');
select throws_ok($$ select public.doodle_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the four moments count');
select is(public.doodle_claim(pg_temp.id('0a'), '123456', 1, false, 'paint'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.doodle_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.doodle_load(pg_temp.id('0a')) -> 'tallies', '{"turbo": 1, "tow": 0, "paint": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.doodle_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.doodle_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.doodle_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select ok(public.doodle_finish(pg_temp.id('0a'), 15000), 'a finish counts');
select ok(not public.doodle_finish(pg_temp.id('0a'), 15000), '... but not another one straight after');
select ok(public.doodle_finish(pg_temp.id('0a'), 0), '... unless the gap has passed');
-- The flag check (21 Dec 2026): only a right answer at the flag finishes a course, at most one every 15 seconds.
select ok(public.doodle_start(pg_temp.id('0b'), '654321', '[{"answer": 4}, {"answer": 6}, {"answer": 8}]'), 'Ben starts a visit');
select is(public.doodle_claim(pg_temp.id('0b'), '654321', 0, false, 'flag'), '{"finished": false, "right": 0}'::jsonb, 'a wrong flag answer is marked');
select is(public.doodle_load(pg_temp.id('0b')) -> 'tallies' -> 'finishes', '0'::jsonb, '... and finishes nothing');
select is(public.doodle_claim(pg_temp.id('0b'), '654321', 1, true, 'flag'), '{"finished": false, "right": 1}'::jsonb, 'a right flag answer is marked');
select is(public.doodle_load(pg_temp.id('0b')) -> 'tallies' -> 'finishes', '1'::jsonb, '... and finishes the course');
select is(public.doodle_claim(pg_temp.id('0b'), '654321', 2, true, 'flag'), '{"finished": true, "right": 2}'::jsonb, 'another right one straight after');
select is(public.doodle_load(pg_temp.id('0b')) -> 'tallies' -> 'finishes', '1'::jsonb, '... counts no second finish within 15 seconds');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'doodle' and switch_column = 'doodle_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Doodle Drive is registered with its hooks');
select is(public.doodle_counts(pg_temp.id('0a')) -> 'doodle_visits', '1'::jsonb, 'its counts give the visits');
select is(public.doodle_counts(pg_temp.id('0a')) -> 'doodle_finishes', '2'::jsonb, '... and the finishes');
select public.game_progress_changed(pg_temp.id('0a'), 'doodle');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'doodle-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'doodle-turbo1'), '... and It Works! and Turbo Time with it');

-- ---- The Golden Crayon Trophy: finishes on 20 different days ----
update public.doodle_saves set finish_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'doodle-trophy'), 0, 'no Golden Crayon Trophy at 19 days');
update public.doodle_saves set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'doodle-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a counted finish counts, one too soon doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'doodle-%'), 2, 'Doodle Drive has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'doodle-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.doodle_finish(pg_temp.id('0a'), 0), 'Ana reaches the flag again');
select ok(not public.doodle_finish(pg_temp.id('0a'), 15000), '... and one too soon');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'doodle_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_doodle_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%doodle_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Doodle Drive block and still has the others');

select * from finish();
rollback;
