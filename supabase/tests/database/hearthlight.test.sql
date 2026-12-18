-- Hearthlight solo (migration 20261218195333, id hearthlight): save text, tallies, lanterns, the switch, its trophy and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh hearthlight, then scripts/scratch-test.sh hearthlight supabase/tests/database/hearthlight.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(40);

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

select is((select count(*)::int from public.app_settings where not hearthlight_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.hearthlight_saves $$, '42501', null, 'a pupil cannot read anyone''s save');
select throws_ok($$ select * from public.hearthlight_tallies $$, '42501', null, '... or the tallies');
select throws_ok($$ select * from public.hearthlight_lanterns $$, '42501', null, '... or the lanterns (with their answers)');
select throws_ok($$ select public.hearthlight_open_lantern(auth.uid()) $$, '42501', null, '... or read a lantern through the server functions');
select throws_ok($$ select public.hearthlight_claim(auth.uid(), '123456', 0, true, 'shop') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.hearthlight_save(auth.uid(), '{}') $$, '42501', null, '... or save');
select throws_ok($$ select public.teacher_set_hearthlight(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_hearthlight(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select hearthlight_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set hearthlight_enabled = true;

-- ---- A lantern: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.hearthlight_load_save(pg_temp.id('0a')), null, 'a new pupil has no save yet');
select is(public.hearthlight_get_tallies(pg_temp.id('0a')), null, '... and no tallies');
select ok(public.hearthlight_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a lantern starts');
select ok(not public.hearthlight_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.hearthlight_open_lantern(pg_temp.id('0b')), null, 'another pupil has no open lantern');
select is(public.hearthlight_open_lantern(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.hearthlight_claim(pg_temp.id('0a'), '123456', 0, true, 'shop'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.hearthlight_claim(pg_temp.id('0a'), '123456', 0, false, 'shop'), null, '... once');
select throws_ok($$ select public.hearthlight_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'boat') $$, '22023', null, 'only the four moments count');
select is(public.hearthlight_claim(pg_temp.id('0a'), '123456', 1, false, 'chest'), '{"finished": true, "right": 1}'::jsonb, 'the last answer lights the lantern');
select is(public.hearthlight_open_lantern(pg_temp.id('0a')), null, '... and closes it');
select is(public.hearthlight_get_tallies(pg_temp.id('0a')), '{"shop": 1, "chest": 0, "project": 0, "morning": 0, "lanterns": 1, "days": 1}'::jsonb, 'right answers and the lantern are tallied');
select ok(public.hearthlight_save(pg_temp.id('0a'), '{"day": 3}'), 'the save keeps');
select ok(public.hearthlight_save(pg_temp.id('0a'), '{"day": 4}'), '... and the newest one wins');
select is(public.hearthlight_load_save(pg_temp.id('0a')), '{"day": 4}', '... when loaded');
select throws_ok($$ select public.hearthlight_save('00000000-0000-0000-0000-00000000000a', repeat('x', 400001)) $$, '22023', null, 'a save over 400 KB is refused');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'hearthlight' and switch_column = 'hearthlight_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Hearthlight is registered with its hooks');
select is(public.hearthlight_counts(pg_temp.id('0a')) -> 'hearthlight_lanterns', '1'::jsonb, 'its counts give the lanterns');
select public.game_progress_changed(pg_temp.id('0a'), 'hearthlight');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'hearthlight-first'), '... and First Lantern with it');
select is((select count(*)::int from public.achievement_types where game = 'hearthlight'), 8, 'Hearthlight has its eight achievements');

-- ---- The Hearth Trophy: 20 different days ----
update public.hearthlight_tallies set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'hearthlight-hearth-trophy'), 0, 'no Hearth Trophy at 19 days');
update public.hearthlight_tallies set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'hearthlight-hearth-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a lit lantern counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'hearthlight-%'), 2, 'Hearthlight has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'hearthlight-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.hearthlight_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another lantern starts');
select ok((public.hearthlight_claim(pg_temp.id('0a'), '900001', 0, false, 'morning') ->> 'finished')::boolean, '... and is lit with a wrong answer');
select ok(public.hearthlight_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.hearthlight_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'hearthlight_finishes'), 1, 'only the lit lantern counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_hearthlight_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s tallies');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%hearthlight_tallies%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has a Hearthlight block and still has the others');

select * from finish();
rollback;
