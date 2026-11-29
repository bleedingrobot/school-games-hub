-- Neon Jump (migration 20261129131136, id neonjump): progress, runs, the switches and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh neonjump, then scripts/scratch-test.sh neonjump supabase/tests/database/neonjump.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(54);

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
-- Level 1 finished with a gold, 2 chips and a gear; level 5 (the Glitch King) finished.
create function pg_temp.progress(finishes integer, medal text) returns jsonb language sql as $$
  select jsonb_build_object('levels', jsonb_build_object(
      '1', jsonb_build_object('finishes', finishes, 'best', 30, 'medal', medal, 'chips', jsonb_build_array(true, true, false), 'gear', true, 'bestBits', 40),
      '5', jsonb_build_object('finishes', 1, 'best', 70, 'medal', 'bronze', 'chips', jsonb_build_array(true, false, false), 'gear', false, 'bestBits', 10)),
    'bits', 50, 'bitsTotal', 120, 'gears', 1, 'owned', jsonb_build_array('visor-red', 'trail-blue'), 'stomps', 7, 'clean', 2, 'doorsRight', 4)
$$;

-- ---- Off to start, with maths on ----
select is((select count(*)::int from public.app_settings where not neonjump_enabled), 0, 'the game is on for every class to start');
select is((select bool_and(neonjump_maths = 'on') from public.app_settings), true, '... with maths on');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.neonjump_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.neonjump_runs $$, '42501', null, '... or the runs (with their answers)');
select throws_ok($$ select public.neonjump_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.neonjump_run(auth.uid(), '123456') $$, '42501', null, '... or read a run through the server functions');
select throws_ok($$ select public.neonjump_finish(auth.uid(), '123456', 0, '{}', '', 1, 'gold', 0, 0, 0, 0, 0, false) $$, '42501', null, '... or finish one with any time');
select throws_ok($$ select public.neonjump_claim(auth.uid(), '123456', 0, true) $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.neonjump_save_workshop(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own Workshop');
select throws_ok($$ select public.teacher_set_neonjump(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_neonjump(enabled => true, maths => 'choose', target_class => current_setting('test.cls')::uuid) $$, 'a teacher can switch it on and set maths to choose');
select throws_ok($$ select public.teacher_set_neonjump(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_neonjump(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select lives_ok($$ select public.teacher_set_unlimited_today('neonjump', true, current_setting('test.cls')::uuid) $$, 'a teacher can give an Unlimited today day to Neon Jump');
select pg_temp.reset();
select is((select neonjump_enabled and neonjump_maths = 'choose' from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');
select is((select s.unlimited_days ? 'neonjump' from public.app_settings s where s.id = public.settings_id_of(pg_temp.id('0e'))), true, '... and Unlimited today is set');

-- ---- A run: started once, each answer marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.neonjump_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select throws_ok($$ select public.neonjump_load('00000000-0000-0000-0000-000000000099') $$, '22023', null, 'nobody who is not a pupil');
select ok(public.neonjump_start(pg_temp.id('0a'), '123456', '1', false, true, '[{"answer": 42}]', '[]'), 'a run starts');
select ok(not public.neonjump_start(pg_temp.id('0a'), '123456', '1', false, true, '[]', '[]'), 'a seed is used once per pupil');
select is(public.neonjump_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s run is not theirs');
select is(public.neonjump_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select ok(public.neonjump_claim(pg_temp.id('0a'), '123456', 0, true), 'an answer is marked');
select ok(not public.neonjump_claim(pg_temp.id('0a'), '123456', 0, false), '... once');
select is(public.neonjump_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 0, "wins": 0}'::jsonb, 'runs today are counted');
select ok(public.neonjump_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 'gold'), '0:2,40:6', 27.5, 'gold', 0, 1, 0, 30, 2, true), 'the run finishes, making the pupil''s progress');
select ok(not public.neonjump_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(2, 'gold'), '0:2', 27.5, 'gold', 0, 1, 0, 30, 2, true), '... once');
select ok(not public.neonjump_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished run''s answers can''t be marked');
select is(public.neonjump_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date) -> 'wins', '1'::jsonb, 'a finished run counts as a win today');
select ok(public.neonjump_start(pg_temp.id('0a'), '654321', '2', false, true, '[]', '[]'), 'another run starts');
select ok(not public.neonjump_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(2, 'gold'), '0:2', 30, 'silver', 1, 0, 0, 0, 0, false), 'an old version is refused');
select ok(public.neonjump_save_workshop(pg_temp.id('0a'), 1, pg_temp.progress(1, 'gold') || '{"owned": ["visor-red"]}'), 'a Workshop save lands');
select is(public.neonjump_load(pg_temp.id('0a')) -> 'version', '2'::jsonb, '... and moves the version on');
select ok(not public.neonjump_save_workshop(pg_temp.id('0a'), 1, '{}'), '... but not from an old version');
select ok(public.neonjump_save_workshop(pg_temp.id('0b'), 0, '{"levels": {}}'), 'a first save with no progress yet lands');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'neonjump' and switch_column = 'neonjump_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Neon Jump is registered with its hooks and keeps its achievements through New Season');
select is(public.neonjump_counts(pg_temp.id('0a')),
  '{"neonjump_levels": 2, "neonjump_stomps": 7, "neonjump_glitch": 1, "neonjump_core": 0, "neonjump_chips": 3, "neonjump_gears": 1, "neonjump_clean": 2, "neonjump_golds": 1,
    "neonjump_bits_total": 120, "neonjump_doors_maths_right": 4, "neonjump_owned": 1, "neonjump_days": 1}'::jsonb,
  'two levels finished, the Glitch King beaten, 3 chips, a gear, a gold, bits, doors, looks and days played');
select public.game_progress_changed(pg_temp.id('0a'), 'neonjump');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'neonjump-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'neonjump-glitch'), '... and Powered Up and Glitch Fixer with it');

-- ---- Trophy, class quests and the board ----
select pg_temp.act_as_server();
select ok(public.neonjump_start(pg_temp.id('0a'), '900001', '10', false, true, '[]', '[]'), 'a run on level 10 starts');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'neonjump-core'), 0, 'no trophy for starting it');
select ok(public.neonjump_finish(pg_temp.id('0a'), '900001', (public.neonjump_load(pg_temp.id('0a')) ->> 'version')::int, pg_temp.progress(2, 'gold'), '0:2', 90, 'bronze', 1, 3, 0, 10, 0, false), '... finishing it');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'neonjump-core'), 1, 'beating Mega Core gives the Neon Jump Trophy');
select is((select count(*)::int from public.quest_kinds where id like 'neonjump-%'), 2, 'Neon Jump has its two class quests');
select pg_temp.reset();
select is((select count(*)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'neonjump_finishes'), 0, 'no quest tally without a running quest');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'neonjump-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.neonjump_start(pg_temp.id('0a'), '900002', '2', false, true, '[]', '[]'), 'another run starts (closing no finished one)');
select ok(public.neonjump_finish(pg_temp.id('0a'), '900002', (public.neonjump_load(pg_temp.id('0a')) ->> 'version')::int, pg_temp.progress(2, 'gold'), '0:2', 50, 'silver', 0, 1, 0, 5, 0, false), '... and finishes');
select ok(public.neonjump_start(pg_temp.id('0a'), '900003', '3', false, true, '[]', '[]'), 'a third starts');
select ok(public.neonjump_start(pg_temp.id('0a'), '900004', '3', false, true, '[]', '[]'), '... and is left unfinished when a fourth starts');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'neonjump_finishes'), 1, 'only the finished level counts for the class quest');

-- The board: levels finished, then the total of best times
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((public.neonjump_board('school') -> 0 ->> 'levels')::int, 2, 'the Fastest robots board shows Ana with 2 levels');
select is((public.neonjump_board('school') -> 0 ->> 'seconds')::numeric, 100.0, '... and the total of her best times');
select pg_temp.reset();

-- ---- The teacher's read of one pupil ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_neonjump_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s Neon Jump through the teacher read');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select throws_ok($$ select public.teacher_neonjump_student('00000000-0000-0000-0000-000000000099') $$, '42501', null, 'a teacher cannot read someone who is not their pupil');
select pg_temp.reset();

-- ---- The shared functions kept what they had ----
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%neonjump_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%toonflap_progress%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%potion_shops%',
  'the Progress tab''s Other games column has a Neon Jump block and still has the others');

select * from finish();
rollback;
