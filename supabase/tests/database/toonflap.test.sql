-- Toon Flap (migration 20261111000100, id toonflap): progress, runs, the switches and the hub hooks; Sky Dash (20261112003000).
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh toonflap, then scripts/scratch-test.sh toonflap supabase/tests/database/toonflap.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(52);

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
create function pg_temp.progress(finishes integer, medal text) returns jsonb language sql as $$
  select jsonb_build_object('levels', jsonb_build_object('garden', jsonb_build_object('finishes', finishes, 'best', 30, 'bestPlain', null, 'medal', medal)),
    'checksRight', 1, 'streak', 1, 'cleanFlights', 1, 'rightGaps', 0, 'potions', 0, 'potionsEarned', 0)
$$;

-- ---- On for every class, with maths and read time on ----
select is((select bool_and(toonflap_enabled) from public.app_settings), true, 'the game is on everywhere (switched on for every class, 20261111000200)');
select is((select bool_and(toonflap_maths = 'on' and toonflap_read_time) from public.app_settings), true, '... with maths and read time on');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.toonflap_progress $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.toonflap_runs $$, '42501', null, '... or the runs (with their answers)');
select throws_ok($$ select public.toonflap_run(auth.uid(), '123456') $$, '42501', null, '... or read a run through the server functions');
select throws_ok($$ select public.toonflap_finish(auth.uid(), '123456', 0, '{}', '', 1, 'gold', 0, 0, 0, false) $$, '42501', null, '... or finish one with any time');
select throws_ok($$ select public.toonflap_claim(auth.uid(), '123456', 0, true) $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.toonflap_dash_finish(auth.uid(), '123456', 0, '{}', '', 1, 999, 0, 0, false) $$, '42501', null, '... or save a Sky Dash with any score');
select throws_ok($$ select * from public.toonflap_dash_best $$, '42501', null, '... or read the Sky Dash bests directly');
select throws_ok($$ select public.teacher_set_toonflap(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_toonflap(enabled => true, read_time => false, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can switch it on and read time off');
select throws_ok($$ select public.teacher_set_toonflap(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_toonflap(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select pg_temp.reset();
select is((select toonflap_enabled and not toonflap_read_time from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');

-- ---- A run: started once, each check marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.toonflap_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select throws_ok($$ select public.toonflap_load('00000000-0000-0000-0000-000000000099') $$, '22023', null, 'nobody who is not a pupil');
select ok(public.toonflap_start(pg_temp.id('0a'), '123456', 'garden', false, true, '[{"answer": 42}]', '[]'), 'a run starts');
select ok(not public.toonflap_start(pg_temp.id('0a'), '123456', 'garden', false, true, '[]', '[]'), 'a seed is used once per pupil');
select is(public.toonflap_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s run is not theirs');
select is(public.toonflap_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select ok(public.toonflap_claim(pg_temp.id('0a'), '123456', 0, true), 'a check is marked');
select ok(not public.toonflap_claim(pg_temp.id('0a'), '123456', 0, false), '... once');
select is(public.toonflap_runs_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), '{"started": 1, "finished": 0, "wins": 0, "dashes": 0}'::jsonb, 'runs today are counted');
select ok(public.toonflap_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, 'gold'), '1,2,3', 27.5, 'gold', 0, 1, 0, false), 'the run finishes, making the pupil''s progress');
select ok(not public.toonflap_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(2, 'gold'), '1,2,3', 27.5, 'gold', 0, 1, 0, false), '... once');
select ok(not public.toonflap_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished run''s checks can''t be marked');
select ok(public.toonflap_start(pg_temp.id('0a'), '654321', 'garden', false, true, '[]', '[]'), 'another run starts');
select ok(not public.toonflap_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(2, 'gold'), '1', 30, 'silver', 1, 0, 0, false), 'an old version is refused');
select ok(public.toonflap_save_picks(pg_temp.id('0a'), '{"flyer": "puppy-plane", "trail": null}'), 'a flyer is picked');
select is(public.toonflap_load(pg_temp.id('0a')) -> 'version', '1'::jsonb, '... without moving the version on');

-- ---- Sky Dash: kept like a run, the season best for the class board ----
select ok(public.toonflap_start(pg_temp.id('0a'), '777778', 'dash', false, true, '[]', '[]'), 'a dash starts');
select is(public.toonflap_dash_finish(pg_temp.id('0a'), '777778', (public.toonflap_load(pg_temp.id('0a')) ->> 'version')::int, pg_temp.progress(1, 'gold'), '1,2', 40, 25, 1, 1, false),
  '{"before": 0}'::jsonb, 'a dash finishes and says the season best before it');
select is(public.toonflap_dash_board(pg_temp.id('0a')) -> 'mine' -> 'walls', '25'::jsonb, '... and the pupil is on their class board');
select is(public.toonflap_dash_finish(pg_temp.id('0a'), '777778', 2, pg_temp.progress(1, 'gold'), '1,2', 40, 25, 1, 1, false), null, '... once');
select is(public.toonflap_dash_board(pg_temp.id('0b')) -> 'mine', 'null'::jsonb, 'a pupil with no dash has no line of their own');
select public.toonflap_season(array[pg_temp.id('0a')]);
select is(public.toonflap_dash_board(pg_temp.id('0a')) -> 'mine', 'null'::jsonb, 'New Season clears the board');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'toonflap' and switch_column = 'toonflap_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn = 'public.toonflap_season(uuid[])'::regprocedure and last_played_fn is not null and keep_achievements),
  'Toon Flap is registered with its hooks; New Season clears only the Sky Dash board');
select ok(public.toonflap_counts(pg_temp.id('0a')) @>
  '{"toonflap_levels": 1, "toonflap_clean": 1, "toonflap_gaps": 0, "toonflap_golds": 1, "toonflap_flyers": 0, "toonflap2_levels": 0, "toonflap_all_golds": 1}'::jsonb,
  'one level finished, one clean flight, one gold, no flyer yet, nothing in World 2');
select public.game_progress_changed(pg_temp.id('0a'), 'toonflap');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'toonflap-first'), '... and the First Flight achievement with it');


-- ---- World 2, Toon Studios (20261217121022): its own records, measures and trophies ----
update public.toonflap_progress set progress = progress || jsonb_build_object(
  'world2', (select jsonb_object_agg(id, jsonb_build_object('finishes', 10, 'best', 50, 'bestPlain', null, 'medal', case when id in ('reel', 'pages', 'candy', 'woods', 'popart') then 'gold' else 'silver' end, 'clean', 1))
    from unnest(array['reel', 'pages', 'candy', 'woods', 'popart', 'rhyme', 'meadow', 'pixel', 'bricks', 'showdown']) id),
  'bounces', 120, 'portals', 3)
where player = pg_temp.id('0a');
select ok(public.toonflap_counts(pg_temp.id('0a')) @>
  '{"toonflap_levels": 1, "toonflap2_levels": 10, "toonflap2_golds": 5, "toonflap2_flyers": 10, "toonflap_bounces": 120, "toonflap_portals": 3, "toonflap_popart_clean": 1, "toonflap_woods_clean": 1, "toonflap_all_golds": 6}'::jsonb,
  'World 2 counts apart from World 1');
select is((select max(season) from public.trophies where player = pg_temp.id('0a') and trophy = 'toonflap-golden-reel'), 2, 'all 10 finished and 5 golds: the Golden Reel''s silver step');
select is((select count(*)::integer from public.trophies where player = pg_temp.id('0a') and trophy = 'toonflap-directors-cut'), 0, '... and no Director''s Cut without gold on all 20');
select public.game_progress_changed(pg_temp.id('0a'), 'toonflap');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'toonflap-springs'), 'Spring Loaded after 100 bounces');
select ok(not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'toonflap-portals'), '... but not Portal Hopper with 3 portals');


