-- Claw Machine (migration 20261221222109_claw.sql, id claw): the wallet, catches, coin crates, the switch and the hub hooks.
-- Pupils can't read or change any of it directly; the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh claw, then scripts/scratch-test.sh claw supabase/tests/database/claw.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(36);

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

select is((select count(*)::int from public.app_settings where not claw_enabled), 0, 'the game is on for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.claw_saves $$, '42501', null, 'a pupil cannot read anyone''s wallet');
select throws_ok($$ select * from public.claw_visits $$, '42501', null, '... or the crates (with their answers)');
select throws_ok($$ select public.claw_spend(auth.uid()) $$, '42501', null, '... or spend a coin themselves');
select throws_ok($$ select public.claw_catch(auth.uid(), 'kakapo', 12) $$, '42501', null, '... or count their own catch');
select throws_ok($$ select public.claw_claim(auth.uid(), '123456', 0, true, 'coins') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.teacher_set_claw(true) $$, null, null, 'a pupil cannot switch the game on');

-- ---- The teacher's switch ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select lives_ok($$ select public.teacher_set_claw(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');
select pg_temp.reset();
select is((select claw_enabled from public.app_settings where id = public.settings_id_of(pg_temp.id('0e'))), false, '... and it stays off');
update public.app_settings set claw_enabled = true;

-- ---- The wallet and catches ----
select pg_temp.act_as_server();
select is((public.claw_load(pg_temp.id('0a')) ->> 'coins')::int, 10, 'a new pupil starts with 10 play coins');
select is(public.claw_catch(pg_temp.id('0a'), 'kiwi', 1), null, 'no catch without a coin spent');
select is(public.claw_spend(pg_temp.id('0a')), 9, 'a go costs one coin');
select is((public.claw_catch(pg_temp.id('0a'), 'kea', 3) -> 'album' ->> 'kea')::int, 1, 'a catch goes in the album');
select is(public.claw_catch(pg_temp.id('0a'), 'kea', 3), null, '... once for each coin');
select throws_ok($$ select public.claw_catch('00000000-0000-0000-0000-00000000000a', 'kiwi', 99) $$, '22023', null, 'stars stay within a legendary''s 12');
select pg_temp.reset();
update public.claw_saves set coins = 0 where player = pg_temp.id('0a');
select pg_temp.act_as_server();
select is(public.claw_spend(pg_temp.id('0a')), -1, 'an empty wallet can''t pay for a go');
select pg_temp.reset();
update public.claw_saves set coin_day = coin_day - 1 where player = pg_temp.id('0a');
select pg_temp.act_as_server();
select is((public.claw_load(pg_temp.id('0a')) ->> 'coins')::int, 10, 'a new day fills the wallet back up to 10');

-- ---- A crate: each answer marked once and does its thing ----
select ok(public.claw_start(pg_temp.id('0a'), '123456', '[{"answer": 4}, {"answer": 6}, {"answer": 8}]'), 'a crate starts');
select ok(not public.claw_start(pg_temp.id('0a'), '123456', '[{"answer": 4}]'), 'a seed is used once per pupil');
select is(public.claw_claim(pg_temp.id('0a'), '123456', 0, true, 'coins'), '{"finished": false, "right": 1, "coins": 13, "stars": 3}'::jsonb, 'a right coin top-up gives 3 coins');
select is(public.claw_claim(pg_temp.id('0a'), '123456', 0, false, 'coins'), null, '... once');
select throws_ok($$ select public.claw_claim('00000000-0000-0000-0000-00000000000a', '123456', 1, true, 'shop') $$, '22023', null, 'only the three moments count');
select is(public.claw_claim(pg_temp.id('0a'), '123456', 1, true, 'double'), '{"finished": false, "right": 2, "coins": 13, "stars": 6}'::jsonb, 'a right double-stars answer doubles the last catch');
select is(public.claw_claim(pg_temp.id('0a'), '123456', 2, false, 'coins'), '{"finished": true, "right": 2, "coins": 14, "stars": 6}'::jsonb, 'a wrong top-up still gives a coin, and the last answer finishes the crate');
select is(public.claw_open_visit(pg_temp.id('0a')), null, '... and closes it');
select pg_temp.reset();

-- ---- In the hub ----
select ok(exists (select 1 from public.hub_games where id = 'claw' and switch_column = 'claw_enabled' and counts_fn is not null
  and season_fn is null and keep_achievements), 'the Claw Machine is registered with its hooks');
select public.game_progress_changed(pg_temp.id('0a'), 'claw');
select ok(exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'claw-first')
  and exists (select 1 from public.achievements where player = pg_temp.id('0a') and achievement = 'claw-rare'), 'First Prize and Rare Find come with the kea');

-- ---- The Golden Claw: 20 different days ----
update public.claw_saves set days = 19 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'claw-golden-claw'), 0, 'no Golden Claw at 19 days');
update public.claw_saves set days = 20 where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'claw-golden-claw'), 1, '... and the Golden Claw on the 20th day');

-- ---- Machines, legendaries and the Legend Hunter trophy (20261222070529_claw_machines.sql) ----
select pg_temp.reset();
update public.claw_saves set album = album || '{"kakapo": 1, "whale": 1, "dragon": 1, "fish": 1, "crab": 1, "seal": 1, "tui": 1}'::jsonb
  where player = pg_temp.id('0a');
select is((public.claw_counts(pg_temp.id('0a')) ->> 'claw_machines')::int, 2, 'five different everyday toys open the second machine');
update public.claw_saves set album = album || '{"unicorn": 1}'::jsonb where player = pg_temp.id('0a');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'claw-legend-hunter'), 1, 'all four legendaries win Legend Hunter');

-- ---- Class quests: a finished crate counts, a replaced one doesn't ----
select is((select count(*)::int from public.quest_kinds where id like 'claw-%'), 2, 'the Claw Machine has its two class quests');
insert into public.class_quests (class_id, kind, starts_on, ends_on)
  values (current_setting('test.cls')::uuid, 'claw-total', public.nz_day(now()), public.nz_day(now()) + 6);
select pg_temp.act_as_server();
select ok((public.claw_start(pg_temp.id('0a'), '900001', '[{"answer": 1}]') and (public.claw_claim(pg_temp.id('0a'), '900001', 0, false, 'grip') ->> 'finished')::boolean)
  and public.claw_start(pg_temp.id('0a'), '900002', '[{"answer": 1}, {"answer": 2}]'), 'one crate finishes, one is left when another starts');
select pg_temp.reset();
select is((select coalesce(sum(n), 0)::int from public.quest_tallies where player = pg_temp.id('0a') and measure = 'claw_finishes'), 1, 'only the finished crate counts for the class quest');

-- ---- The teacher's read and the shared function ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz');
select throws_ok($$ select public.teacher_claw_student('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil cannot read another pupil''s tallies');
select pg_temp.reset();
select ok(pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%claw_saves%'
  and pg_get_functiondef('public.teacher_progress_other_games(uuid)'::regprocedure) like '%menagerie_saves%',
  'the Progress tab''s Other games column has a Claw Machine block and still has the others');

select * from finish();
rollback;
