-- Thrill Park (migration 20261220164739, id thrill): saves, grants, the switches, the hub hooks, the trophy and the quests.
-- Run on a throw-away copy: scripts/scratch-db.sh thrill, then scripts/scratch-test.sh thrill supabase/tests/database/thrill.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;
insert into public.class_quests (class_id, kind, starts_on, ends_on) values
  (current_setting('test.cls')::uuid, 'thrill-total', public.nz_day(now()), public.nz_day(now()) + 6);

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
create function pg_temp.ana() returns uuid language sql as $$ select '00000000-0000-0000-0000-00000000000a'::uuid $$;

select is((select count(*)::int from public.app_settings where not thrill_enabled or thrill_maths <> 'on'), 0, 'on, with maths, for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.tinytown_saves $$, '42501', null, 'a pupil can''t read saves');
select throws_ok($$ select public.tinytown_load('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil can''t call the server''s jobs');
-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.thrill_saves $$, '42501', null, 'a pupil can''t read saves');
select throws_ok($$ select public.thrill_load('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil can''t call the server''s jobs');
select throws_ok($$ select public.teacher_set_thrill(false) $$, null, null, 'a pupil can''t change the switch');
select pg_temp.reset();

-- ---- The server's jobs ----
select pg_temp.act_as_server();
select is(public.thrill_load(pg_temp.ana()), null, 'no save yet');
select is(public.thrill_start_grant(pg_temp.ana(), '123456', true, '[{"id":0}]'::jsonb), true, 'a grant starts');
select is(public.thrill_start_grant(pg_temp.ana(), '123456', true, '[]'::jsonb), false, 'a seed is used once');
select is(public.thrill_open_grant(pg_temp.ana()) ->> 'seed', '123456', 'the open grant is found');
select is(public.thrill_claim(pg_temp.ana(), '123456', 0, true), true, 'an answer is marked');
select is(public.thrill_claim(pg_temp.ana(), '123456', 0, false), false, '... once');
select is(public.thrill_finish_grant(pg_temp.ana(), '123456', 0, '{"grants":1,"perfect":0,"wins":[]}', 1, 150000), true, 'the grant finishes and the save is made');
select is(public.thrill_finish_grant(pg_temp.ana(), '123456', 1, '{"grants":2}', 1, 150000), false, '... once');
select is(public.thrill_save_park(pg_temp.ana(), 1, '{"grants":1,"ridesBest":6,"wins":["a","b","c"]}', 'H4sI', 'starter-park', 'Starter Park', 6), true, 'a park saves at the right version');
select is(public.thrill_save_park(pg_temp.ana(), 1, '{}', 'H4sI', 'starter-park', 'x', 1), false, '... and not at an old one');
select is(public.thrill_load(pg_temp.ana()) ->> 'scenario', 'starter-park', 'the park reads back with its scenario');
select pg_temp.reset();

-- ---- Hooks, trophy and quest ----
select is((public.thrill_counts(pg_temp.ana()) ->> 'thrill_rides')::int, 6, 'the best park counts');
select ok(exists (select 1 from public.trophies t where t.player = pg_temp.ana() and t.trophy = 'thrill-trophy')
          and (select coalesce(sum(n), 0) from public.quest_tallies q where q.player = pg_temp.ana() and q.measure = 'thrill_grants') = 1,
          'three parks won give the trophy, and the finished grant counts for the quest');

select * from finish();
rollback;
