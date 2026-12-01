-- Ladder timing (migration *_ladder_timing): only a school admin switches a skill; everyone signed in reads the list;
-- null puts a skill back to its default.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated", "email": "ana@douglaspark.school.nz"}';
select throws_ok($$ select public.set_ladder_timing(array['bedmas'], false) $$, '42501', null, 'a pupil cannot switch a skill');
select throws_ok($$ select * from public.ladder_timing $$, '42501', null, 'nobody reads the table directly');

set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000f", "role": "authenticated", "email": "fin@douglaspark.school.nz"}';
select throws_ok($$ select public.set_ladder_timing(array['bedmas'], false) $$, '42501', null, 'a teacher who is not an admin cannot either');

set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000e", "role": "authenticated", "email": "eve@douglaspark.school.nz"}';
select lives_ok($$ select public.set_ladder_timing(array['bedmas', 'facts-10'], false) $$, 'an admin switches two skills');
select lives_ok($$ select public.set_ladder_timing(array['facts-10'], true) $$, '... and can switch one again');
select is(jsonb_array_length(public.admin_ladder_timing()), 2, 'the admin list has both, with who changed them');

set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated", "email": "ana@douglaspark.school.nz"}';
select is(public.ladder_timing_list(), '[{"skill": "bedmas", "untimed": false}, {"skill": "facts-10", "untimed": true}]'::jsonb,
  'a pupil reads the switched skills');

set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000e", "role": "authenticated", "email": "eve@douglaspark.school.nz"}';
select public.set_ladder_timing(array['bedmas', 'facts-10'], null);
select is(public.ladder_timing_list(), '[]'::jsonb, 'null puts skills back to their defaults');

select * from finish();
rollback;
