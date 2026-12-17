-- Cinderwatch (migrations 20261217235154 and 20261218093812 more lands, id cinderwatch): progress, battles, the switch, the hub hooks, trophies and quests.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh cinderwatch, then scripts/scratch-test.sh cinderwatch supabase/tests/database/cinderwatch.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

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
-- n lands won (all with every flame when flawless), plus totals.
create function pg_temp.progress(n integer, flawless boolean) returns jsonb language sql as $$
  select jsonb_build_object('lands', coalesce((select jsonb_object_agg(i::text, jsonb_build_object('plays', 2, 'wins', 1, 'best', 5, 'bestFlames', case when flawless then 20 else 9 end))
                                               from generate_series(1, n) i), '{}'::jsonb),
    'battles', 12, 'wins', n, 'waves', 40, 'builds', 55, 'slain', 640, 'flawless', case when flawless then n else 0 end, 'guideDone', true)
$$;

select is((select count(*)::int from public.app_settings where not cinderwatch_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.cinderwatch_saves $$, '42501', null, 'a pupil cannot read anyone''s progress');
select throws_ok($$ select * from public.cinderwatch_battles $$, '42501', null, '... or the battles (with their answers)');
select throws_ok($$ select public.cinderwatch_battle(auth.uid(), '123456') $$, '42501', null, '... or read a battle through the server functions');
select throws_ok($$ select public.cinderwatch_finish(auth.uid(), '123456', 0, '{}', true, 5, 20, 1, 9, 0, 9) $$, '42501', null, '... or finish one with any result');
select throws_ok($$ select public.cinderwatch_save_progress(auth.uid(), 0, '{}') $$, '42501', null, '... or save their own progress');
select throws_ok($$ select public.teacher_set_cinderwatch(false) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_cinderwatch(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off for the class');
select pg_temp.reset();
select is((select cinderwatch_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');

-- ---- A battle: started once, each answer marked once, finished once with the progress ----
select pg_temp.act_as_server();
select is(public.cinderwatch_load(pg_temp.id('0a')), null, 'a new pupil has no progress yet');
select ok(public.cinderwatch_start(pg_temp.id('0a'), '123456', 1, '[{"answer": 42}]'), 'a battle starts');
select ok(not public.cinderwatch_start(pg_temp.id('0a'), '123456', 1, '[]'), 'a seed is used once per pupil');
select is(public.cinderwatch_battle(pg_temp.id('0b'), '123456'), null, 'another pupil''s battle is not theirs');
select ok(public.cinderwatch_claim(pg_temp.id('0a'), '123456', 0, true) and not public.cinderwatch_claim(pg_temp.id('0a'), '123456', 0, false), 'an answer is marked once');
select ok(public.cinderwatch_finish(pg_temp.id('0a'), '123456', 0, pg_temp.progress(1, false), true, 5, 9, 60, 4, 1, 13), 'the battle finishes, making the pupil''s progress');
select ok(not public.cinderwatch_finish(pg_temp.id('0a'), '123456', 1, pg_temp.progress(1, false), true, 5, 9, 60, 4, 1, 13), '... once');
select is(public.cinderwatch_finished_today(pg_temp.id('0a'), (now() at time zone 'Pacific/Auckland')::date), 1, 'battles finished today are counted');
select ok(public.cinderwatch_start(pg_temp.id('0a'), '654321', 2, '[]')
  and not public.cinderwatch_finish(pg_temp.id('0a'), '654321', 7, pg_temp.progress(1, false), false, 2, 0, 9, 1, 1, 2), 'an old version is refused');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'cinderwatch' and switch_column = 'cinderwatch_enabled' and counts_fn is not null
  and rules_fn is not null and players_fn is not null and season_fn is null and last_played_fn is not null and keep_achievements),
  'Cinderwatch is registered with its hooks and keeps its achievements through New Season');
select is(public.cinderwatch_counts(pg_temp.id('0a')),
  '{"cinderwatch_lands": 1, "cinderwatch_battles": 12, "cinderwatch_slain": 640, "cinderwatch_maths_right": 55, "cinderwatch_flawless": 0}'::jsonb,
  'lands won, battles, monsters, towers and flawless wins are counted');
select public.game_progress_changed(pg_temp.id('0a'), 'cinderwatch');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'cinderwatch-ashen')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'cinderwatch-frost'), '... and Bone Breaker with it, not Frost Breaker');

-- ---- Trophies and the quest tally ----
select pg_temp.act_as_server();
select ok(public.cinderwatch_save_progress(pg_temp.id('0a'), 1, pg_temp.progress(5, false)), 'a save with all five lands won lands');
select pg_temp.reset();
select is((select array_agg(trophy order by trophy) from public.trophies where player = pg_temp.id('0a') and trophy in ('cinderwatch-keeper', 'golden-beacon')),
  array['cinderwatch-keeper'], 'winning every land gives the Beacon Keeper (and not the Golden Beacon)');
select pg_temp.act_as_server();
select ok(public.cinderwatch_save_progress(pg_temp.id('0a'), 2, pg_temp.progress(5, true)), 'a save with every land won flawlessly lands');
select pg_temp.reset();
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'golden-beacon'), 1, '... which gives the Golden Beacon');

-- ---- More lands (20261218093812): battles on lands 1 to 20, and the Beacon of Twenty ----
select pg_temp.act_as_server();
select ok(public.cinderwatch_start(pg_temp.id('0b'), '777777', 20, '[]'), 'a battle can start on land 20');
select throws_ok($$ select public.cinderwatch_start(pg_temp.id('0b'), '777778', 21, '[]') $$, '22023', null, '... but not on land 21');
select ok(public.cinderwatch_save_progress(pg_temp.id('0a'), 3, pg_temp.progress(20, false)), 'a save with all twenty lands won');
select pg_temp.reset();
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'cinderwatch-twenty'), 1, '... gives the Beacon of Twenty');

select * from finish();
rollback;
