-- Citty (migration 20261218183154, id citty): saves, adventures (visits in the tables), the switch, its trophy and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh citty, then scripts/scratch-test.sh citty supabase/tests/database/citty.test.sql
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

select is((select count(*)::int from public.app_settings where not citty_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.citty_saves $$, '42501', null, 'a pupil cannot read anyone''s story');
select throws_ok($$ select * from public.citty_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.citty_open_visit(auth.uid()) $$, '42501', null, '... or read an adventure through the server functions');
select throws_ok($$ select public.citty_claim(auth.uid(), '123456', 0, true, 'dummy') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.citty_save(auth.uid(), 0, '{}') $$, '42501', null, '... or save their story');
select throws_ok($$ select public.teacher_set_citty(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_citty(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select citty_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set citty_enabled = true;

-- ---- An adventure: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.citty_load(pg_temp.id('0a')), null, 'a new pupil has no story yet');
select ok(public.citty_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'an adventure starts');
select ok(not public.citty_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.citty_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.citty_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.citty_claim(pg_temp.id('0a'), '123456', 0, true, 'dummy'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.citty_claim(pg_temp.id('0a'), '123456', 0, false, 'dummy'), null, '... once');
select throws_ok($$ select public.citty_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'boat') $$, '22023', null, 'only the five moments count');
select is(public.citty_claim(pg_temp.id('0a'), '123456', 1, false, 'lock'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the adventure');
select is(public.citty_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.citty_load(pg_temp.id('0a')) -> 'tallies', '{"dummy": 1, "monster": 0, "boss": 0, "lock": 0, "lumia": 0, "visits": 1, "days": 1}'::jsonb, 'right answers and the visit are tallied');
select ok(public.citty_save(pg_temp.id('0a'), 1, '{"chapter": 1}'), 'the story saves from its version');
select ok(not public.citty_save(pg_temp.id('0a'), 1, '{}'), '... but not from an old one');
select ok(public.citty_save(pg_temp.id('0b'), 0, '{"chapter": 0}'), 'a first story save lands');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'citty' and switch_column = 'citty_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Citty is registered with its hooks');
select is(public.citty_counts(pg_temp.id('0a')) -> 'citty_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'citty');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'citty-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'citty-spell1'), '... and Night Walker and First Spell with it');

-- ---- The Moon-Lantern Trophy: 20 different days ----
update public.citty_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'citty-lantern-trophy'), 0, 'no Moon-Lantern Trophy at 19 days');
update public.citty_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'citty-lantern-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a finished adventure counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'citty-%'), 2, 'Citty has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'citty-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.citty_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another adventure starts');
select ok((public.citty_claim(pg_temp.id('0a'), '900001', 0, false, 'lumia') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.citty_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.citty_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'citty_finishes'), 1, 'only the finished visit counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_citty_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s story');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%citty_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%falcon_saves%',
  'the Progress tab''s Other games column has a Citty block and still has the others');

select * from finish();
rollback;
