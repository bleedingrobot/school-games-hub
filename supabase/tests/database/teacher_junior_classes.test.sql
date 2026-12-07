-- teacher_junior_classes (migration 20261130081530): one answer with every junior game's class numbers (docs/plans/
-- teacher-shared/PLAN.md, stage T1). It was checked against each game's old teacher_<game>_class until those were dropped
-- (stage T4, 7 Dec 2026); the numbers below are what they gave.
-- Run on a throw-away copy: scripts/scratch-db.sh junior, then scripts/scratch-test.sh junior supabase/tests/database/teacher_junior_classes.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;
insert into public.class_members (class_id, student_id) values
  (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000a'),
  (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000b') on conflict do nothing;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;

-- Ana and Ben have played every junior game, different amounts.
insert into public.weka_progress (player, days_done) values (pg_temp.id('0a'), 31), (pg_temp.id('0b'), 0);
insert into public.tui_progress (player, days_done) values (pg_temp.id('0a'), 38), (pg_temp.id('0b'), 13);
insert into public.pipi_progress (player, days_done) values (pg_temp.id('0a'), 45), (pg_temp.id('0b'), 26);
insert into public.korora_progress (player, days_done) values (pg_temp.id('0a'), 52), (pg_temp.id('0b'), 39);
insert into public.hop_progress (player, days_done) values (pg_temp.id('0a'), 59), (pg_temp.id('0b'), 52);
insert into public.lizard_progress (player, days_done) values (pg_temp.id('0a'), 66), (pg_temp.id('0b'), 65);
insert into public.parrot_progress (player, days_done) values (pg_temp.id('0a'), 73), (pg_temp.id('0b'), 78);
insert into public.pigeon_progress (player, days_done) values (pg_temp.id('0a'), 80), (pg_temp.id('0b'), 91);
insert into public.swamphen_progress (player, days_done) values (pg_temp.id('0a'), 87), (pg_temp.id('0b'), 104);
insert into public.robin_progress (player, days_done) values (pg_temp.id('0a'), 94), (pg_temp.id('0b'), 117);
insert into public.beanstalk_progress (player, days_done) values (pg_temp.id('0a'), 101), (pg_temp.id('0b'), 130);

select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'weka', '{"players": 2, "baskets": 1}'::jsonb, 'weka: two players, 1 baskets (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'tui', '{"players": 2, "nests": 1}'::jsonb, 'tui: two players, 1 nests (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'pipi', '{"players": 2, "pearls": 1}'::jsonb, 'pipi: two players, 1 pearls (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'korora', '{"players": 2, "fish": 2}'::jsonb, 'korora: two players, 2 fish (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'hop', '{"players": 2, "jars": 2}'::jsonb, 'hop: two players, 2 jars (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'lizard', '{"players": 2, "prizes": 4}'::jsonb, 'lizard: two players, 4 prizes (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'parrot', '{"players": 2, "bells": 4}'::jsonb, 'parrot: two players, 4 bells (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'pigeon', '{"players": 2, "prizes": 5}'::jsonb, 'pigeon: two players, 5 prizes (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'swamphen', '{"players": 2, "prizes": 5}'::jsonb, 'swamphen: two players, 5 prizes (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'robin', '{"players": 2, "feasts": 6}'::jsonb, 'robin: two players, 6 feasts (whole 30-day runs added up)');
select is(public.teacher_junior_classes(current_setting('test.cls')::uuid) -> 'beanstalk', '{"players": 2, "eggs": 7}'::jsonb, 'beanstalk: two players, 7 eggs (whole 30-day runs added up)');
select throws_ok($$ select public.teacher_junior_classes(null) $$, '42501', null, 'no class, no answer');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select public.teacher_junior_classes(current_setting('test.cls')::uuid) $$, null, null, 'a pupil cannot ask');

select * from finish();
rollback;
