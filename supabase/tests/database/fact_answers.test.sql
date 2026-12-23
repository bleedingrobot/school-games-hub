-- Mission Control maths M.1: times-table records built from each answer, by the same rules as
-- shared/maths/leitner.ts. The expected records below were worked out with `afterAnswer`.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';

create function pg_temp.answer(batch text, correct boolean, ms integer, at bigint) returns integer language sql as $$
  select public.record_fact_answers('00000000-0000-0000-0000-00000000000a', 'times-tables',
    ('00000000-0000-0000-0000-' || lpad(batch, 12, '0'))::uuid,
    jsonb_build_array(jsonb_build_object('key', 'mul:7x8', 'correct', correct, 'ms', ms, 'at', at)), 5000, 2, 4)
$$;
create function pg_temp.record() returns text language sql as $$
  select attempts || '/' || correct || '/' || avg_ms || '/' || box || '/' || quick_days::text
  from public.gem_keep_facts where player = '00000000-0000-0000-0000-00000000000a' and fact_key = 'mul:7x8'
$$;

select throws_ok($$ select set_config('role', 'authenticated', true); select pg_temp.answer('1', true, 1000, 0) $$,
  '42501', null, 'students cannot add answers directly');
select set_config('role', 'postgres', true);

select is(pg_temp.answer('1', false, 4000, 1792101600000), 1, 'an answer is added');
select is(pg_temp.record(), '1/0/4000/0/{}', 'wrong on a new fact: stays in box 0');
select is(pg_temp.answer('1', true, 1000, 1792101600001), 0, 'the same batch again is not counted twice');
select is(pg_temp.answer('2', true, 3000, 1792101600001), 1, '... but a new batch is');
select is(pg_temp.record(), '2/1/3500/1/{2026-10-16}', 'right and quick: up a box, the day kept');
select pg_temp.answer('3', true, 6000, 1792101600002);
select is(pg_temp.record(), '3/2/4333/2/{2026-10-16}', 'right but slow: up to box 2, no quick day');
select pg_temp.answer('4', true, 2000, 1792101600003);
select is(pg_temp.record(), '4/3/3750/3/{2026-10-16}', 'a quick right after that: box 3');
select pg_temp.answer('5', true, 1500, 1792188000000);
select is(pg_temp.record(), '5/4/3300/4/{2026-10-16,2026-10-17}', 'a second quick day: up a box again');
select pg_temp.answer('6', true, 1200, 1792188000001);
select pg_temp.answer('7', true, 1000, 1792274400000);
select is(pg_temp.record(), '7/6/2671/4/{2026-10-17,2026-10-18}', 'only the last two quick days are kept');
select pg_temp.answer('8', false, 2500, 1792274400001);
select is(pg_temp.record(), '8/6/2650/1/{2026-10-17,2026-10-18}', 'wrong at the top: back to box 1');
select pg_temp.answer('9', true, 1000, 1792274400002);
select pg_temp.answer('10', false, 1000, 1792274400003);
select is((select box from public.gem_keep_facts where fact_key = 'mul:7x8'), 0, 'wrong at box 2: back to box 0');
select pg_temp.answer('11', true, 1000, 1792274400004);
select is((select box from public.gem_keep_facts where fact_key = 'mul:7x8'), 1, '... so one right answer is not secure again');

-- Several answers in one batch, in order.
select is(public.record_fact_answers('00000000-0000-0000-0000-00000000000a', 'times-tables',
  '00000000-0000-0000-0000-0000000000b1', '[{"key":"mul:2x5","correct":false,"ms":3000,"at":1792101600000},
    {"key":"mul:2x5","correct":true,"ms":2000,"at":1792101600001},{"key":"mul:3x3","correct":true,"ms":900,"at":1792101600002}]',
  5000, 2, 4), 3, 'a batch adds every answer in it');
select is((select box from public.gem_keep_facts where player = '00000000-0000-0000-0000-00000000000a' and fact_key = 'mul:2x5'),
  1, 'in order: wrong on a new fact (box 0), then right (box 1)');

select public.record_fact_answers('00000000-0000-0000-0000-00000000000a', 'generated',
  '00000000-0000-0000-0000-0000000000b2', (select jsonb_agg(jsonb_build_object('key', 'divis:by', 'correct', true, 'ms', 2000, 'at', 1792101600000 + n))
  from generate_series(1, 7) n), 8000, 2, 4);
select is((select box from public.gem_keep_facts where fact_key = 'divis:by'), 1, 'a skill of one question type needs 8 right answers');
create function pg_temp.divis(n integer, correct boolean) returns integer language plpgsql as $$
begin
  perform public.record_fact_answers('00000000-0000-0000-0000-00000000000a', 'generated', ('00000000-0000-0000-0000-' || lpad('c' || n, 12, '0'))::uuid,
    jsonb_build_array(jsonb_build_object('key', 'divis:by', 'correct', correct, 'ms', 60000, 'at', 1792101600100 + n)), 8000, 2, 4);
  return (select box from public.gem_keep_facts where fact_key = 'divis:by');
end $$;
select is(pg_temp.divis(1, true), 2, '... and the eighth ticks it, slow or not');
select is(pg_temp.divis(2, true), 2, 'a slow right never goes past box 2');
select pg_temp.divis(3, false);
select pg_temp.divis(4, true);
select is(pg_temp.divis(5, true), 1, 'pick-one: two in a row after a slip is not enough');
select is(pg_temp.divis(6, true), 2, '... three in a row is');

select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-00000000000e',
  'email', 'mr.teacher@douglaspark.school.nz', 'role', 'authenticated')::text, true);
select public.teacher_new_season('NEW SEASON');
select is((select count(*)::integer from public.fact_answer_batches), 0, 'a new season forgets the batches too');

select * from finish();
rollback;
