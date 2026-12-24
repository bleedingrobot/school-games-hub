-- The weekly snapshot (migration 20261225061830): a new furthest ladder skill adds one row to ladder_moves, the class's teacher
-- reads the week through teacher_ladder_moves, and no one else can.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

create function pg_temp.uid(n integer) returns uuid language sql immutable as $$
  select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid
$$;
-- Students 1 and 2, teachers 11 (class A: pupil 1) and 12 (class B: pupil 2).
insert into auth.users (id, email)
select pg_temp.uid(n), 's' || n || '@douglaspark.school.nz' from generate_series(1, 2) n;
insert into auth.users (id, email) values
  (pg_temp.uid(11), 't11@douglaspark.school.nz'), (pg_temp.uid(12), 't12@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id in (pg_temp.uid(11), pg_temp.uid(12));
update public.schools set default_class = null;
delete from public.class_members;

create temp table emails as select id, email from auth.users;
grant select on emails to public;
create function pg_temp.as(n integer) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', pg_temp.uid(n),
           'email', (select e.email from pg_temp.emails e where e.id = pg_temp.uid(n)), 'role', 'authenticated')::text, true)
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create temp table made (name text primary key, id uuid);
grant all on made to authenticated, anon;
create function pg_temp.klass(n text) returns uuid language sql as $$ select id from pg_temp.made where name = n $$;

select pg_temp.as(11);
insert into pg_temp.made values ('A', public.teacher_create_class('Room 12', 2026, 5));
select pg_temp.as(12);
insert into pg_temp.made values ('B', public.teacher_create_class('Room 14', 2026, null));
select pg_temp.as(11);
select public.teacher_add_to_class(pg_temp.klass('A'), array[pg_temp.uid(1)]);
select pg_temp.as(12);
select public.teacher_add_to_class(pg_temp.klass('B'), array[pg_temp.uid(2)]);
select pg_temp.reset();

-- A first place is not a move, nor is a new rank for the same skill; reaching another skill is.
select public.record_ladder_place(pg_temp.uid(1), 'times-2', 10);
select public.record_ladder_place(pg_temp.uid(1), 'times-2', 12);
select is((select count(*)::integer from public.ladder_moves), 0, 'a first place and a new rank add no move');
select public.record_ladder_place(pg_temp.uid(1), 'times-5', 14);
select is((select skill_from || '>' || skill_to from public.ladder_moves where player = pg_temp.uid(1)), 'times-2>times-5', 'a further skill adds one');
insert into public.ladder_moves (player, skill_from, skill_to, at) values (pg_temp.uid(1), 'times-1', 'times-2', now() - interval '8 days');

select pg_temp.as(11);
select is(public.teacher_ladder_moves(pg_temp.klass('A')) -> pg_temp.uid(1)::text,
  '{"moves": [["times-2", "times-5"]], "warmUp": false}'::jsonb, 'the class''s teacher sees this week''s move only');
select throws_ok($$ select * from public.ladder_moves $$, '42501', null, 'a teacher cannot read the table directly');
select pg_temp.as(12);
select throws_ok(format('select public.teacher_ladder_moves(%L)', pg_temp.klass('A')), '42501', null, 'a teacher of another class is refused');
select pg_temp.as(1);
select throws_ok(format('select public.teacher_ladder_moves(%L)', pg_temp.klass('A')), '42501', null, 'a pupil is refused');
select throws_ok($$ select * from public.ladder_moves $$, '42501', null, 'a pupil cannot read the table');
select pg_temp.reset();

select * from finish();
rollback;
