-- Two-player and co-op games on two devices (migration 20261222204135_duo.sql): challenges through board_invites with the
-- game's own switch, matches, questions marked once, rounds counted once, tallies, and nothing reachable by pupils.
-- Uses a made-up game, `tug`, with its own switch column. Run: scripts/plain-db.sh test supabase/tests/database/duo.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(41);

-- Ana and Ben in Room 1, Cat in Room 2, Hid in Room 2 but hidden, Dan at another school, Eve a teacher of both rooms.
select setval(pg_get_serial_sequence('public.schools', 'id'), 1);
insert into public.schools (name) values ('Other School');
insert into public.school_domains (domain, school_id) values ('otherschool.school.nz', 2);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000c', 'cat@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000d', 'dan@otherschool.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'hid@douglaspark.school.nz');
update public.profiles set role = 'teacher' where id = '00000000-0000-0000-0000-00000000000e';
update public.profiles set hidden = true where id = '00000000-0000-0000-0000-00000000000f';
update public.schools set default_class = null where id = 1;
delete from public.class_members where student_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b',
  '00000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000f');
insert into public.classes (id, school_id, name, school_year, warp_code) values
  ('11111111-1111-4111-8111-111111111111', 1, 'Room 1', 2026, 'CDFGH'), ('22222222-2222-4222-8222-222222222222', 1, 'Room 2', 2026, 'CDFGJ');
insert into public.class_members (student_id, class_id, how) values
  ('00000000-0000-0000-0000-00000000000a', '11111111-1111-4111-8111-111111111111', 'teacher'),
  ('00000000-0000-0000-0000-00000000000b', '11111111-1111-4111-8111-111111111111', 'teacher'),
  ('00000000-0000-0000-0000-00000000000c', '22222222-2222-4222-8222-222222222222', 'teacher'),
  ('00000000-0000-0000-0000-00000000000f', '22222222-2222-4222-8222-222222222222', 'teacher');
insert into public.class_teachers (class_id, teacher_id) values
  ('11111111-1111-4111-8111-111111111111', '00000000-0000-0000-0000-00000000000e'), ('22222222-2222-4222-8222-222222222222', '00000000-0000-0000-0000-00000000000e');
insert into public.app_settings (school_id, class_id) select school_id, id from public.classes
  where id in ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222')
  and not exists (select 1 from public.app_settings s where s.class_id = classes.id);
update public.app_settings set multiplayer_enabled = true, non_maths_games = true;

