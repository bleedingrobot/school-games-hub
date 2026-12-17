-- Deepglow (migration 20261218013440, id deepglow): progress, runs, the switches, the hub hooks and the trophies; the deeper
-- floors' achievements and Deep Delver trophy (20261218061336_deepglow_deeper.sql).
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh deepglow, then scripts/scratch-test.sh deepglow supabase/tests/database/deepglow.test.sql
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
-- Floor 1 cleared with a gold, floor 4 (the Mushroom King) cleared with a bronze, 120 popped, 7 chests, 900 gems, one epic, one
-- flawless clear, two heroes that cleared a floor, 3 upgrades bought.
create function pg_temp.progress(clears integer, medal text) returns jsonb language sql as $$
  select jsonb_build_object('floors', jsonb_build_object(
      '1', jsonb_build_object('clears', clears, 'best', 0.9, 'medal', medal, 'bestGems', 40),
      '4', jsonb_build_object('clears', 1, 'best', 0.7, 'medal', 'bronze', 'bestGems', 30)),
    'gems', 100, 'gemsTotal', 900, 'popped', 120, 'chests', 7, 'epics', 1, 'flawless', 1, 'upgrades', 3, 'guideDone', true, 'runs', 2,
    'heroesCleared', jsonb_build_array('knight', 'mage'),
    'camp', jsonb_build_object('hero', 'knight', 'power', 2, 'health', 1, 'lantern', 1, 'potions', 0))
$$;

-- ---- On to start, with maths on ----
select is((select count(*)::int from public.app_settings where not deepglow_enabled), 0, 'the game is on for every class to start');
select is((select bool_and(deepglow_maths = 'on' and not deepglow_gentle) from public.app_settings), true, '... with maths on and Gentle off');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.deepglow_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.deepglow_runs $$, '42501', null, '... or the runs (with their answers)');
select throws_ok($$ select public.deepglow_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.deepglow_run(auth.uid(), '123456') $$, '42501', null, '... or read a run through the server functions');
select throws_ok($$ select public.deepglow_finish(auth.uid(), '123456', 0, '{}', '', 'cleared', 'gold', 1, 1, 1, 1, '[]', 1) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.deepglow_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own camp');
select throws_ok($$ select public.teacher_set_deepglow(true) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_deepglow(maths => 'choose', gentle => true, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can set maths to choose and Gentle for all');
select throws_ok($$ select public.teacher_set_deepglow(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_deepglow(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select lives_ok($$ select public.teacher_set_unlimited_today('deepglow', true, current_setting('test.cls')::uuid) $$, 'a teacher can give an Unlimited today day to Deepglow');
select pg_temp.reset();
select is((select deepglow_enabled and deepglow_maths = 'choose' and deepglow_gentle from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');
select is((select s.unlimited_days ? 'deepglow' from public.app_settings s where s.id = public.settings_id_of(pg_temp.id('0e'))), true, '... and Unlimited today is set');

-- ---- A run: started once, each question marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.deepglow_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.deepglow_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{"hero": "knight"}', '[{"answer": 42}]'), 'a run starts');
select ok(not public.deepglow_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{}', '[]'), 'a seed is used once per pupil');
select is(public.deepglow_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s run is not theirs');
select is(public.deepglow_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select ok(public.deepglow_claim(pg_temp.id('0a'), '123456', 0, true) and not public.deepglow_claim(pg_temp.id('0a'), '123456', 0, false), 'a question answer is marked once');
select ok(public.deepglow_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 'gold'), '0:2', 'cleared', 'gold', 40, 40, 20, 22, '[{"id": "123456:0", "name": "Iron Sword"}]', 80), 'the run finishes, making the pupil''s progress');
select ok(not public.deepglow_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(2, 'gold'), '0:2', 'cleared', 'gold', 40, 40, 20, 22, '[]', 80), '... once');
select ok(not public.deepglow_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished run''s questions can''t be marked');
select is(public.deepglow_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 1, "wins": 1}'::jsonb, 'runs today are counted');
select ok(public.deepglow_start(pg_temp.id('0a'), '654321', '2', false, true, false, '{}', '[]'), 'another run starts');
select ok(not public.deepglow_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(2, 'gold'), '0:2', 'fainted', null, 5, 0, 1, 22, '[]', 0), 'an old version is refused');
select ok(public.deepglow_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(1, 'gold')) and not public.deepglow_save_progress(pg_temp.id('0a'), 1, '{}'), 'a camp save lands once, and not from an old version');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'deepglow' and switch_column = 'deepglow_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Deepglow is registered with its hooks and keeps its achievements through New Season');
select is(public.deepglow_counts(pg_temp.id('0a')),
  '{"deepglow_floors": 2, "deepglow_popped": 120, "deepglow_bosses": 1, "deepglow_chests": 7, "deepglow_gems_total": 900, "deepglow_epics": 1,
    "deepglow_flawless": 1, "deepglow_golds": 1, "deepglow_heroes": 2, "deepglow_upgrades": 3, "deepglow_deeper": 0, "deepglow_deeper_golds": 0}'::jsonb,
  'two floors cleared, the Mushroom King beaten, Gloomlings, chests, gems, an epic, flawless, a gold, two heroes and upgrades');
select public.game_progress_changed(pg_temp.id('0a'), 'deepglow');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'deepglow-first-glow')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'deepglow-mushroom'), '... and First Glow and Mushroom Crusher with it');

-- ---- Trophies ----
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy in ('deepglow-trophy', 'golden-lantern')), 0, 'no trophy before the Ember Golem');
select pg_temp.act_as_server();
select ok(public.deepglow_save_progress(pg_temp.id('0a'), 2, '{"floors": {"12": {"clears": 1, "medal": "bronze"}}}'), 'a save with floor 12 cleared lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('deepglow-trophy', 'golden-lantern')),
  array['deepglow-trophy'], 'beating the Ember Golem gives the Deepglow Trophy (and not the Golden Lantern)');
