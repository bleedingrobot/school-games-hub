-- Falcon Flight (migration 20261217151112, id falcon): progress, flights, the switches, the hub hooks and the trophies.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh falcon, then scripts/scratch-test.sh falcon supabase/tests/database/falcon.test.sql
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
-- Wave 1 cleared with a gold, wave 4 (the Crab-Tank) cleared with a bronze, one special and level 4 guns, two wingmates.
create function pg_temp.progress(clears integer, medal text) returns jsonb language sql as $$
  select jsonb_build_object('waves', jsonb_build_object(
      '1', jsonb_build_object('clears', clears, 'best', 0.9, 'medal', medal, 'bestStars', 40),
      '4', jsonb_build_object('clears', 1, 'best', 0.7, 'medal', 'bronze', 'bestStars', 30)),
    'stars', 100, 'starsTotal', 900, 'popped', 120, 'crates', 7, 'bombsUsed', 5, 'flawless', 1, 'guideDone', true, 'flights', 2,
    'gear', jsonb_build_object('guns', 4, 'shield', 1, 'wingmates', 2, 'owned', jsonb_build_object('spread', 1, 'homing', 0, 'laser', 0), 'fitted', 'spread', 'bombs', 0))
$$;

-- ---- On to start, with maths on ----
select is((select count(*)::int from public.app_settings where not falcon_enabled), 0, 'the game is on for every class to start');
select is((select bool_and(falcon_maths = 'on' and not falcon_gentle) from public.app_settings), true, '... with maths on and Gentle off');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.falcon_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.falcon_runs $$, '42501', null, '... or the flights (with their answers)');
select throws_ok($$ select public.falcon_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.falcon_run(auth.uid(), '123456') $$, '42501', null, '... or read a flight through the server functions');
select throws_ok($$ select public.falcon_finish(auth.uid(), '123456', 0, '{}', '', 'cleared', 'gold', 1, 1, 1, 1, 1, 1, 0) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.falcon_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own Hangar');
select throws_ok($$ select public.teacher_set_falcon(true) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_falcon(maths => 'choose', gentle => true, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can set maths to choose and Gentle for all');
select throws_ok($$ select public.teacher_set_falcon(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_falcon(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select lives_ok($$ select public.teacher_set_unlimited_today('falcon', true, current_setting('test.cls')::uuid) $$, 'a teacher can give an Unlimited today day to Falcon Flight');
select pg_temp.reset();
select is((select falcon_enabled and falcon_maths = 'choose' and falcon_gentle from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');
select is((select s.unlimited_days ? 'falcon' from public.app_settings s where s.id = public.settings_id_of(pg_temp.id('0e'))), true, '... and Unlimited today is set');

-- ---- A flight: started once, each crate marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.falcon_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.falcon_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{"guns": 1}', '[{"answer": 42}]'), 'a flight starts');
select ok(not public.falcon_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{}', '[]'), 'a seed is used once per pupil');
select is(public.falcon_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s flight is not theirs');
select is(public.falcon_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select ok(public.falcon_claim(pg_temp.id('0a'), '123456', 0, true) and not public.falcon_claim(pg_temp.id('0a'), '123456', 0, false), 'a crate answer is marked once');
select ok(public.falcon_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 'gold'), '0:2', 'cleared', 'gold', 40, 40, 20, 22, 1, 30, 0), 'the flight finishes, making the pupil''s progress');
select ok(not public.falcon_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(2, 'gold'), '0:2', 'cleared', 'gold', 40, 40, 20, 22, 1, 30, 0), '... once');
select ok(not public.falcon_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished flight''s crates can''t be marked');
select is(public.falcon_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 1, "wins": 1}'::jsonb, 'flights today are counted');
select ok(public.falcon_start(pg_temp.id('0a'), '654321', '2', false, true, false, '{}', '[]'), 'another flight starts');
select ok(not public.falcon_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(2, 'gold'), '0:2', 'limped', null, 5, 0, 1, 22, 0, 0, 0), 'an old version is refused');
select ok(public.falcon_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(1, 'gold')) and not public.falcon_save_progress(pg_temp.id('0a'), 1, '{}'), 'a Hangar save lands once, and not from an old version');
-- The modes (20261217184842_falcon_modes.sql): a Boss Rush run is kept as wave 'rush' and a run that got to the end saves as 'finished'.
select ok(public.falcon_start(pg_temp.id('0a'), '777777', 'rush', false, true, false, '{}', '[]'), 'a Boss Rush run starts');
select ok(public.falcon_finish(pg_temp.id('0a'), '777777', 2, pg_temp.progress(1, 'gold'), '0:2', 'finished', null, 40, 10, 20, 22, 9, 30, 0), '... and saves as finished');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'falcon' and switch_column = 'falcon_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Falcon Flight is registered with its hooks and keeps its achievements through New Season');
select is(public.falcon_counts(pg_temp.id('0a')),
  '{"falcon_waves": 2, "falcon_popped": 120, "falcon_bosses": 1, "falcon_crates": 7, "falcon_stars_total": 900, "falcon_weapons": 2,
    "falcon_flawless": 1, "falcon_golds": 1, "falcon_wingmates": 2, "falcon_bombs": 5, "falcon_far_golds": 0, "falcon_far_popped": 0,
    "falcon_boss_16": 0, "falcon_boss_20": 0, "falcon_boss_24": 0, "falcon_boss_28": 0, "falcon_boss_32": 0, "falcon_boss_36": 0, "falcon_boss_40": 0}'::jsonb,
  'two waves cleared, the Crab-Tank beaten, robots, crates, stars, weapons (a special and level 4 guns), flawless, a gold, wingmates and bombs');
select public.game_progress_changed(pg_temp.id('0a'), 'falcon');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'falcon-wheels-up')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'falcon-crab'), '... and Wheels Up and Bay Defender with it');

-- ---- Trophies ----
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy in ('falcon-flight', 'golden-falcon')), 0, 'no trophy before the Scrap King');
select pg_temp.act_as_server();
select ok(public.falcon_save_progress(pg_temp.id('0a'), 3, '{"waves": {"12": {"clears": 1, "medal": "bronze"}}}'), 'a save with wave 12 cleared lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('falcon-flight', 'golden-falcon')),
  array['falcon-flight'], 'beating the Scrap King gives the Falcon Flight Trophy (and not the Golden Falcon)');

