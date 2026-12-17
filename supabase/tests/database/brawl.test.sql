-- Bolt Brawlers (migrations 20261218001930 and 20261218062108 Champion mode, id brawl): progress, fights, the switches, the hub
-- hooks and the trophies.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh brawl, then scripts/scratch-test.sh brawl supabase/tests/database/brawl.test.sql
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
-- Rival 1 won with a gold, rival 4 (Boiler Bob) won with a bronze, Rocket Uppercut owned, 2,100 bolts collected.
create function pg_temp.progress(wins integer, medal text) returns jsonb language sql as $$
  select jsonb_build_object('rivals', jsonb_build_object(
      '1', jsonb_build_object('wins', wins, 'losses', 0, 'medal', medal, 'bestHp', 90),
      '4', jsonb_build_object('wins', 1, 'losses', 1, 'medal', 'bronze', 'bestHp', 40)),
    'bolts', 300, 'boltsTotal', 2100, 'wins', 2, 'supersLanded', 6, 'flawless', 1, 'bestCombo', 5, 'champions', 1, 'guideDone', true, 'fights', 3,
    'gear', jsonb_build_object('armour', 2, 'core', 1, 'charger', 1, 'uppercut', true, 'spin', false))
$$;

-- ---- On to start, with maths on ----
select is((select count(*)::int from public.app_settings where not brawl_enabled), 0, 'the game is on for every class to start');
select is((select bool_and(brawl_maths = 'on' and not brawl_gentle) from public.app_settings), true, '... with maths on and Gentle off');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.brawl_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.brawl_runs $$, '42501', null, '... or the fights (with their answers)');
select throws_ok($$ select public.brawl_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.brawl_run(auth.uid(), '123456') $$, '42501', null, '... or read a fight through the server functions');
select throws_ok($$ select public.brawl_finish(auth.uid(), '123456', 0, '{}', '', 'won', 'gold', 2, 0, 1, 1, 1, 1, 100) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.brawl_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own Garage');
select throws_ok($$ select public.teacher_set_brawl(true) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_brawl(maths => 'choose', gentle => true, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can set maths to choose and Gentle for all');
select throws_ok($$ select public.teacher_set_brawl(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_brawl(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select lives_ok($$ select public.teacher_set_unlimited_today('brawl', true, current_setting('test.cls')::uuid) $$, 'a teacher can give an Unlimited today day to Bolt Brawlers');
select pg_temp.reset();
select is((select brawl_enabled and brawl_maths = 'choose' and brawl_gentle from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');
select is((select s.unlimited_days ? 'brawl' from public.app_settings s where s.id = public.settings_id_of(pg_temp.id('0e'))), true, '... and Unlimited today is set');

-- ---- A fight: started once, each Super marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.brawl_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.brawl_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{"armour": 1}', '[{"answer": 42}]'), 'a fight starts');
select ok(not public.brawl_start(pg_temp.id('0a'), '123456', '1', false, true, true, '{}', '[]'), 'a seed is used once per pupil');
select is(public.brawl_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s fight is not theirs');
select is(public.brawl_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select ok(public.brawl_claim(pg_temp.id('0a'), '123456', 0, true) and not public.brawl_claim(pg_temp.id('0a'), '123456', 0, false), 'a Super answer is marked once');
select ok(public.brawl_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 'gold'), '0:2', 'won', 'gold', 2, 0, 12, 60, 60, 1, 80), 'the fight finishes, making the pupil''s progress');
select ok(not public.brawl_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(2, 'gold'), '0:2', 'won', 'gold', 2, 0, 12, 60, 60, 1, 80), '... once');
select ok(not public.brawl_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished fight''s Supers can''t be marked');
select is(public.brawl_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 1, "wins": 1}'::jsonb, 'fights today are counted');
select ok(public.brawl_start(pg_temp.id('0a'), '654321', '2', false, true, false, '{}', '[]'), 'another fight starts');
select ok(not public.brawl_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(2, 'gold'), '0:2', 'lost', null, 0, 2, 1, 5, 5, 0, 0), 'an old version is refused');
select ok(public.brawl_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(1, 'gold')) and not public.brawl_save_progress(pg_temp.id('0a'), 1, '{}'), 'a Garage save lands once, and not from an old version');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'brawl' and switch_column = 'brawl_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Bolt Brawlers is registered with its hooks and keeps its achievements through New Season');
select is(public.brawl_counts(pg_temp.id('0a')),
  '{"brawl_wins": 2, "brawl_bolts_total": 2100, "brawl_champions": 1, "brawl_supers": 6, "brawl_flawless": 1, "brawl_specials": 2, "brawl_golds": 1, "brawl_best_combo": 5,
    "brawl_champ_wins": 0, "brawl_champ_yard": 0, "brawl_champ_city": 0, "brawl_champ_tower": 0, "brawl_rival_paints": 0}'::jsonb,
  'fights won, bolts, a champion, Supers, flawless rounds, two specials (Spark Ball and the uppercut), a gold and the best combo');
select public.game_progress_changed(pg_temp.id('0a'), 'brawl');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'brawl-first-bout')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'brawl-collector')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'brawl-yard-boss')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'brawl-combo'), '... and First Bout, Bolt Collector, Yard Boss and Combo Crafter with it');

