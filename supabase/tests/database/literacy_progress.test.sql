-- Literacy progress (migration 20261226143730): the subject picked, the separate records, and that maths is never touched.
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000f';

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.ana() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz') $$;
create function pg_temp.fin() returns void language sql as $$ select pg_temp.act_as('00000000-0000-0000-0000-00000000000f', 'fin@douglaspark.school.nz') $$;
-- One answer, `ago` before now, in a batch of its own.
create function pg_temp.answer(is_right boolean, ago interval default '0') returns integer language sql as $$
  select public.record_literacy_answers(pg_temp.id('0f'), gen_random_uuid(),
    jsonb_build_array(jsonb_build_object('key', 'lit:long-i:ight', 'correct', is_right, 'at', (extract(epoch from now() - ago) * 1000)::bigint)))
$$;
create function pg_temp.box() returns integer language sql as $$
  select box::integer from public.literacy_facts where player = pg_temp.id('0f') and fact_key = 'lit:long-i:ight'
$$;

-- ---- Pupils ----
select pg_temp.ana();
select throws_ok($$ select public.set_my_subject('literacy') $$, '42501', null, 'literacy is not open to pupils yet');
select lives_ok($$ select public.set_my_subject('maths') $$, 'a pupil may be on maths');
select throws_ok($$ select * from public.literacy_facts $$, '42501', null, 'nobody reads the records directly');
select throws_ok($$ select * from public.literacy_subjects $$, '42501', null, 'nobody reads the subjects directly');
select throws_ok($$ select public.record_literacy_answers(auth.uid(), gen_random_uuid(), '[]') $$, '42501', null, 'nobody saves answers directly');
select throws_ok($$ select public.subject_context(auth.uid()) $$, '42501', null, 'nobody reads a context directly');
select is(public.my_literacy(), '[]'::jsonb, 'a pupil has no literacy records');

-- ---- A teacher picks Literacy ----
select pg_temp.fin();
select throws_ok($$ select public.set_my_subject('art') $$, '22023', null, 'only maths or literacy');
select lives_ok($$ select public.set_my_subject('literacy') $$, 'a teacher can pick literacy');
select pg_temp.reset();
select is(public.subject_context(pg_temp.id('0f')) ->> 'subject', 'literacy', 'games then ask literacy');
insert into public.literacy_subjects (player, subject) values (pg_temp.id('0a'), 'literacy') on conflict (player) do update set subject = 'literacy';
select is(public.subject_context(pg_temp.id('0a')), public.space_maths_context(pg_temp.id('0a')), 'a pupil always gets maths, whatever is saved');

-- ---- Saving answers ----
select pg_temp.answer(true, '3 minutes');
select pg_temp.answer(true, '2 minutes');
select is(pg_temp.box(), 1, 'two right in a row is not secure');
select pg_temp.answer(true, '1 minute');
select is(pg_temp.box(), 2, 'three right in a row is secure');
select pg_temp.answer(false);
select is(pg_temp.box(), 0, 'a miss drops it');
select is((select count(*)::integer from public.gem_keep_facts where player = pg_temp.id('0f')), 0, 'the maths records are untouched');
select is(public.record_literacy_answers(pg_temp.id('0f'), pg_temp.id('b1'), '[{"key":"lit:long-i:y-short","correct":true,"at":1766700000000}]'), 1, 'a batch counts');
select is(public.record_literacy_answers(pg_temp.id('0f'), pg_temp.id('b1'), '[{"key":"lit:long-i:y-short","correct":true,"at":1766700000000}]'), 0, 'the same batch again does not');
insert into public.maths_help_pending (player, kind) values (pg_temp.id('0f'), 'literacy');
select is(pg_temp.answer(true), 0, 'an answer after Help me changes nothing');
select is(pg_temp.answer(true), 1, 'the next one counts again');

select pg_temp.fin();
select is(jsonb_array_length(public.my_literacy()), 2, 'a teacher sees their own records');
select lives_ok($$ select public.set_my_subject('maths') $$, 'and can go back to maths');
select * from finish();
rollback;
