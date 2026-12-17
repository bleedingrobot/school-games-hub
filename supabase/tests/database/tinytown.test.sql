-- Tiny Town (migrations 20261218042235 and 20261218095216 maps, id tinytown): saves, carts, the switches, the hub hooks, the trophy and the quests.
-- Run on a throw-away copy: scripts/scratch-db.sh tinytown, then scripts/scratch-test.sh tinytown supabase/tests/database/tinytown.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;
insert into public.class_quests (class_id, kind, starts_on, ends_on) values
  (current_setting('test.cls')::uuid, 'tinytown-total', public.nz_day(now()), public.nz_day(now()) + 6);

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

select is((select count(*)::int from public.app_settings where not tinytown_enabled or tinytown_maths <> 'on'), 0, 'on, with maths, for every class to start');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.tinytown_saves $$, '42501', null, 'a pupil can''t read saves');
select throws_ok($$ select public.tinytown_load('00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'a pupil can''t call the server''s jobs');
select throws_ok($$ select public.teacher_set_tinytown(false) $$, null, null, 'a pupil can''t change the switch');
select pg_temp.reset();

-- ---- The server's jobs ----
select pg_temp.act_as_server();
select is(public.tinytown_load(pg_temp.ana()), null, 'no save yet');
select is(public.tinytown_start_cart(pg_temp.ana(), '123456', true, '[{"id":0}]'::jsonb), true, 'a cart starts');
select is(public.tinytown_start_cart(pg_temp.ana(), '123456', true, '[]'::jsonb), false, 'a seed is used once');
select is(public.tinytown_open_cart(pg_temp.ana()) ->> 'seed', '123456', 'the open cart is found');
select is(public.tinytown_claim(pg_temp.ana(), '123456', 0, true), true, 'an answer is marked');
select is(public.tinytown_claim(pg_temp.ana(), '123456', 0, false), false, '... once');
select is(public.tinytown_finish_cart(pg_temp.ana(), '123456', 0, '{"bricksEarned":45,"carts":1,"perfect":0,"piecesBest":0}', 1, 5), true, 'the cart finishes and the save is made');
select is(public.tinytown_finish_cart(pg_temp.ana(), '123456', 1, '{"bricksEarned":50}', 1, 5), false, '... once');
select is(public.tinytown_save_town(pg_temp.ana(), 1, '{"bricksEarned":45,"carts":1,"perfect":0,"piecesBest":500}', 'code', 500), true, 'a town saves at the right version');
select is(public.tinytown_save_town(pg_temp.ana(), 1, '{}', 'code', 1), false, '... and not at an old one');
select is(public.tinytown_save_map(pg_temp.ana(), 2, '{"bricksEarned":45,"carts":1,"perfect":0,"piecesBest":500,"maps":5}', 'code2', 30, 3), true, 'map 3 saves its own town');
select is(public.tinytown_save_map(pg_temp.ana(), 2, '{}', 'x', 1, 3), false, '... at the right version only');
select is(public.tinytown_map_town(pg_temp.ana(), 3), 'code2', 'map 3''s town reads back');
select is(public.tinytown_load(pg_temp.ana()) -> 'maps', '{"3": 30}'::jsonb, 'load counts the pieces on each map');
select pg_temp.reset();

-- ---- Hooks, trophy and quest ----
select is((public.tinytown_counts(pg_temp.ana()) ->> 'tinytown_pieces')::int, 500, 'the biggest town counts');
select ok(exists (select 1 from public.trophies t where t.player = pg_temp.ana() and t.trophy = 'tinytown-trophy')
          and exists (select 1 from public.trophies t where t.player = pg_temp.ana() and t.trophy = 'tinytown-five')
          and (select coalesce(sum(n), 0) from public.quest_tallies q where q.player = pg_temp.ana() and q.measure = 'tinytown_carts') = 1,
          'a 500-piece town and five maps win the trophies, and the finished cart counts for the quest');

select * from finish();
rollback;