create function pg_temp.act_as(id text, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-00000000000' || who)::uuid $$;
create function pg_temp.kid(who text) returns void language sql as $$
  select pg_temp.act_as(pg_temp.id(who)::text, (case who when 'a' then 'ana' when 'b' then 'ben' when 'c' then 'cat' when 'f' then 'hid' else 'dan' end)
    || (case who when 'd' then '@otherschool.school.nz' else '@douglaspark.school.nz' end))
$$;
create function pg_temp.room(n integer, on_ boolean) returns void language sql as $$
  select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
  select public.teacher_set_play_other_classes(on_, (repeat(n::text, 8) || '-' || repeat(n::text, 4) || '-4' || repeat(n::text, 3) || '-8' || repeat(n::text, 3) || '-' || repeat(n::text, 12))::uuid);
  select pg_temp.reset();
$$;
create function pg_temp.set_room(n integer, col text, on_ boolean) returns void language plpgsql as $$
begin
  execute format('update public.app_settings set %I = $1 where class_id = %L', col,
    case n when 1 then '11111111-1111-4111-8111-111111111111' else '22222222-2222-4222-8222-222222222222' end) using on_;
end $$;
-- An invite from one kid to another; the reply.
create function pg_temp.send(who text, game text, other text, setup jsonb default null) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.kid(who);
  r := public.board_invite_send(game, pg_temp.id(other), setup);
  perform pg_temp.reset();
  return r;
end $$;

alter table public.app_settings add column tug_enabled boolean not null default true;
insert into public.duo_games values ('tug', 'tug_enabled');
create function pg_temp.here(who text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.kid(who);
  perform public.hub_here();
  r := public.duo_here('tug');
  perform pg_temp.reset();
  return r;
end $$;

-- ---- Pupils can't reach anything directly ----
select pg_temp.kid('a');
select throws_ok($$ select * from public.duo_players $$, '42501', null, 'a pupil cannot read the saves');
select throws_ok($$ select * from public.duo_sets $$, '42501', null, '... or the questions with their answers');
select throws_ok($$ select * from public.duo_matches $$, '42501', null, '... or the matches');
select throws_ok($$ select public.duo_mark(auth.uid(), 'tug', '123456', 0, true, 'snack') $$, '42501', null, '... or mark their own answer');
select throws_ok($$ select public.duo_finish(auth.uid(), 'tug', 0) $$, '42501', null, '... or count a round');
select throws_ok($$ select public.duo_finish_friend(auth.uid(), 'tug', 1, 1, true, '{}', '{}', '{}') $$, '42501', null, '... or a win');
select throws_ok($$ select public.duo_accept(auth.uid(), 'tug', 1) $$, '42501', null, '... or make a match');
select pg_temp.reset();

-- ---- Who is here ----
select is(pg_temp.here('a') -> 'online', '[]'::jsonb, 'nobody else here yet');
select pg_temp.here('b');
select pg_temp.here('c');
select pg_temp.here('d');
select pg_temp.here('f');
select pg_temp.room(1, false);
select is((select jsonb_agg(o ->> 'state' order by o ->> 'id') from jsonb_array_elements(pg_temp.here('a') -> 'online') o), '["ok"]'::jsonb, 'only my own class when we are not playing other classes');
select pg_temp.room(1, true);
select pg_temp.room(2, true);
select is(jsonb_array_length(pg_temp.here('a') -> 'online'), 2, 'other classes of my school too, never a hidden pupil or another school');
select pg_temp.set_room(2, 'tug_enabled', false);
select is((select o ->> 'state' from jsonb_array_elements(pg_temp.here('a') -> 'online') o where o ->> 'id' = pg_temp.id('c')::text), 'off', 'a class with the game off says so');
select is(pg_temp.here('c') ->> 'friends', 'false', '... and its own pupils cannot challenge');

-- ---- Challenges ----
select is(pg_temp.send('a', 'tug', 'c') ->> 'message', 'Their class has paused this game right now.', 'no challenge to a class with the game off');
select is(pg_temp.send('c', 'tug', 'a') ->> 'message', 'Your teacher has turned this game off for now.', '... or from one');
select pg_temp.set_room(2, 'tug_enabled', true);
select is(pg_temp.send('a', 'nosuch', 'b') ->> 'ok', 'false', 'only a real game');
select pg_temp.set_room(1, 'non_maths_games', false);
select is(pg_temp.send('a', 'chess', 'b') ->> 'ok', 'false', 'chess is paused with the non-maths games');
select is(pg_temp.send('a', 'tug', 'b', '{"course": 2}') ->> 'ok', 'true', '... but a two-player maths game is not');
select is((select o ->> 'state' from jsonb_array_elements(pg_temp.here('c') -> 'online') o where o ->> 'id' = pg_temp.id('b')::text), 'busy', 'someone with an invite waiting is busy');
select is(pg_temp.here('a') -> 'invite' ->> 'with', (select display_name from public.profiles where id = pg_temp.id('b')), 'my waiting challenge shows');
create temp table t as select id as invite, null::bigint as match from public.board_invites where status = 'asked';
select is(public.duo_accept(pg_temp.id('c'), 'tug', (select invite from t)), null, 'nobody else can take it');
update t set match = public.duo_accept(pg_temp.id('b'), 'tug', invite);
select ok((select match from t) is not null, 'Yes makes the match');
select is(public.duo_accept(pg_temp.id('b'), 'tug', (select invite from t)), null, '... once');
select is((select path from public.board_invites where id = (select invite from t)), (select '/tug?match=' || match from t), 'the inviter hears where it is');
select is(public.duo_match(pg_temp.id('a'), 'tug', (select match from t)) - 'seed' - 'names' - 'match', '{"game": "tug", "seat": 0, "setup": {"course": 2}}'::jsonb, 'the inviter has seat 0 and their choices are kept');
select is(public.duo_match(pg_temp.id('b'), 'tug', (select match from t)) ->> 'seat', '1', 'the friend has seat 1');
select is(public.duo_match(pg_temp.id('c'), 'tug', (select match from t)), null, 'nobody else has a seat');
select is((pg_temp.here('b') -> 'match' ->> 'id')::bigint, (select match from t), 'a way back in shows');

-- ---- Questions ----
select ok(public.duo_keep_set(pg_temp.id('a'), 'tug', '123456', '[{"answer": 4}, {"answer": 6}]'), 'a set is kept');
select is(public.duo_mark(pg_temp.id('a'), 'tug', '123456', 0, true, 'snack'), '{"finished": false, "right": 1}'::jsonb, 'an answer is marked');
select is(public.duo_mark(pg_temp.id('a'), 'tug', '123456', 0, true, 'snack'), null, '... once');
select is(public.duo_mark(pg_temp.id('b'), 'tug', '123456', 1, true, 'snack'), null, '... never on someone else''s set');
select is(public.duo_mark(pg_temp.id('a'), 'tug', '123456', 1, false, 'snack'), '{"finished": true, "right": 1}'::jsonb, 'the last answer finishes the set');
select is(public.duo_open_set(pg_temp.id('a'), 'tug'), null, '... and closes it');

-- ---- Rounds ----
select ok(public.duo_finish(pg_temp.id('a'), 'tug', 30000) and not public.duo_finish(pg_temp.id('a'), 'tug', 30000), 'a round with the computer counts, not twice in 30 seconds');
select ok(public.duo_finish_friend(pg_temp.id('a'), 'tug', (select match from t), 1, true, '{"koala": 2}', '{"hits": 5}', '{"secs": 9.5}'), 'a round with a friend counts');
select ok(not public.duo_finish_friend(pg_temp.id('a'), 'tug', (select match from t), 1, true, '{"koala": 2}', '{}', '{}'), '... once');
select ok(public.duo_finish_friend(pg_temp.id('a'), 'tug', (select match from t), 2, false, '{"koala": 3}', '{"hits": 4}', '{"secs": 8}'), 'the next round counts too');
select ok(not public.duo_finish_friend(pg_temp.id('c'), 'tug', (select match from t), 1, true, '{}', '{}', '{}'), 'never for someone who was not in it');
select is(public.duo_tallies(pg_temp.id('a'), 'tug'),
  '{"sets": 1, "days": 1, "right": 1, "won": {"snack": 1}, "finishes": 3, "finishDays": 1, "friends": 2, "friendWins": 1, "sums": {"koala": 5}, "bests": {"hits": 5, "secs": 8}}'::jsonb,
  'the tallies: added up, highest and lowest');

-- ---- The game's own save ----
select ok(public.duo_save(pg_temp.id('b'), 'tug', 0, '{"x": 1}') and not public.duo_save(pg_temp.id('b'), 'tug', 7, '{"x": 2}'), 'a save lands only on the version it was made from');
select ok(exists (select 1 from public.lobby_played_with(pg_temp.id('b'), now() - interval '1 day') r where r.other = pg_temp.id('a')), 'the friend shows in Played recently');

select * from finish();
rollback;
