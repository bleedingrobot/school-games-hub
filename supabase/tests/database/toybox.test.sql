-- Toybox Crew (migration 20261222203628_toybox.sql, id toybox): saves, maths sets, finishes, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh toybox, then scripts/scratch-test.sh toybox supabase/tests/database/toybox.test.sql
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

select is((select count(*)::int from public.app_settings where not toybox_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.toybox_saves $$, '42501', null, 'a pupil cannot read anyone''s stash');
select throws_ok($$ select * from public.toybox_visits $$, '42501', null, '... or the visits (with their answers)');
select throws_ok($$ select public.toybox_open_visit(auth.uid()) $$, '42501', null, '... or read a visit through the server functions');
select throws_ok($$ select public.toybox_claim(auth.uid(), '123456', 0, true, 'star') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.toybox_save(auth.uid(), 0, '{"text": "x"}') $$, '42501', null, '... or save their stash');
select throws_ok($$ select public.toybox_finish(auth.uid(), 0) $$, '42501', null, '... or count a finish');
select throws_ok($$ select public.teacher_set_toybox(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_toybox(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select toybox_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set toybox_enabled = true;

-- ---- A visit: started once, each answer marked once, closed after its last answer ----
select pg_temp.act_as_server();
select is(public.toybox_load(pg_temp.id('0a')), null, 'a new pupil has no stash yet');
select ok(public.toybox_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}]'), 'a visit starts');
select ok(not public.toybox_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.toybox_open_visit(pg_temp.id('0b')), null, 'another pupil has no open visit');
select is(public.toybox_open_visit(pg_temp.id('0a')) -> 'questions', '[{"answer": 4}, {"answer": 6}]'::jsonb, 'the questions are kept as the server made them');
select is(public.toybox_claim(pg_temp.id('0a'), '123456', 0, true, 'boost'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.toybox_claim(pg_temp.id('0a'), '123456', 0, false, 'boost'), null, '... once');
select throws_ok($$ select public.toybox_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'sprint') $$, '22023', null, 'only the five moments count');
select is(public.toybox_claim(pg_temp.id('0a'), '123456', 1, false, 'star'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the visit');
select is(public.toybox_open_visit(pg_temp.id('0a')), null, '... and closes it');
select is(public.toybox_load(pg_temp.id('0a')) -> 'tallies', '{"boost": 1, "rescue": 0, "star": 0, "look": 0, "double": 0, "visits": 1, "days": 1, "finishes": 0, "finishDays": 0}'::jsonb, 'right answers and the visit are tallied');
select ok(public.toybox_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), 'the stash saves from its version');
select ok(not public.toybox_save(pg_temp.id('0a'), 1, '{"text": "{}"}'), '... but not from an old one');
select ok(public.toybox_save(pg_temp.id('0b'), 0, '{"text": "{}"}'), 'a first stash save lands');
select ok(public.toybox_finish(pg_temp.id('0a'), 30000), 'a finish counts');
select ok(not public.toybox_finish(pg_temp.id('0a'), 30000), '... but not another one straight after');
select ok(public.toybox_finish(pg_temp.id('0a'), 0), '... unless the gap has passed');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'toybox' and switch_column = 'toybox_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'Toybox Crew is registered with its hooks');
select is((select count(*)::int from public.achievement_types where game = 'toybox'), 9, 'it has its 9 achievements');
select is(public.toybox_counts(pg_temp.id('0a')) -> 'toybox_visits', '1'::jsonb, 'its counts give the visits');
select is(public.toybox_counts(pg_temp.id('0a')) -> 'toybox_finishes', '2'::jsonb, '... and the finishes');
select public.game_progress_changed(pg_temp.id('0a'), 'toybox');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'toybox-first'), '... and First Day with it');

-- ---- The Golden Hard Hat Trophy: finishes on 20 different days ----
update public.toybox_saves set finish_days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'toybox-trophy'), 0, 'no Golden Hard Hat Trophy at 19 days');
update public.toybox_saves set finish_days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'toybox-trophy'), 1, '... and the trophy on the 20th day');

-- ---- Class quests: a counted finish counts, one too soon doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'toybox-%'), 2, 'Toybox Crew has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'toybox-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok(public.toybox_finish(pg_temp.id('0a'), 0), 'Ana finishes a go again');
select ok(not public.toybox_finish(pg_temp.id('0a'), 30000), '... and one too soon');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'toybox_finishes'), 1, 'only the counted finish counts for the class quest');

-- ---- The board: each best is found in a save as the game writes it (0 means none yet) ----
update public.toybox_saves set stash = jsonb_build_object('text', jsonb_build_object('toybox.board', '{"high":34,"castle":52,"laid":210}')::text)
where player = pg_temp.id('0a');
update public.toybox_saves set stash = jsonb_build_object('text', jsonb_build_object('toybox.board', '{"high":0,"castle":null,"laid":0}')::text)
where player = pg_temp.id('0b');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((select array_agg(public.game_bests_board('toybox', m, 'school') #>> '{rows,0,value}' order by m) from unnest(array['castle', 'high', 'laid']) m),
  array['52', '34', '210'], 'the board shows the fastest Castle, tallest tower and blocks placed');
select is((select sum(jsonb_array_length(public.game_bests_board('toybox', m, 'school') -> 'rows'))::int from unnest(array['castle', 'high', 'laid']) m),
  3, '... and a pupil with only zeros is on none of them');
select pg_temp.reset();

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_toybox_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s stash');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%toybox_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%crayon_saves%',
  'the Progress tab''s Other games column has a Toybox Crew block and still has the others');

select ok('toybox' = any (public.century_turns_games())
  and pg_get_functiondef('public.teacher_set_unlimited_today(text, boolean, uuid)'::regprocedure) like '%''toybox''%', 'Bonus Turns Days and Unlimited today know the game');

select * from finish();
rollback;