-- The Far Islands (20261217185514_falcon_rewards.sql): golds on waves 13-40 don't count towards Gold Wings or Golden Falcon.
select pg_temp.act_as_server();
select ok(public.falcon_save_progress(pg_temp.id('0a'), 4, '{"farPopped": 1200, "waves": {"16": {"clears": 1, "medal": "gold"}, "20": {"clears": 2, "medal": "gold"}, "5": {"clears": 1, "medal": "gold"}}}'), 'a save with Far Islands waves lands');
select pg_temp.reset();
select is((select jsonb_build_object('golds', c -> 'falcon_golds', 'far', c -> 'falcon_far_golds', 'popped', c -> 'falcon_far_popped', 'b16', c -> 'falcon_boss_16', 'b24', c -> 'falcon_boss_24')
  from (select public.falcon_counts(pg_temp.id('0a')) c) x), '{"golds": 1, "far": 2, "popped": 1200, "b16": 1, "b24": 0}'::jsonb, 'Far Islands golds, robots and bosses are counted apart from the home golds');
select pg_temp.act_as_server();
select ok(public.falcon_save_progress(pg_temp.id('0a'), 5, (select jsonb_build_object('modes', jsonb_build_object('rush', jsonb_build_object('finished', 1)),
  'waves', (select jsonb_object_agg(n::text, jsonb_build_object('clears', 1, 'medal', 'gold')) from generate_series(1, 40) n))) ), 'a save with all 40 waves gold and Boss Rush finished lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy like 'falcon-%' or trophy = 'golden-falcon' and player = pg_temp.id('0a')),
  array['falcon-ace-pic', 'falcon-boss-rush', 'falcon-far-ace', 'falcon-flight', 'falcon-queen', 'golden-falcon'], '... which gives the Queen, Far Islands Ace, Boss Rush and Golden Falcon trophies (and the Sky Ace picture, 20261218112603)');

-- ---- The teacher's read of one pupil, and the shared functions ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_falcon_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s Falcon Flight through the teacher read');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%falcon_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%iron_progress%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%neonjump_saves%',
  'the Progress tab''s Other games column has a Falcon Flight block and still has the others');

select * from finish();
rollback;
