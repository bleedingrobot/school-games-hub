-- Marble Mist (migration _mist.sql, id mist): saves, maths sets, finishes, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh mist, then scripts/scratch-test.sh mist supabase/tests/database/mist.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(43);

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

select is((select count(*)::int from public.app_settings where not mist_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.mist_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.mist_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.mist_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.mist_claim(auth.uid(), '123456', 0, true, 'marble') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.mist_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.mist_finish(auth.uid(), 0) $$, '42501', null, '... or count a finish');
select throws_ok($$ select public.teacher_set_mist(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_mist(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select mist_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set mist_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.mist_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.mist_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.mist_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.mist_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.mist_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.mist_claim(pg_temp.id('0a'), '123456', 0, true, 'turbo'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.mist_claim(pg_temp.id('0a'), '123456', 0, false, 'turbo'), null, '... once');
select throws_ok($$ select public.mist_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the four moments count');
select is(public.mist_claim(pg_temp.id('0a'), '123456', 1, false, 'marble'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.mist_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.mist_load(pg_temp.id('0a')) -> 'tallies', '{"turbo": 1, "bubble": 0, "bonus": 0, "marble": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.mist_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.mist_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.mist_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select ok(public.mist_finish(pg_temp.id('0a'), 15000), 'a finish counts');
select ok(not public.mist_finish(pg_temp.id('0a'), 15000), '... but not another one straight after');
select ok(public.mist_finish(pg_temp.id('0a'), 0), '... unless the gap has passed');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'mist' and switch_column = 'mist_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Marble Mist is registered with its hooks');
select is(public.mist_counts(pg_temp.id('0a')) -> 'mist_visits', '1'::jsonb, 'its counts give the visits');
select is(public.mist_counts(pg_temp.id('0a')) -> 'mist_finishes', '2'::jsonb, '... and the finishes');
select public.game_progress_changed(pg_temp.id('0a'), 'mist');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'mist-first')
  , '... and First Roll with it');

-- ---- The Golden Marble Trophy: finishes on 20 different days ----
update public.mist_saves set finish_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'mist-trophy'), 0, 'no Golden Marble Trophy at 19 days');
update public.mist_saves set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'mist-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a counted finish counts, one too soon doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'mist-%'), 2, 'Marble Mist has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'mist-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.mist_finish(pg_temp.id('0a'), 0), 'Ana finishes a race again');
select ok(not public.mist_finish(pg_temp.id('0a'), 15000), '... and one too soon');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'mist_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_mist_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%mist_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Marble Mist block and still has the others');

-- ---- The game's own boards, read from a save copied from the running game ----
update public.mist_saves set stash = jsonb_build_object('text', jsonb_build_object('save',
  '{"coins":206,"best":{"Sunny Steps":{"p":1,"t":42.3,"h":1},"Meadow Run":{"p":4,"t":61.5}},"open":6,"day":"2026-12-22","opened":2,"bought":"","skins":["chrome"],"wear":"chrome"}')::text)
  where player = pg_temp.id('0a');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.game_bests_board('mist', 'won', 'school') #> '{rows,0,value}', '1'::jsonb, 'Courses won counts only the course with a medal');
select is(public.game_bests_board('mist', 'sunny', 'school') #> '{rows,0,value}', '42.3'::jsonb, 'the fastest Sunny Steps');
select is(public.game_bests_board('mist', 'finished', 'school') #> '{rows,0,value}', '2'::jsonb, 'Courses finished counts both');
select is(public.game_bests_board('mist', 'races', 'school') #> '{rows,0,value}', '3'::jsonb, 'Races finished is the server''s own count');
select pg_temp.reset();

select * from finish();
rollback;
