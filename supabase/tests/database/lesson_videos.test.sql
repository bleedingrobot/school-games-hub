-- Lesson videos: who can set, see and take back a video, and that a pupil only sees and marks their own.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

create function pg_temp.uid(n integer) returns uuid language sql immutable as $$
  select ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid
$$;
insert into auth.users (id, email) values (pg_temp.uid(1), 's1@douglaspark.school.nz'), (pg_temp.uid(2), 's2@douglaspark.school.nz'),
  (pg_temp.uid(3), 's3@douglaspark.school.nz'), (pg_temp.uid(11), 't11@douglaspark.school.nz'), (pg_temp.uid(12), 't12@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id in (pg_temp.uid(11), pg_temp.uid(12));
create function pg_temp.as(n integer) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config('request.jwt.claims',
    json_build_object('sub', pg_temp.uid(n), 'email', case when n > 10 then 't' else 's' end || n || '@douglaspark.school.nz', 'role', 'authenticated')::text, true)
$$;
create temp table made (name text primary key, id uuid);
grant all on made to authenticated;
create function pg_temp.klass(n text) returns uuid language sql as $$ select id from pg_temp.made where name = n $$;

select pg_temp.as(11);
insert into made values ('A', public.teacher_create_class('Room 12', 2026, 5));
insert into made values ('Kea', public.teacher_create_group(pg_temp.klass('A'), 'Kea'));
reset role;
delete from public.class_members where student_id in (pg_temp.uid(1), pg_temp.uid(2));
insert into public.class_members (class_id, student_id) values (pg_temp.klass('A'), pg_temp.uid(1)), (pg_temp.klass('A'), pg_temp.uid(2));

select pg_temp.as(11);
select public.teacher_set_group_member(pg_temp.klass('Kea'), pg_temp.uid(2), true);
select is(public.teacher_set_lesson_video(pg_temp.klass('A'), 'class', null, 'remainders'), 2, 'a teacher sets a video for the class');
select is(public.teacher_set_lesson_video(pg_temp.klass('A'), 'group', array[pg_temp.klass('Kea')], 'bedmas'), 1, '... for a group');
select throws_ok(format($$ select public.teacher_set_lesson_video(%L, 'student', array[%L]::uuid[], 'bedmas') $$, pg_temp.klass('A'), pg_temp.uid(3)),
  '22023', null, 'a pupil who isn''t in the class can''t be set one');
select throws_ok(format($$ select public.teacher_set_lesson_video(%L, 'class', null, 'Bad skill!') $$, pg_temp.klass('A')), '22023', null, 'an odd skill is refused');

select pg_temp.as(12);
select throws_ok(format($$ select public.teacher_set_lesson_video(%L, 'class', null, 'bedmas') $$, pg_temp.klass('A')), '42501', null, 'another teacher can''t set one');
select throws_ok(format($$ select public.teacher_lesson_videos(%L) $$, pg_temp.klass('A')), '42501', null, '... or see them');
select throws_ok(format($$ select public.teacher_take_back_lesson_video(%L, 'bedmas') $$, pg_temp.klass('A')), '42501', null, '... or take one back');

select pg_temp.as(1);
select is(public.my_lesson_videos(), '["remainders"]'::jsonb, 'a pupil sees their own');
select throws_ok($$ select * from public.lesson_videos $$, '42501', null, 'a pupil can''t read the table');
select throws_ok(format($$ select public.teacher_lesson_videos(%L) $$, pg_temp.klass('A')), '42501', null, '... or the teacher''s list');
select public.lesson_video_seen('remainders');
select is(public.my_lesson_videos(), '["remainders"]'::jsonb, 'opening it leaves it there');
select public.lesson_video_seen('remainders', true);
select public.lesson_video_seen('bedmas', true);
select is(public.my_lesson_videos(), '[]'::jsonb, 'finishing it takes it away');

select pg_temp.as(11);
select results_eq(format($$ select r ->> 'student', r ->> 'skill', r ->> 'watchedAt' is not null
    from jsonb_array_elements(public.teacher_lesson_videos(%L)) r order by 1, 2 $$, pg_temp.klass('A')),
  format($$ values (%L, 'remainders', true), (%L, 'bedmas', false), (%L, 'remainders', false) $$, pg_temp.uid(1), pg_temp.uid(2), pg_temp.uid(2)),
  'the teacher sees who has watched, and one pupil can''t mark another''s');
select is(public.teacher_set_lesson_video(pg_temp.klass('A'), 'student', array[pg_temp.uid(1)], 'remainders'), 1, 'setting it again');
select pg_temp.as(1);
select is(public.my_lesson_videos(), '["remainders"]'::jsonb, '... shows it again');
select pg_temp.as(11);
select is(public.teacher_take_back_lesson_video(pg_temp.klass('A'), 'remainders'), 2, 'taking it back clears it for the class');

select * from finish();
rollback;
