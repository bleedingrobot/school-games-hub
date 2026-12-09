-- Site health (migration 20261209162007): site_errors, log_site_errors() and site_errors_list().
-- Nobody reaches the tables directly; the same error from two pupils is one row with a count; each person's sends are
-- capped at 60 a day; only a school admin reads the list.
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.err(msg text, times integer default 1) returns jsonb language sql as $$
  select jsonb_build_object('kind', 'error', 'page', 'marble', 'message', msg, 'source', 'a.js:1:2', 'browser', 'iPad Safari 17', 'times', times)
$$;

-- ---- Nobody reaches the tables directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.site_errors $$, '42501', null, 'pupils cannot read the errors');
select throws_ok($$ select public.site_errors_list(7) $$, '42501', null, 'pupils cannot read the admin list');
select throws_ok($$ select public.site_errors_tidy() $$, '42501', null, 'pupils cannot run the tidy');
select pg_temp.reset();
set local role anon;
select throws_ok($$ select public.log_site_errors('[]') $$, '42501', null, 'signed-out visitors cannot send errors');
select pg_temp.reset();

-- ---- Sending ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is(public.log_site_errors(jsonb_build_array(pg_temp.err('TypeError: boom', 3), '{"kind":"nope"}'::jsonb, pg_temp.err('TypeError: boom'))),
  1, 'a readable error is stored once; unreadable ones are left out');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz');
select public.log_site_errors(jsonb_build_array(pg_temp.err('TypeError: boom', 2)));
select is(public.log_site_errors((select jsonb_agg(pg_temp.err('Error ' || i)) from generate_series(1, 10) i)), 10, 'ten at a time');
select pg_temp.reset();
update public.site_error_senders set sent = 60 where player = '00000000-0000-0000-0000-00000000000c';
select pg_temp.act_as('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz');
select is(public.log_site_errors(jsonb_build_array(pg_temp.err('Error 99'))), 0, 'past 60 a day, the rest are dropped');

-- ---- Reading ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
select throws_ok($$ select public.site_errors_list(7) $$, '42501', null, 'a teacher who is not an admin cannot read the list');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is((select e - 'firstAt' - 'lastAt' - 'names' from jsonb_array_elements(public.site_errors_list(7)) e where e ->> 'message' = 'TypeError: boom'),
  '{"kind":"error","page":"marble","message":"TypeError: boom","source":"a.js:1:2","browsers":["iPad Safari 17"],"times":5,"people":2,"daysSeen":1}'::jsonb,
  'the admin sees one line for the same error from two pupils, with the count');

select * from finish();
rollback;
