-- Reel Bay (migration 20261218035237, id reel): progress, trips, the switches, the hub hooks and the trophies.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh reel, then scripts/scratch-test.sh reel supabase/tests/database/reel.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(45);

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
-- Seven kinds of fish in the log (and one seen at 0), 30 fish, a night catch, a gumboot, a big fish, the launch, 5 golds.
create function pg_temp.progress(giant integer) returns jsonb language sql as $$
  select jsonb_build_object('coins', 120, 'coinsTotal', 900, 'fish', 30, 'trips', 6, 'night', 1, 'gumboot', 1, 'big', 1, 'giant', giant,
    'golds', 5, 'guideDone', true,
    'log', jsonb_build_object(
      'sprat', jsonb_build_object('n', 9, 'bestG', 80, 'medal', 'silver'), 'spotty', jsonb_build_object('n', 4, 'bestG', 300, 'medal', 'bronze'),
      'mullet', jsonb_build_object('n', 3, 'bestG', 900, 'medal', 'gold'), 'kahawai', jsonb_build_object('n', 5, 'bestG', 2000, 'medal', 'gold'),
      'snapper', jsonb_build_object('n', 4, 'bestG', 3000, 'medal', 'gold'), 'gurnard', jsonb_build_object('n', 3, 'bestG', 700, 'medal', 'gold'),
      'flounder', jsonb_build_object('n', 2, 'bestG', 500, 'medal', 'bronze'), 'trevally', jsonb_build_object('n', 0, 'bestG', 0, 'medal', 'bronze')),
    'gear', jsonb_build_object('line', 1, 'reel', 0, 'rod', 0, 'bait', 0, 'boat', 2, 'lantern', 1, 'finder', 0))
$$;
-- Every one of the 22 kinds seen once.
create function pg_temp.all_kinds() returns jsonb language sql as $$
  select jsonb_build_object('fish', 22, 'log', (select jsonb_object_agg(k, jsonb_build_object('n', 1, 'bestG', 100, 'medal', 'bronze'))
    from unnest(array['sprat', 'spotty', 'mullet', 'kahawai', 'snapper', 'gurnard', 'flounder', 'trevally', 'kingfish', 'bluecod', 'parore',
      'moki', 'wrasse', 'butterfish', 'johndory', 'tarakihi', 'hapuku', 'bluenose', 'conger', 'octopus', 'albacore', 'gumboot']) k))
$$;

-- ---- On to start, with maths on ----
select is((select count(*)::int from public.app_settings where not reel_enabled), 0, 'the game is on for every class to start');
select is((select bool_and(reel_maths = 'on' and not reel_gentle) from public.app_settings), true, '... with maths on and Gentle off');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.reel_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.reel_trips $$, '42501', null, '... or the trips (with their answers)');
select throws_ok($$ select public.reel_load(auth.uid()) $$, '42501', null, '... or load a save through the server functions');
select throws_ok($$ select public.reel_run(auth.uid(), '123456') $$, '42501', null, '... or read a trip through the server functions');
select throws_ok($$ select public.reel_finish(auth.uid(), '123456', 0, '{}', '[]', '[]', 100, 3) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.reel_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own tackle');
select throws_ok($$ select public.teacher_set_reel(true) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switches ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_reel(maths => 'choose', gentle => true, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can set maths to choose and Gentle for all');
select throws_ok($$ select public.teacher_set_reel(target_class => current_setting('test.cls')::uuid) $$, '22023', null, 'a setting must be given');
select throws_ok($$ select public.teacher_set_reel(maths => 'lots', target_class => current_setting('test.cls')::uuid) $$, '22023', null, '... and a maths setting must be one of three');
select pg_temp.reset();
select is((select reel_enabled and reel_maths = 'choose' and reel_gentle from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), true, '... and the settings stay');

-- ---- A trip: started once, each bite marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.reel_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.reel_start(pg_temp.id('0a'), '123456', 'wharf', 'morning', false, true, true, '{"lineKg": 5}', '[{"fish": "sprat"}]', '[{"answer": 42}]'), 'a trip starts');
select ok(not public.reel_start(pg_temp.id('0a'), '123456', 'wharf', 'morning', false, true, true, '{}', '[]', '[]'), 'a seed is used once per pupil');
select is(public.reel_run(pg_temp.id('0b'), '123456'), null, 'another pupil''s trip is not theirs');
select is(public.reel_run(pg_temp.id('0a'), '123456') -> 'questions', '[{"answer": 42}]'::jsonb, 'the questions are kept as the server made them');
select is(public.reel_run(pg_temp.id('0a'), '123456') -> 'bites', '[{"fish": "sprat"}]'::jsonb, '... and so are the bites and the fight stats');
select ok(public.reel_claim(pg_temp.id('0a'), '123456', 0, true) and not public.reel_claim(pg_temp.id('0a'), '123456', 0, false), 'a bite''s answer is marked once');
select ok(public.reel_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(0), '["0:2"]', '[{"slot": 0, "fish": "sprat", "grams": 80, "outcome": "caught", "coins": 4}]', 4, 1), 'the trip finishes, making the pupil''s progress');
select ok(not public.reel_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(0), '[]', '[]', 0, 0), '... once');
select ok(not public.reel_claim(pg_temp.id('0a'), '123456', 1, true), 'a finished trip''s bites can''t be marked');
select ok(public.reel_start(pg_temp.id('0a'), '654321', 'rocks', 'night', false, true, false, '{}', '[]', '[]'), 'another trip starts');
select ok(not public.reel_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(0), '[]', '[]', 0, 0), 'an old version is refused');
select ok(public.reel_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(0)) and not public.reel_save_progress(pg_temp.id('0a'), 1, '{}'), 'a tackle shed save lands once, and not from an old version');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'reel' and switch_column = 'reel_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Reel Bay is registered with its hooks and keeps its achievements through New Season');
select ok(public.reel_counts(pg_temp.id('0a')) @>
  '{"reel_fish": 30, "reel_species": 7, "reel_night": 1, "reel_gumboot": 1, "reel_big": 1, "reel_launch": 1, "reel_golds": 5, "reel_pools": 0, "reel_shinies": 0}'::jsonb,
  'fish, kinds in the log (not one seen at 0), night, gumboot, big fish, the launch and golds are counted');