-- ---- Expansion 2, Showdowns (20261217122302): bosses, the Workshop, seasonal skies and the Weekly Cup ----
update public.toonflap_progress set progress = progress || jsonb_build_object(
  'bosses', jsonb_build_object('boss-grumble', jsonb_build_object('finishes', 6, 'best', 50, 'bestPlain', null, 'medal', 'silver', 'wins', 5, 'cleanWins', 1)),
  'seasonal', jsonb_build_object('matariki', jsonb_build_object('finishes', 1, 'best', 50, 'bestPlain', null, 'medal', 'bronze', 'allPresents', 1))),
  picks = picks || '{"looks": {"fantail": {"hat": "cap"}, "puppy-plane": {"colour": "red"}, "jet-bot": {}}}'::jsonb
where player = pg_temp.id('0a');
select ok(public.toonflap_counts(pg_temp.id('0a')) @>
  '{"toonflap_bosses": 1, "toonflap_bosses_clean": 1, "toonflap_boss_wins": 5, "toonflap_boss_flyers": 1, "toonflap_dressed": 2, "toonflap_matariki_all": 1, "toonflap_easter_all": 0, "toonflap_cup_weeks": 0}'::jsonb,
  'Expansion 2 counts: bosses, dressed flyers (an empty look doesn''t count) and Matariki stars');
