-- Menagerie (migration 20261220182053_menagerie.sql, id menagerie): tallies, zoo crates, runs, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh menagerie, then scripts/scratch-test.sh menagerie supabase/tests/database/menagerie.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(32);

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

select is((select count(*)::int from public.app_settings where not menagerie_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.menagerie_saves $$, '42501', null, 'a pupil cannot read anyone''s tallies');
select throws_ok($$ select * from public.menagerie_visits $$, '42501', null, '... or the crates (with their answers)');
select throws_ok($$ select public.menagerie_open_visit(auth.uid()) $$, '42501', null, '... or read a crate through the server functions');
select throws_ok($$ select public.menagerie_claim(auth.uid(), '123456', 0, true, 'glue') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.menagerie_run(auth.uid(), 50) $$, '42501', null, '... or send their own tower');
select throws_ok($$ select public.teacher_set_menagerie(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_menagerie(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select menagerie_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set menagerie_enabled = true;

-- ---- A crate: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.menagerie_tallies(pg_temp.id('0a')), null, 'a new pupil has no tallies yet');
select ok(public.menagerie_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a crate starts');
select ok(not public.menagerie_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.menagerie_open_visit(pg_temp.id('0b')), null, 'another pupil has no open crate');
select is(public.menagerie_claim(pg_temp.id('0a'), '123456', 0, true, 'rescue'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.menagerie_claim(pg_temp.id('0a'), '123456', 0, false, 'rescue'), null, '... once');
select throws_ok($$ select public.menagerie_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'shop') $$, '22023', null, 'only the three moments count');
select is(public.menagerie_claim(pg_temp.id('0a'), '123456', 1, false, 'glue'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the crate');
select is(public.menagerie_open_visit(pg_temp.id('0a')), null, '... and closes it');

-- ---- Runs: counted, the tallest kept, silly heights refused ----
select is(array[public.menagerie_run(pg_temp.id('0a'), 12), public.menagerie_run(pg_temp.id('0a'), 4)], array[12, 12], 'runs keep the tallest tower');
select throws_ok($$ select public.menagerie_run('00000000-0000-0000-0000-00000000000a', 201) $$, '22023', null, '... and refuse a silly one');
select is(public.menagerie_tallies(pg_temp.id('0a')), '{"rescue": 1, "glue": 0, "swap": 0, "visits": 1, "days": 1, "runs": 2, "best": 12}'::jsonb, 'right answers, the crate and the runs are tallied');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'menagerie' and switch_column = 'menagerie_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Menagerie is registered with its hooks');
select public.game_progress_changed(pg_temp.id('0a'), 'menagerie');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'menagerie-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'menagerie-rescue1')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'menagerie-tower10'), 'First Zoo Crate, Saved! and Tower of Ten come with them');

-- ---- The Menagerie Cup: 20 different days ----
update public.menagerie_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'menagerie-cup'), 0, 'no Menagerie Cup at 19 days');
update public.menagerie_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'menagerie-cup'), 1, '... and the Cup on the 20th day');

-- ---- Class quests: a finished crate counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'menagerie-%'), 2, 'Menagerie has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'menagerie-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.menagerie_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another crate starts');
select ok((public.menagerie_claim(pg_temp.id('0a'), '900001', 0, false, 'swap') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.menagerie_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'menagerie_finishes'), 1, 'only the finished crate counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_menagerie_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s tallies');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%menagerie_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%merry_saves%',
  'the Progress tab''s Other games column has a Menagerie block and still has the others');

select * from finish();
rollback;
