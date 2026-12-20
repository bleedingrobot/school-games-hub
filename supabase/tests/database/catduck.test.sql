-- CatDuck (migration 20261220180725_catduck.sql, id catduck): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh catduck, then scripts/scratch-test.sh catduck supabase/tests/database/catduck.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(44);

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

select is((select count(*)::int from public.app_settings where not catduck_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.catduck_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.catduck_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.catduck_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.catduck_claim(auth.uid(), '123456', 0, true, 'wear') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.catduck_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.teacher_set_catduck(true) $$, null, null, 'a pupil cannot switch the game on');
select throws_ok($$ select * from public.catduck_levels $$, '42501', null, '... or read the tables'' levels (20261221054835_catduck_tables.sql)');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_catduck(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select catduck_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set catduck_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.catduck_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.catduck_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.catduck_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.catduck_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.catduck_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.catduck_claim(pg_temp.id('0a'), '123456', 0, true, 'rescue'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.catduck_claim(pg_temp.id('0a'), '123456', 0, false, 'rescue'), null, '... once');
select throws_ok($$ select public.catduck_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the four moments count');
select is(public.catduck_claim(pg_temp.id('0a'), '123456', 1, false, 'wear'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.catduck_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.catduck_load(pg_temp.id('0a')) -> 'tallies', '{"rescue": 1, "bonus": 0, "lucky": 0, "wear": 0, "endless": 0, "visits": 1, "days": 1}'::jsonb, 'right answers and the visit are tallied');
select ok(public.catduck_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.catduck_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.catduck_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'catduck' and switch_column = 'catduck_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'CatDuck is registered with its hooks');
select is(public.catduck_counts(pg_temp.id('0a')) -> 'catduck_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'catduck');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'catduck-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'catduck-rescue1'), '... and First Flip and Saved by the Duck with it');

-- ---- The Golden Lily Pad Trophy: 20 different days ----
update public.catduck_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'catduck-trophy'), 0, 'no Golden Lily Pad Trophy at 19 days');
update public.catduck_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'catduck-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a finished visit counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'catduck-%'), 2, 'CatDuck has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'catduck-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.catduck_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another visit starts');
select ok((public.catduck_claim(pg_temp.id('0a'), '900001', 0, false, 'bonus') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.catduck_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.catduck_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'catduck_finishes'), 1, 'only the finished visit counts for the class quest');

-- ---- Levels (20261221054835_catduck_tables.sql): the next level only, two a day on each table ----
select pg_temp.act_as_server();
select is(public.catduck_clear_level(pg_temp.id('0a'), 'pond', 1), '{"cleared": 1, "today": 1}'::jsonb, 'level 1 clears');
select is(public.catduck_clear_level(pg_temp.id('0a'), 'pond', 3), null, '... a level can''t be skipped');
select is(public.catduck_clear_level(pg_temp.id('0a'), 'pond', 2), '{"cleared": 2, "today": 2}'::jsonb, '... level 2 clears');
select is(public.catduck_clear_level(pg_temp.id('0a'), 'pond', 3), null, '... and a third the same day is refused');
select is(public.catduck_levels(pg_temp.id('0a')) -> 'pond', '{"cleared": 2, "today": 2}'::jsonb, 'the levels are read back');
select pg_temp.reset();
select is(public.catduck_counts(pg_temp.id('0a')) -> 'catduck_pond_levels', '2'::jsonb, 'the counts give each table''s levels');
insert into public.catduck_levels (player, table_id, cleared) values (pg_temp.id('0a'), 'candy', 10);
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'catduck-candy-trophy'), 1, 'all ten levels of Candy Castle win its trophy');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_catduck_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%catduck_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a CatDuck block and still has the others');

select * from finish();
rollback;