-- ---- Trophies ----
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy in ('bolt-brawlers-belt', 'golden-gloves')), 0, 'no trophy before Mega Bolt');
select pg_temp.act_as_server();
select ok(public.brawl_save_progress(pg_temp.id('0a'), 2, '{"rivals": {"12": {"wins": 1, "medal": "bronze"}}}'), 'a save with rival 12 beaten lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('bolt-brawlers-belt', 'golden-gloves')),
  array['bolt-brawlers-belt'], 'beating Mega Bolt gives the Bolt Brawlers Belt (and not the Golden Gloves)');
select pg_temp.act_as_server();
select ok(public.brawl_save_progress(pg_temp.id('0a'), 3, (select jsonb_build_object('rivals', jsonb_object_agg(n::text, jsonb_build_object('wins', 1, 'medal', 'gold'))) from generate_series(1, 12) n)), 'a save with gold on all 12 rivals lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('bolt-brawlers-belt', 'golden-gloves')),
  array['bolt-brawlers-belt', 'golden-gloves'], '... which gives the Golden Gloves');

-- ---- Champion mode (20261218062108): counts, achievements and the Champion Crown ----
select pg_temp.act_as_server();
select ok(public.brawl_save_progress(pg_temp.id('0a'), 4, (select jsonb_build_object('rivals', jsonb_object_agg(n::text, jsonb_build_object('wins', 1, 'medal', 'gold')),
    'champ', jsonb_object_agg(n::text, jsonb_build_object('wins', case when n <= 6 then 1 else 0 end, 'medal', 'bronze')) filter (where n <= 7),
    'champWins', 7, 'paintsRival', jsonb_build_array('rival-1', 'rival-2', 'rival-3', 'rival-4', 'rival-5', 'rival-6')) from generate_series(1, 12) n)),
  'a save with six Champion rematches won lands');
select pg_temp.reset();
select is(public.brawl_counts(pg_temp.id('0a')) - array['brawl_wins', 'brawl_bolts_total', 'brawl_champions', 'brawl_supers', 'brawl_flawless', 'brawl_specials', 'brawl_golds', 'brawl_best_combo'],
  '{"brawl_champ_wins": 7, "brawl_champ_yard": 4, "brawl_champ_city": 2, "brawl_champ_tower": 0, "brawl_rival_paints": 6}'::jsonb,
  'Champion wins, each league''s Champion rematches won (a 0-win record doesn''t count) and rival paints are counted');
select public.game_progress_changed(pg_temp.id('0a'), 'brawl');
select is((select array_agg(achievement order by achievement) from public.achievements where player = pg_temp.id('0a') and achievement in
    ('brawl-champ-challenger', 'brawl-champ-yard', 'brawl-champ-city', 'brawl-champ-tower', 'brawl-paint-collector')),
  array['brawl-champ-challenger', 'brawl-champ-yard', 'brawl-paint-collector'], '... giving Champion Challenger, Champion of the Yard and Paint Collector');
select pg_temp.act_as_server();
select public.brawl_save_progress(pg_temp.id('0a'), 5, (select jsonb_build_object('champ', jsonb_object_agg(n::text, jsonb_build_object('wins', 1, 'medal', 'silver'))) from generate_series(1, 12) n));
select pg_temp.reset();
select ok(exists (select 1 from public.trophies where player = pg_temp.id('0a') and trophy = 'champion-crown'), 'all 12 Champion rematches won gives the Champion Crown');

-- ---- The teacher's read of one pupil, and the shared functions ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_brawl_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s Bolt Brawlers through the teacher read');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%brawl_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%falcon_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%iron_progress%',
  'the Progress tab''s Other games column has a Bolt Brawlers block and still has the others');
select ok(pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%brawl_runs%'
  and pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%falcon_runs%', 'Site Pulse counts finished fights too, and still counts the others');

select * from finish();
rollback;
