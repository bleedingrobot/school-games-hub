-- Ember Rescue (migration 20261222204906_ember.sql, id ember): saves, maths sets, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh ember, then scripts/scratch-test.sh ember supabase/tests/database/ember.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(51);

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

select is((select count(*)::int from public.app_settings where not ember_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.ember_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.ember_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.ember_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.ember_claim(auth.uid(), '123456', 0, true, 'heli') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.ember_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.ember_finish(auth.uid(), 1, 0, null) $$, '42501', null, '... or finish a level themselves');
select throws_ok($$ select public.teacher_set_ember(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_ember(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select ember_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set ember_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.ember_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.ember_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.ember_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.ember_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.ember_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.ember_claim(pg_temp.id('0a'), '123456', 0, true, 'boost'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.ember_claim(pg_temp.id('0a'), '123456', 0, false, 'boost'), null, '... once');
select throws_ok($$ select public.ember_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'gem') $$, '22023', null, 'only the maths moments count');
select is(public.ember_claim(pg_temp.id('0a'), '123456', 1, false, 'heli'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.ember_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.ember_load(pg_temp.id('0a')) -> 'tallies', '{"boost": 1, "fuel": 0, "revive": 0, "heli": 0, "bonus": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.ember_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.ember_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.ember_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');

-- ---- Levels: in order, the day's new ones, the gap ----
select is(public.ember_finish(pg_temp.id('0a'), 2, 0, 2), '{"result": "order", "level": 0, "used": 0}'::jsonb, 'level 2 is shut until level 1 is finished');
select is(public.ember_finish(pg_temp.id('0a'), 1, 15000, 2), '{"result": "ok", "level": 1, "used": 1}'::jsonb, 'a first finish counts');
select is(public.ember_finish(pg_temp.id('0a'), 2, 15000, 2), '{"result": "soon", "level": 1, "used": 1}'::jsonb, '... but not another straight after');
select is(public.ember_finish(pg_temp.id('0a'), 2, 0, 2), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'the second new level of the day');
select is(public.ember_finish(pg_temp.id('0a'), 3, 0, 2), '{"result": "today", "level": 2, "used": 2}'::jsonb, '... and no third');
select is(public.ember_finish(pg_temp.id('0a'), 1, 0, 2), '{"result": "ok", "level": 2, "used": 2}'::jsonb, 'replays are free');
select is(public.ember_finish(pg_temp.id('0a'), 3, 0, null), '{"result": "ok", "level": 3, "used": 3}'::jsonb, 'an unlimited day has no cap');
select throws_ok($$ select public.ember_finish('00000000-0000-0000-0000-00000000000a', 21, 0, null) $$, '22023', null, 'there are 20 missions');
select pg_temp.reset();
update public.ember_saves set level_day = level_day - 1 where player = pg_temp.id('0a');
select pg_temp.act_as_server();
select is(public.ember_finish(pg_temp.id('0a'), 4, 0, 2), '{"result": "ok", "level": 4, "used": 1}'::jsonb, 'a new day starts again');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'ember' and switch_column = 'ember_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements and turns_reset_fn is not null), 'Ember Rescue is registered with its hooks');
select is(public.ember_counts(pg_temp.id('0a')) -> 'ember_visits', '1'::jsonb, 'its counts give the visits');
select public.game_progress_changed(pg_temp.id('0a'), 'ember');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'ember-first')
  and not exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'ember-boost5'), '... and First Flight with it, but not Hero Time (5 needed)');
select is(public.ember_counts(pg_temp.id('0a')) -> 'ember_missions', '4'::jsonb, '... and the missions finished');
select is(public.ember_reset_turns(pg_temp.id('0a')), 'Ember Rescue', 'Reset my turns clears today''s new levels');
select is((select level_today from public.ember_saves where player = pg_temp.id('0a')), 0, '... to 0');
select ok('ember' = any (public.century_turns_games()), 'Bonus Turns Days can be for Ember Rescue');
select ok(pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure) like '%''ember''%', '... and so can Unlimited today');

-- ---- The Golden Rotor Trophy: all 20 missions ----
update public.ember_saves set level = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'ember-trophy'), 0, 'no Golden Rotor Trophy at 19 missions');
update public.ember_saves set level = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'ember-trophy'), 1, '... and the trophy at 20');

-- ---- Class quests: a counted finish counts ----
select is((select count(*)::int from public.achievement_types where game = 'ember'), 10, 'Ember Rescue has its ten achievements');
select is((select count(*)::int from public.quest_kinds where id like 'ember-%'), 2, 'Ember Rescue has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'ember-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select is(public.ember_finish(pg_temp.id('0a'), 7, 0, null) ->> 'result', 'ok', 'a replay is finished');
select is(public.ember_finish(pg_temp.id('0a'), 8, 15000, null) ->> 'result', 'soon', '... and one too soon after it');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'ember_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_ember_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%ember_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%klepto_saves%',
  'the Progress tab''s Other games column has an Ember Rescue block and still has the others');

-- ---- The Game boards tab ----
select pg_temp.reset();
update public.ember_saves set stash = jsonb_build_object('text', jsonb_build_object('ember.save',
  '{"missions":{"1":7,"5":3},"long":12,"saved":340,"stars":5,"times":{"1":31250,"5":51100}}'::text)::text) where player = pg_temp.id('0a');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select jsonb_agg(public.game_bests_board('ember', m, 'school') #> '{rows,0,value}' order by o)
  from unnest(array['long', 'saved', 'stars', 'hoops']) with ordinality u(m, o)), '[12, 340, 5, 51.1]'::jsonb, 'its four boards read the save');
select pg_temp.reset();

select * from finish();
rollback;
