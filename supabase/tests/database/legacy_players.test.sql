-- Legacy players (migration 20261204052156_legacy_players.sql): Year 6 leavers link a new email to their account.
-- Only the server key asks and swaps; only a school admin of the pupil's school approves; an approved new email makes an
-- account with no profile that can read nothing, and swaps into the old account.
-- Run: scripts/scratch-db.sh legacy, then scripts/scratch-test.sh legacy supabase/tests/database/legacy_players.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(31);

select setval(pg_get_serial_sequence('public.schools', 'id'), greatest(1, (select max(id) from public.schools)));
insert into public.schools (id, name) overriding system value values (902, 'Other Legacy School');
insert into public.school_domains (domain, school_id) values ('otherlegacy.school.nz', 902);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'ana.l@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-0000000000b1', 'bea.l@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-0000000000e1', 'eve.l@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-0000000000f1', 'fin.l@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-0000000000c1', 'boss.l@otherlegacy.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id in (
  '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000c1');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-0000000000f1';
insert into public.pupil_years (student_id, year_level, school_year, set_by) values
  ('00000000-0000-0000-0000-0000000000a1', 6, public.nz_school_year(), 'teacher'),
  ('00000000-0000-0000-0000-0000000000b1', 4, public.nz_school_year(), 'teacher');
insert into public.classes (school_id, name, school_year, warp_code) values (1, 'Legacy Test Room', 2026, 'CDF34');
insert into public.class_members (student_id, class_id)
select '00000000-0000-0000-0000-0000000000a1', id from public.classes where name = 'Legacy Test Room'
on conflict (student_id) do update set class_id = excluded.class_id;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.server() returns void language sql as $$
  select set_config('role', 'service_role', true), set_config('request.jwt.claims', '{"role":"service_role"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.eve() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-0000000000e1', 'eve.l@douglaspark.school.nz') $$;
create function pg_temp.req() returns bigint language sql security definer as $$
  select id from public.legacy_links where student_id = '00000000-0000-0000-0000-0000000000a1' order by id desc limit 1
$$;

-- ---- Who can call what ----
select ok(not has_function_privilege('anon', 'public.legacy_request(text, text)', 'execute'), 'signed-out visitors can''t ask directly');
select ok(not has_function_privilege('authenticated', 'public.legacy_request(text, text)', 'execute'), 'signed-in users can''t ask directly');
select ok(not has_function_privilege('authenticated', 'public.legacy_account_for(uuid)', 'execute'), 'only the server swaps accounts');
select ok(not has_function_privilege('authenticated', 'public.legacy_email_status(text)', 'execute'), 'only the sign-up hook checks emails');

-- ---- Asking (as the server function) ----
select pg_temp.server();
select is(public.legacy_request('Ana.L@douglaspark.school.nz', 'Ana.Home@gmail.com') ->> 'status', 'pending', 'a Year 6 pupil can ask');
select is(public.legacy_request('ana.l@douglaspark.school.nz', 'ana.home@gmail.com') ->> 'status', 'pending', 'asking again shows it is waiting');
select throws_ok($$ select public.legacy_request('bea.l@douglaspark.school.nz', 'bea@gmail.com') $$, '22023', null, 'a Year 4 pupil can''t ask');
select throws_ok($$ select public.legacy_request('ana.l@douglaspark.school.nz', 'x@otherlegacy.school.nz') $$, '22023', null, 'the new email can''t be a school email');
select throws_ok($$ select public.legacy_request('ana.l@douglaspark.school.nz', 'fin.l@douglaspark.school.nz') $$, '22023', null, 'or an email already used');
select throws_ok($$ select public.legacy_request('ana.l@gmail.com', 'x@gmail.com') $$, '22023', null, 'the old email must be a school email');
select pg_temp.reset();
select is((select count(*)::int from public.legacy_links where student_id = '00000000-0000-0000-0000-0000000000a1'), 1, 'one request row');

-- ---- Before approval the new email can't make an account ----
select is(public.hook_before_user_created('{"user":{"email":"ana.home@gmail.com"}}') #>> '{error,message}',
  'Your request to keep your account is still waiting for the school to approve it.', 'the hook says it is waiting');
select is(public.hook_before_user_created('{"user":{"email":"stranger@gmail.com"}}') #>> '{error,http_code}', '403', 'strangers are still refused');
select is(public.hook_before_user_created('{"user":{"email":"new.kid@douglaspark.school.nz"}}'), '{}'::jsonb, 'school emails still pass');

-- ---- Only a school admin of the school decides ----
select pg_temp.act_as('00000000-0000-0000-0000-0000000000f1', 'fin.l@douglaspark.school.nz');
select throws_ok($$ select public.admin_legacy_requests() $$, '42501', null, 'a teacher can''t see the requests');
select throws_ok(format('select public.admin_legacy_decide(%s, true)', pg_temp.req()), '42501', null, 'or approve one');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000c1', 'boss.l@otherlegacy.school.nz');
select is(jsonb_array_length(public.admin_legacy_requests()), 0, 'another school''s admin sees none');
select throws_ok(format('select public.admin_legacy_decide(%s, true)', pg_temp.req()), '22023', null, 'and can''t approve it');
select pg_temp.eve();
select is(public.admin_legacy_requests() -> 0 ->> 'newEmail', 'ana.home@gmail.com', 'the admin sees the request with both emails');
select is(public.admin_legacy_decide(pg_temp.req(), true), 'approved', 'the admin approves');
select pg_temp.reset();
select is((select c.name from public.class_members m join public.classes c on c.id = m.class_id
           where m.student_id = '00000000-0000-0000-0000-0000000000a1'),
  'Legacy class of ' || public.nz_school_year(), 'the pupil is moved into the legacy class');
select is((select c.warp_mode from public.classes c where c.name = 'Legacy class of ' || public.nz_school_year() and c.legacy),
  'off', 'nobody can warp into it');
select is((select decided_by from public.legacy_links where id = pg_temp.req()), '00000000-0000-0000-0000-0000000000e1'::uuid, 'who approved is kept');

-- ---- After approval: the new email makes a no-profile account that swaps into the old one ----
select is(public.hook_before_user_created('{"user":{"email":"ana.home@gmail.com"}}'), '{}'::jsonb, 'the hook lets the approved email in');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000d1', 'ana.home@gmail.com');
select ok(not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-0000000000d1'), 'that account has no profile');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000d1', 'ana.home@gmail.com');
select is((select count(*)::int from public.profiles), 0, 'and can read nothing');
select pg_temp.server();
select is(public.legacy_account_for('00000000-0000-0000-0000-0000000000d1'), 'ana.l@douglaspark.school.nz', 'the server swaps it into the old account');
select is(public.legacy_account_for('00000000-0000-0000-0000-0000000000a1'), null, 'a real account never swaps');

-- ---- End of year never deletes a legacy player; removing the link stops the swap ----
select pg_temp.eve();
select throws_ok($$ select public.admin_delete_leavers(array['00000000-0000-0000-0000-0000000000a1'::uuid], '1') $$, '22023', null,
  'a legacy player can''t be deleted as a leaver');
select is(public.admin_legacy_decide(pg_temp.req(), false), 'removed', 'the admin can remove the link');
select pg_temp.server();
select is(public.legacy_account_for('00000000-0000-0000-0000-0000000000d1'), null, 'then the new email no longer swaps');
select pg_temp.reset();

select * from finish();
rollback;
