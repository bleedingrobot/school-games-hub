-- Spout Town (migration 20261220163512_spout.sql, id spout): saves, brick carts, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh spout, then scripts/scratch-test.sh spout supabase/tests/database/spout.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(41);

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

select is((select count(*)::int from public.app_settings where not spout_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.spout_saves $$, '42501', null, 'a pupil cannot read anyone''s town');
select throws_ok($$ select * from public.spout_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.spout_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.spout_claim(auth.uid(), '123456', 0, true, 'shop') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.spout_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their town');
select throws_ok($$ select public.teacher_set_spout(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_spout(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select spout_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set spout_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.spout_load(pg_temp.id('0a')), null, 'a new pupil has no town yet');
select ok(public.spout_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.spout_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.spout_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.spout_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.spout_claim(pg_temp.id('0a'), '123456', 0, true, 'overtime'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.spout_claim(pg_temp.id('0a'), '123456', 0, false, 'overtime'), null, '... once');
select throws_ok($$ select public.spout_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'boat') $$, '22023', null, 'only the three moments count');
select is(public.spout_claim(pg_temp.id('0a'), '123456', 1, false, 'shop'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.spout_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.spout_load(pg_temp.id('0a')) -> 'tallies', '{"overtime": 1, "bonus": 0, "shop": 0, "visits": 1, "days": 1, "singularities": 0, "tier": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.spout_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the town saves from its version');
select ok(not public.spout_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.spout_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first town save lands');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'spout' and switch_column = 'spout_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Spout Town is registered with its hooks');
select is(public.spout_counts(pg_temp.id('0a')) -> 'spout_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'spout');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'spout-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'spout-overtime1'), '... and First Brick Cart and Beat the Clock with it');

-- ---- Big Bang and tier achievements come from the game's own save ----
select ok(public.spout_save(pg_temp.id('0a'), (select version from public.spout_saves where player = pg_temp.id('0a')),
  jsonb_build_object('text', '{"tier": 10, "stats": {"prestiges": 3}}')), 'a save with 3 Big Bangs and tier 10 lands');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'spout-singularity')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'spout-tier10')
  and (select singularities from public.spout_saves where player = pg_temp.id('0a')) = 3, '... and gives Big Bang! and Wtown New Universe');
select ok(exists (select 1 from public.owned_titles where player = pg_temp.id('0a') and title = 'the-creator'), '... and the gold title The Creator');

-- ---- 10 rounds a day (the function passes the allowance; null is no limit) ----
select is(array[public.spout_round(pg_temp.id('0a'), '2027-02-01', 2), public.spout_round(pg_temp.id('0a'), '2027-02-01', 2),
  public.spout_round(pg_temp.id('0a'), '2027-02-01', 2), public.spout_round(pg_temp.id('0a'), '2027-02-01', null),
  public.spout_round(pg_temp.id('0a'), '2027-02-02', 2)], array[1, 2, null, 3, 1], 'rounds are counted a day, refused past the allowance, and start again the next day');
select is(public.spout_reset_turns(pg_temp.id('0a')), 'Spout Town', 'Reset my turns gives today''s rounds back');

-- ---- The Spout Town Cup: 20 different days ----
update public.spout_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'spout-town-cup'), 0, 'no Spout Town Cup at 19 days');
update public.spout_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'spout-town-cup'), 1, '... and the Cup on the 20th day');

-- ---- Class quests: a finished visit counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'spout-%'), 2, 'Spout Town has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'spout-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.spout_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]'), 'another visit starts');
select ok((public.spout_claim(pg_temp.id('0a'), '900001', 0, false, 'bonus') ->> 'finished')::boolean, '... and finishes with a wrong answer');
select ok(public.spout_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'a third starts and is left when a fourth starts');
select ok(public.spout_start(pg_temp.id('0a'), '900003', '[{"answer": 1}]'), '... (the fourth)');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'spout_finishes'), 1, 'only the finished visit counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_spout_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s town');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%spout_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%cozy_saves%',
  'the Progress tab''s Other games column has a Spout Town block and still has the others');

select * from finish();
rollback;
