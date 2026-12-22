-- Barrelwing (migration 20261222214011_barrelwing.sql, id barrelwing): saves, maths sets, finishes, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh barrelwing, then scripts/scratch-test.sh barrelwing supabase/tests/database/barrelwing.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(42);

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

select is((select count(*)::int from public.app_settings where not barrelwing_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.barrelwing_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.barrelwing_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.barrelwing_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.barrelwing_claim(auth.uid(), '123456', 0, true, 'star') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.barrelwing_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.barrelwing_finish(auth.uid(), 0) $$, '42501', null, '... or count a finish');
select throws_ok($$ select public.teacher_set_barrelwing(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_barrelwing(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select barrelwing_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set barrelwing_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.barrelwing_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.barrelwing_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.barrelwing_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.barrelwing_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.barrelwing_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.barrelwing_claim(pg_temp.id('0a'), '123456', 0, true, 'power'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.barrelwing_claim(pg_temp.id('0a'), '123456', 0, false, 'power'), null, '... once');
select throws_ok($$ select public.barrelwing_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the four moments count');
select is(public.barrelwing_claim(pg_temp.id('0a'), '123456', 1, false, 'star'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.barrelwing_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.barrelwing_load(pg_temp.id('0a')) -> 'tallies', '{"power": 1, "rescue": 0, "star": 0, "unlock": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.barrelwing_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.barrelwing_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.barrelwing_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select ok(public.barrelwing_finish(pg_temp.id('0a'), 20000), 'a finish counts');
select ok(not public.barrelwing_finish(pg_temp.id('0a'), 20000), '... but not another one straight after');
select ok(public.barrelwing_finish(pg_temp.id('0a'), 0), '... unless the gap has passed');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'barrelwing' and switch_column = 'barrelwing_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Barrelwing is registered with its hooks');
select is((select count(*)::int from public.achievement_types where game = 'barrelwing'), 9, 'it has its 9 achievements');
select is(public.barrelwing_counts(pg_temp.id('0a')) -> 'barrelwing_visits', '1'::jsonb, 'its counts give the visits');
select is(public.barrelwing_counts(pg_temp.id('0a')) -> 'barrelwing_finishes', '2'::jsonb, '... and the finishes');
select public.game_progress_changed(pg_temp.id('0a'), 'barrelwing');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'barrelwing-first'), '... and First Parcel with it');

-- ---- The Golden Barrel Trophy: finishes on 20 different days ----
update public.barrelwing_saves set finish_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'barrelwing-trophy'), 0, 'no Golden Barrel Trophy at 19 days');
update public.barrelwing_saves set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'barrelwing-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a counted finish counts, one too soon doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'barrelwing-%'), 2, 'Barrelwing has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'barrelwing-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.barrelwing_finish(pg_temp.id('0a'), 0), 'Ana finishes a run again');
select ok(not public.barrelwing_finish(pg_temp.id('0a'), 20000), '... and one too soon');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'barrelwing_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The board: each best is found in a save as the game writes it ----
update public.barrelwing_saves set stash = jsonb_build_object('text', jsonb_build_object('barrelwing.save',
  '{"version":1,"levels":{"1":{"completed":true,"gems":[true,true,false]}},"bonusShards":4,"couriers":["pip"],"sprint":{"score":5120,"far":734,"gale":900},"gems":2,"trailMs":48250,"day":{"date":"","cleared":0}}')::text)
where player = pg_temp.id('0a');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select array_agg((public.game_bests_board('barrelwing', m, 'school') #>> '{rows,0,value}')::numeric order by m) from unnest(array['far', 'gems', 'sprint', 'trail']) m),
  array[734, 2, 5120, 48.25]::numeric[], 'the board shows the furthest and best Sky Sprint, sky gems and the fastest Acorn Trail');
select pg_temp.reset();

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_barrelwing_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%barrelwing_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%pingpong_saves%',
  'the Progress tab''s Other games column has a Barrelwing block and still has the others');

select ok('barrelwing' = any (public.century_turns_games())
  and pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure) like '%''barrelwing''%', 'Bonus Turns Days and Unlimited today know the game');

select * from finish();
rollback;