select is((select max(season) from public.trophies where player = pg_temp.id('0a') and trophy = 'toonflap-boss-belt'), 1, 'one boss beaten: the Boss Belt''s bronze step');

insert into public.class_members (class_id, student_id) values
  (current_setting('test.cls')::uuid, pg_temp.id('0a')), (current_setting('test.cls')::uuid, pg_temp.id('0b')) on conflict do nothing;
select pg_temp.act_as_server();
select public.toonflap_cup_save(pg_temp.id('0a'), '2026-11-30', l, 40) from unnest(array['garden', 'mesa', 'reef']) l;
select public.toonflap_cup_save(pg_temp.id('0a'), '2026-11-30', 'garden', 30);
select public.toonflap_cup_save(pg_temp.id('0a'), '2026-11-30', 'garden', 35);
select public.toonflap_cup_save(pg_temp.id('0b'), '2026-11-30', l, 45) from unnest(array['garden', 'mesa', 'reef']) l;
select is(public.toonflap_cup_board(pg_temp.id('0a'), '2026-11-30', array['garden', 'mesa', 'reef']) -> 'mine' -> 'total', '110.0'::jsonb, 'the Cup keeps each level''s best time and adds them up');
select is(jsonb_array_length(public.toonflap_cup_board(pg_temp.id('0a'), '2026-11-30', array['garden', 'mesa', 'reef']) -> 'rows'), 2, '... and the class board has both pupils who flew all 3');
select public.toonflap_cup_awards('2026-11-30', array['garden', 'mesa', 'reef']);
select public.toonflap_cup_awards('2026-11-30', array['garden', 'mesa', 'reef']);
select is((select array_agg(place order by place) from public.toonflap_cup_medals where week = '2026-11-30'), array[1, 2], 'a closed week gives each class''s top 3 a Cup medal, once');
select is((select count(*)::integer from public.trophies where player = pg_temp.id('0a') and trophy = 'toonflap-cup-champion'), 3, '... first place: all 3 Toon Cup steps');
select is((select count(*)::integer from public.trophies where player = pg_temp.id('0b') and trophy = 'toonflap-cup-champion'), 2, '... second place: bronze and silver');
select pg_temp.reset();
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select public.toonflap_cup_save(auth.uid(), '2026-11-30', 'garden', 1) $$, '42501', null, 'a pupil cannot save a Cup time themselves');
select pg_temp.reset();

select * from finish();
rollback;
