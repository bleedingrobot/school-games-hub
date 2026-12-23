-- Help me tracking for teachers (20261205065205_help_me_tracking.sql): Help me and Show me taps are counted, a helped answer
-- notes whether Show me came first, the answer after a helped one is marked right or wrong, and the teacher's report adds it up.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';
select set_config('test.ana_class', (select class_id::text from public.class_members
  where student_id = '00000000-0000-0000-0000-00000000000a'), true);

create function pg_temp.answer(batch text, key text, correct boolean) returns integer language sql as $$
  select public.record_fact_answers('00000000-0000-0000-0000-00000000000a', 'times-tables',
    ('00000000-0000-0000-0000-' || lpad(batch, 12, '0'))::uuid,
    jsonb_build_array(jsonb_build_object('key', key, 'correct', correct, 'ms', 900,
      'at', (extract(epoch from now()) * 1000)::bigint + 1000)),
    10000, 2, 4, 0)
$$;

-- Ana opens Help me, taps Show me, answers right, then gets the next question wrong.
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select public.maths_help_opened('tables');
select lives_ok($$ select public.maths_help_show('tables') $$, 'a pupil can say they tapped Show me');
select throws_ok($$ select * from public.maths_help_clicks $$, '42501', null, 'a pupil cannot read the taps');
reset role;
select pg_temp.answer('1', 'mul:7x8', true);
select is((select showed from public.maths_help_uses where fact_key = 'mul:7x8'), true, 'the helped answer came after Show me');
select pg_temp.answer('2', 'mul:6x8', false);
select is((select next_correct from public.maths_help_uses where fact_key = 'mul:7x8'), false, '... and the next answer was wrong');

-- Help me again without Show me; the next answer is right.
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select public.maths_help_opened('tables');
select lives_ok($$ select public.maths_help_watch('tables') $$, 'a pupil can say they tapped Watch it');
reset role;
select pg_temp.answer('3', 'mul:7x8', false);
select pg_temp.answer('4', 'mul:9x8', true);
select is((select array_agg(showed::text || '/' || coalesce(next_correct::text, '-') order by id) from public.maths_help_uses),
  array['true/false', 'false/true'], 'Show me and the next answer are kept per helped answer');
select is((select array_agg(watched order by id) from public.maths_help_uses), array[false, true], 'Watch it is kept per helped answer');

-- The teacher's report.
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select throws_ok(format($$ select public.teacher_help_report(%L) $$, current_setting('test.ana_class')), '42501', null,
  'a pupil cannot see the report');
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000f", "email": "fin@douglaspark.school.nz", "role": "authenticated"}';
select is(public.teacher_help_report(current_setting('test.ana_class')::uuid) -> 'pupils' -> 0 -> 'week',
  '{"opened": 2, "shown": 1, "helped": 2, "right": 1, "next": 2, "nextRight": 1}'::jsonb, 'the teacher sees the week''s taps');
select is(public.teacher_help_report(current_setting('test.ana_class')::uuid) -> 'keys' -> 0,
  '{"key": "mul:7x8", "helped": 2, "shown": 1, "right": 1, "pupils": ["00000000-0000-0000-0000-00000000000a"]}'::jsonb, '... and which question needed help');
-- The week behind Today's "Who needs maths help": the helped answers apart, the rest by question record.
select is(public.teacher_maths_week(current_setting('test.ana_class')::uuid) -> '00000000-0000-0000-0000-00000000000a',
  '{"shown": 0, "skipped": 0, "helped": 2, "answers": [["mul:6x8", 1, 0, 900], ["mul:9x8", 1, 1, 900]]}'::jsonb, 'the week by question record, helped answers apart');
select throws_ok($$ select * from public.maths_days $$, '42501', null, 'nobody reads the days table directly');
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select throws_ok(format($$ select public.teacher_maths_week(%L) $$, current_setting('test.ana_class')), '42501', null, 'a pupil cannot see the week');
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000f", "email": "fin@douglaspark.school.nz", "role": "authenticated"}';
-- A teacher's own taps are not counted.
select public.maths_help_show('tables');
reset role;
select is((select count(*)::integer from public.maths_help_clicks where player = '00000000-0000-0000-0000-00000000000f'), 0,
  'a teacher''s taps are left out');

select * from finish();
rollback;
