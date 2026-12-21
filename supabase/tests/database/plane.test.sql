-- Paper Plane (migration 20261221202528_plane.sql, id plane): saves, maths sets, logged rounds, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh plane, then scripts/scratch-test.sh plane supabase/tests/database/plane.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(48);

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

select is((select count(*)::int from public.app_settings where not plane_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.plane_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.plane_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.plane_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.plane_claim(auth.uid(), '123456', 0, true, 'paper') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.plane_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.teacher_set_plane(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_plane(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select plane_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set plane_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.plane_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.plane_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.plane_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.plane_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.plane_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.plane_claim(pg_temp.id('0a'), '123456', 0, true, 'wind'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.plane_claim(pg_temp.id('0a'), '123456', 0, false, 'wind'), null, '... once');
select throws_ok($$ select public.plane_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the four moments count');
select is(public.plane_claim(pg_temp.id('0a'), '123456', 1, false, 'paper'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.plane_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.plane_load(pg_temp.id('0a')) -> 'tallies', '{"wind": 1, "extra": 0, "paper": 0, "gates": 0, "visits": 1, "days": 1, "rounds": 0, "roundDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.plane_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.plane_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.plane_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
-- The log book check: only a right answer after a round stamps it, at most one every 20 seconds.
select ok(public.plane_start(pg_temp.id('0b'), '654321', '[{"answer": 4}, {"answer": 6}, {"answer": 8}]'), 'Ben starts a visit');
select is(public.plane_claim(pg_temp.id('0b'), '654321', 0, false, 'log'), '{"finished": false, "right": 0}'::jsonb, 'a wrong log book answer is marked');
select is(public.plane_load(pg_temp.id('0b')) -> 'tallies' -> 'rounds', '0'::jsonb, '... and logs nothing');
select is(public.plane_claim(pg_temp.id('0b'), '654321', 1, true, 'log'), '{"finished": false, "right": 1}'::jsonb, 'a right log book answer is marked');
select is(public.plane_load(pg_temp.id('0b')) -> 'tallies' -> 'rounds', '1'::jsonb, '... and stamps the round');
select is(public.plane_claim(pg_temp.id('0b'), '654321', 2, true, 'log'), '{"finished": true, "right": 2}'::jsonb, 'another right one straight after');
select is(public.plane_load(pg_temp.id('0b')) -> 'tallies' -> 'rounds', '1'::jsonb, '... logs no second round within 20 seconds');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'plane' and switch_column = 'plane_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Paper Plane is registered with its hooks');
select is(public.plane_counts(pg_temp.id('0a')) -> 'plane_visits', '1'::jsonb, 'its counts give the visits');
select is(public.plane_counts(pg_temp.id('0b')) -> 'plane_rounds', '1'::jsonb, '... and the logged rounds');
select public.game_progress_changed(pg_temp.id('0a'), 'plane');
select public.game_progress_changed(pg_temp.id('0b'), 'plane');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0b') and achievement = 'plane-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'plane-wind1'), '... and First Flight and Tail Wind with it');

-- ---- The Golden Wings Trophy: logged rounds on 20 different days ----
update public.plane_saves set round_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'plane-trophy'), 0, 'no Golden Wings Trophy at 19 days');
update public.plane_saves set round_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'plane-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Checkpoints (20261222073100_plane_checkpoints.sql): a right 'gate' answer counts; 100 win the Checkpoint Cup ----
select pg_temp.act_as_server();
select ok(public.plane_start(pg_temp.id('0b'), '999111', '[{"answer": 3}, {"answer": 5}]'), 'Ben starts a set for checkpoints');
select is(public.plane_claim(pg_temp.id('0b'), '999111', 0, true, 'gate') -> 'right', '1'::jsonb, 'a right checkpoint answer is marked');
select is(public.plane_counts(pg_temp.id('0b')) -> 'plane_gate_maths_right', '1'::jsonb, '... and counted as a checkpoint');
select pg_temp.reset();
update public.plane_saves set gates = 99 where player = pg_temp.id('0b');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0b') and trophy = 'plane-checkpoint-trophy'), 0, 'no Checkpoint Cup at 99');
update public.plane_saves set gates = 100 where player = pg_temp.id('0b');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0b') and trophy = 'plane-checkpoint-trophy'), 1, '... and the Cup at 100');

-- ---- Class quests: a finished maths set counts, an unfinished one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'plane-%'), 2, 'Paper Plane has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'plane-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.plane_start(pg_temp.id('0a'), '777777', '[{"answer": 1}]'), 'Ana starts a one-question set');
select is(public.plane_claim(pg_temp.id('0a'), '777777', 0, false, 'extra') -> 'finished', 'true'::jsonb, '... and finishes it with a wrong answer');
select ok(public.plane_start(pg_temp.id('0a'), '888888', '[{"answer": 1}, {"answer": 2}]'), '... then starts another and leaves it');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'plane_sets'), 1, 'only the finished set counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_plane_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%plane_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Paper Plane block and still has the others');

select * from finish();
rollback;