select pg_temp.act_as_server();
select ok(public.deepglow_save_progress(pg_temp.id('0a'), 3, (select jsonb_build_object('floors',
  (select jsonb_object_agg(n::text, jsonb_build_object('clears', 1, 'medal', 'gold')) from generate_series(1, 12) n)))), 'a save with all 12 floors gold lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('deepglow-trophy', 'golden-lantern')),
  array['deepglow-trophy', 'golden-lantern'], '... which gives the Golden Lantern too');

-- ---- The deeper floors ('13' to '24'): achievements and the Deep Delver trophy in steps ----
select pg_temp.act_as_server();
select ok(public.deepglow_save_progress(pg_temp.id('0a'), 4, (select jsonb_build_object('floors',
  (select jsonb_object_agg(n::text, jsonb_build_object('clears', 1, 'medal', case when n <= 12 then 'gold' else 'bronze' end)) from generate_series(1, 16) n)))),
  'a save with 4 deeper floors cleared lands');
select pg_temp.reset();
select is((select array_agg(season order by season) from public.trophies where player = pg_temp.id('0a') and trophy = 'deep-delver'),
  array[1], '4 deeper floors give the Deep Delver bronze (step 1)');
select pg_temp.act_as_server();
select ok(public.deepglow_save_progress(pg_temp.id('0a'), 5, (select jsonb_build_object('floors',
  (select jsonb_object_agg(n::text, jsonb_build_object('clears', 1, 'medal', 'gold')) from generate_series(1, 24) n)))), 'a save with all 24 floors gold lands');
select pg_temp.reset();
select is((select array_agg(season order by season) from public.trophies where player = pg_temp.id('0a') and trophy = 'deep-delver'),
  array[1, 2, 3], '... all 12 deeper floors give silver and gold too');
select is(public.deepglow_counts(pg_temp.id('0a')) - array['deepglow_popped', 'deepglow_chests', 'deepglow_gems_total', 'deepglow_epics', 'deepglow_flawless', 'deepglow_heroes', 'deepglow_upgrades'],
  '{"deepglow_floors": 24, "deepglow_bosses": 3, "deepglow_golds": 12, "deepglow_deeper": 12, "deepglow_deeper_golds": 12}'::jsonb,
  'deeper floors count as floors cleared and as deeper clears and golds, not as bosses or Golden Lantern golds');
select public.game_progress_changed(pg_temp.id('0a'), 'deepglow');
select is((select array_agg(achievement order by achievement collate "C") from public.achievements where player = pg_temp.id('0a') and achievement like 'deepglow-deeper%'),
  array['deepglow-deeper', 'deepglow-deeper-12', 'deepglow-deeper-6', 'deepglow-deeper-gold'], '... and the 4 deeper achievements with them');
select is((select count(*)::int from public.achievement_types where game = 'deepglow'), 16, 'Deepglow has 16 achievements (12 + the deeper 4)');

-- ---- The teacher's read of one pupil, and the shared functions ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_deepglow_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s Deepglow through the teacher read');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%deepglow_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%falcon_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%iron_progress%',
  'the Progress tab''s Other games column has a Deepglow block and still has the others');
select ok(pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%deepglow_runs%'
  and pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%falcon_runs%'
  and 'deepglow' = any (public.century_turns_games()),
  'Site Pulse counts Deepglow runs, and Century Chests can give it a Bonus Turns Day');

select * from finish();
rollback;