select public.game_progress_changed(pg_temp.id('0a'), 'reel');
select ok((select array_agg(achievement order by achievement) from public.achievements where player = pg_temp.id('0a') and achievement like 'reel-%')
  @> array['reel-big-one', 'reel-bucket', 'reel-captain', 'reel-first', 'reel-gold-medals', 'reel-gumboot', 'reel-night-owl', 'reel-spotter'],
  '... and First Catch, Bucket Full, Fish Spotter, Night Owl, Gumboot!, Big One, Deep Sea Captain and Gold Medal Fisher with them');

-- ---- Trophies ----
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy in ('reel-master', 'reel-giant')), 0, 'no trophy before a giant or the whole log');
select pg_temp.act_as_server();
select ok(public.reel_save_progress(pg_temp.id('0a'), 2, pg_temp.progress(1)), 'a save with a giant catch lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('reel-master', 'reel-giant')),
  array['reel-giant'], 'a giant hapuku or kingfish gives the Giant Catch trophy (and not Master Angler)');
select pg_temp.act_as_server();
select ok(public.reel_save_progress(pg_temp.id('0a'), 3, pg_temp.all_kinds()), 'a save with all 22 kinds in the log lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('reel-master', 'reel-giant')),
  array['reel-giant', 'reel-master'], '... which gives Master Angler too');

-- ---- The shared functions ----
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%reel_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%falcon_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%iron_progress%',
  'the Progress tab''s Other games column has a Reel Bay block and still has the others');
select ok(pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%reel_trips%'
  and pg_get_functiondef('public.pulse_plays(integer)'::regprocedure) like '%falcon_runs%',
  'Site Pulse counts finished trips and still counts Falcon Flight''s flights');

-- The expansion: new spots, the class's Clean Bay meter (once per trip, fills at 60), the new achievements and trophies.
reset role;
select ok(public.reel_start(pg_temp.id('0a'), '777777', 'pools', 'evening', false, true, false, '{}', '[]', '[]'),
  'a Rock Pools trip starts (reel_start takes every new spot)');
select ok(public.reel_start(pg_temp.id('0a'), '777778', 'river', 'day', false, true, false, '{}', '[]', '[]')
  and public.reel_start(pg_temp.id('0a'), '777779', 'wreck', 'day', false, true, false, '{}', '[]', '[]'),
  'River Mouth and Shipwreck trips start too');
insert into public.class_members (student_id, class_id, how) values ('00000000-0000-0000-0000-00000000000a', current_setting('test.cls')::uuid, 'teacher')
  on conflict (student_id) do update set class_id = excluded.class_id;
select public.reel_add_trash('00000000-0000-0000-0000-00000000000a', 12, 'trip-1');
select public.reel_add_trash('00000000-0000-0000-0000-00000000000a', 12, 'trip-1');
select is((public.reel_clean_bay('00000000-0000-0000-0000-00000000000a') ->> 'n')::int, 12, 'trash counts once per trip');
select public.reel_add_trash('00000000-0000-0000-0000-00000000000a', 12, 'trip-' || i) from generate_series(2, 5) i;
select is((public.reel_clean_bay('00000000-0000-0000-0000-00000000000a') ->> 'fullDay'),
  ((now() at time zone 'Pacific/Auckland')::date)::text, 'a full meter turns the boost on for today');
select is((select count(*)::int from public.achievement_types where game = 'reel'), 28, 'Reel Bay has 28 achievements');
select is((select count(*)::int from public.trophy_types where game = 'reel'), 8, '... and 8 trophies');
select is((select (public.reel_counts(t.player) ->> 'reel_species')::int from public.reel_saves t limit 1) >= 0, true, 'the counts still read');

-- The crab team (shared/reel/team.ts): five cups won give the Golden Claw once, the counts and the best-score boards read the save.
update public.reel_saves set progress = progress || '{"races": {"day": "2026-12-22", "n": 1, "wins": 9}, "team": {"stars": [3, 3, 3, 3, 3], "streak": 31, "coach": 9, "hats": ["party", "crown"]}}'
where player = pg_temp.id('0a');
update public.reel_saves set progress = progress || '{"coins": 5}' where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'reel-golden-claw'), 1, 'winning the last cup gives the Golden Claw, once');
select is((select array[c ->> 'reel_race_wins', c ->> 'reel_race_streak', c ->> 'reel_race_coach', c ->> 'reel_race_hats', c ->> 'reel_race_cups',
    (select public.board_pick(array(select public.board_values(s.progress, g.path)), g.pick, g.low, g.high)::int::text from public.reel_saves s, public.game_measures g
     where s.player = pg_temp.id('0a') and g.game = 'reel' and g.id = 'race-streak')]
  from public.reel_counts(pg_temp.id('0a')) c), array['9', '31', '9', '2', '5', '31'], 'the crab race counts and the beats board read the save');

select * from finish();
rollback;
