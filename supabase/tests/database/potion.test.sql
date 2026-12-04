-- Potion Shop (migration 20261129094442, id potion): the shop row, the switch and the hub hooks.
-- Pupils can't read or change any of it directly (the row holds the questions' answers); the server function does everything.
-- Run on a throw-away copy: scripts/scratch-db.sh potion, then scripts/scratch-test.sh potion supabase/tests/database/potion.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;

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
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.row(kinds integer, shops integer, best numeric) returns jsonb language sql as $$
  select jsonb_build_object('shop', jsonb_build_object('coins', 10, 'kinds', kinds, 'shops', shops, 'best', best),
    'batch', jsonb_build_object('seed', 'abc', 'list', jsonb_build_array(jsonb_build_object('answer', 42))),
    'slot', 0, 'day', ((now() at time zone 'Pacific/Auckland')::date)::text, 'rightToday', 7)
$$;

select is((select bool_and(potion_enabled) from public.app_settings), true, 'the game is on everywhere (the code switch keeps it from pupils)');
select is((select count(*)::int from public.achievement_types where game = 'potion'), 15, 'Potion Shop has 15 achievements');

-- ---- Pupils can't reach anything directly ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select throws_ok($$ select * from public.potion_shops $$, '42501', null, 'a pupil cannot read any shop (or the answers in it)');
select throws_ok($$ select public.potion_load(auth.uid()) $$, '42501', null, '... or load one through the server functions');
select throws_ok($$ select public.potion_save(auth.uid(), 0, '{"shop": {"coins": 1e15}}') $$, '42501', null, '... or save any coins they like');
select throws_ok($$ select public.teacher_set_potion(false) $$, null, null, 'a pupil cannot switch the game off');

-- ---- The server saves only while the version matches ----
select pg_temp.act_as_server();
select is(public.potion_load(pg_temp.id('0a')), null, 'a new pupil has no shop yet');
select ok(public.potion_save(pg_temp.id('0a'), 0, pg_temp.row(1, 0, 20)), 'the first save');
select ok(not public.potion_save(pg_temp.id('0a'), 0, pg_temp.row(1, 0, 20)), '... once (a second first save is refused)');
select ok(public.potion_save(pg_temp.id('0a'), 1, pg_temp.row(5, 1, 2500000)), 'a save while the version matches');
select ok(not public.potion_save(pg_temp.id('0a'), 1, pg_temp.row(8, 9, 1)), '... but not from a stale tab');
select is(public.potion_load(pg_temp.id('0a')) -> 'version', '2'::jsonb, 'the version moved on');
select is((select count(*)::int from public.trophies where player = pg_temp.id('0a') and trophy = 'potion-shops'), 1, 'a first new shop wins the Potion Shop Trophy');
select is((select count(*)::int from public.trophy_types where game = 'potion'), 1, 'Potion Shop has 1 trophy');
select throws_ok($$ select public.potion_save(pg_temp.id('0a'), 2, '{"nope": 1}') $$, '22023', null, 'a row with no shop is refused');
select pg_temp.reset();
select is(public.potion_counts(pg_temp.id('0a')), '{"potion_kinds": 5, "potion_shops": 1, "potion_best": 2500000, "potion_decor": 0, "potion_fronts": 0, "potion_book": 0}'::jsonb, 'the achievements count kinds, new shops, the best shop, decorations, shop fronts and the Bubble Book');

-- ---- The coins-a-second board ----
select pg_temp.act_as_server();
select ok(public.potion_save(pg_temp.id('0a'), 2, jsonb_set(pg_temp.row(5, 1, 2500000), '{shop}',
  '{"coins": 10, "owned": [25, 1, 0, 0, 0, 0, 0, 0], "stones": 1, "allTime": 900}')), 'a shop with 25 cauldrons, a herb garden and a moonstone');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz');
select is((public.potion_board('school') -> 0) - 'avatar' - 'name', '{"place": 1, "speed": 19.8, "made": 900, "is_me": true}'::jsonb,
  'the board ranks coins a second at full speed (25 doubles the cauldrons, the moonstone adds 10%)');
select is((public.potion_stones_board('school') -> 0) - 'avatar' - 'name', '{"place": 1, "stones": 1, "shops": 0, "is_me": true}'::jsonb,
  'the moonstones board ranks moonstones');
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is(jsonb_array_length(public.potion_board('school')), 1, '... pupils only');
select pg_temp.reset();
-- ---- The teacher ----
select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
select is(public.teacher_potion_class(current_setting('test.cls')::uuid) - 'players' - 'kinds' - 'newShops',
  '{"rightToday": 7}'::jsonb, 'the teacher sees right answers today');
select lives_ok($$ select public.teacher_set_potion(false, current_setting('test.cls')::uuid) $$, 'a teacher can switch it off');

select * from finish();
rollback;
