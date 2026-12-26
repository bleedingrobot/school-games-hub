-- The word games (migration 20261227080117_word_games.sql): saves, two devices, finishes and points, achievements, trophies,
-- boards, and nothing at all for a pupil literacy isn't open to.
begin;
create extension if not exists pgtap with schema extensions;
select plan(27);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000e', 'eve@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';

create function pg_temp.act_as(who text) returns void language sql as $$
  select set_config('role', 'authenticated', true), set_config('request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-0000000000' || who, 'role', 'authenticated',
                      'email', case who when '0a' then 'ana' when '0b' then 'ben' else 'eve' end || '@douglaspark.school.nz')::text, true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.mine(what text) returns bigint language sql as $$
  select count(*) from jsonb_array_elements(public.my_progress() -> 'achievements') a where a ->> 'game' = what
$$;

-- ---- Not open: nothing to see, nothing saved ----
select pg_temp.act_as('0a');
select throws_ok($$ select public.my_word_game('word-battle') $$, '42501', null, 'a pupil can''t read a word game before literacy is open');
select throws_ok($$ select public.save_word_game('word-battle', 0, '{}') $$, '42501', null, '... or save one');
select is(pg_temp.mine('word-battle'), 0::bigint, '... or see its achievements');
select ok(not (public.progress_rules() -> 'hubGames') ? 'word-battle', '... or its points');
select throws_ok($$ select * from public.word_game_saves $$, '42501', null, 'the table itself is closed');

-- ---- A teacher always can ----
select pg_temp.act_as('0e');
select is(public.my_word_game('word-battle'), null, 'nothing before the first save');
select is(public.save_word_game('word-battle', 0, '{"bests":{"bestHit":10}}') ->> 'version', '1', 'a first save');

-- ---- Open to the class ----
select pg_temp.reset();
insert into public.literacy_classes (class_id, open)
select public.current_class_of('00000000-0000-0000-0000-00000000000a'), true
on conflict (class_id) do update set open = true;
select pg_temp.act_as('0a');
select is(pg_temp.mine('word-battle'), 7::bigint, 'opened: the achievements show');
select ok((public.progress_rules() -> 'hubGames') ? 'word-battle', '... and the points');
select is(public.save_word_game('word-battle', 0,
  '{"bests":{"bestHit":42,"longest":"monster","furthest":5,"crowns":{}},"battle":null}') ,
  '{"saved":true,"version":1,"counted":false,"won":2}'::jsonb, 'a first save that finishes nothing');
select is(public.my_word_game('word-battle') #>> '{stash,bests,longest}', 'monster', 'it comes back');
select is((select array_agg(a ->> 'id' order by a ->> 'id') from jsonb_array_elements(public.my_new_achievements()) a),
  array['word-battle-fight4', 'word-battle-long7'], 'achievements from the save itself');

-- ---- Two devices ----
select is(public.save_word_game('word-battle', 0, '{"bests":{}}') ->> 'saved', 'false', 'a second device''s first save doesn''t write over it');
select is(public.save_word_game('word-battle', 7, '{"bests":{}}') #>> '{stash,bests,bestHit}', '42', '... it gets what is kept');

-- ---- Finishes and points ----
select is(public.save_word_game('word-battle', 1, '{"bests":{"bestHit":42,"longest":"monster","furthest":9,"crowns":{"blaze":"easy"}}}', true) ->> 'counted',
  'true', 'a finished battle counts');
select is(public.save_word_game('word-battle', 2, '{"bests":{"bestHit":42,"longest":"monster","furthest":9,"crowns":{"blaze":"easy"}}}', true) ->> 'counted',
  'false', '... but not twice in 30 seconds');
select pg_temp.reset();
select is((select sum(points_raw)::integer from public.game_points where game = 'word-battle'), 3, 'one go, 3 points');
update public.word_game_saves set last_finish_at = now() - interval '1 minute', finishes_that_day = 5
where player = '00000000-0000-0000-0000-00000000000a';
select pg_temp.act_as('0a');
select is(public.save_word_game('word-battle', 3,
  '{"bests":{"bestHit":99999999,"longest":"monster","furthest":9,"crowns":{"blaze":"easy","volt":"easy","shelly":"easy"}}}', true) ->> 'counted',
  'true', 'a sixth go today counts');
select is(public.my_trophies() #>> '{trophies,0,id}', 'word-battle-trophy', 'three heroes'' crowns win the trophy');
select pg_temp.reset();
select is((select sum(points_raw)::integer from public.game_points where game = 'word-battle'), 3, '... with no more points today');

-- ---- The boards ----
select pg_temp.act_as('0a');
select is(public.game_bests_board('word-battle', 'crowns', 'school') #>> '{rows,0,value}', '3', 'the crowns board counts heroes');
select is(jsonb_array_length(public.game_bests_board('word-battle', 'hit', 'school') -> 'rows'), 0, 'a hit nobody could do stays off');
select public.save_word_game('word-factory', 0, '{"coins":5,"stars":[3,2],"rush":[4,9],"machines":["labels"],"bestStreak":8}', true);
select is(public.game_bests_board('word-factory', 'stars', 'school') #>> '{rows,0,value}', '5', 'factory stars add up');
select public.save_word_game('mega-mech', 0, '{"bests":{"hit":60,"monsters":12,"sentences":25,"blasts":1}}', true);
select is(public.game_bests_board('mega-mech', 'monsters', 'school') #>> '{rows,0,value}', '12', 'monsters beaten');
select public.save_word_game('word-wizards', 0, '{"words":10,"mornings":1,"perfect":1}', true);
select is(public.game_bests_board('word-wizards', 'mornings', 'school') #>> '{rows,0,value}', '1', 'mornings brought');

-- ---- Rubbish ----
select throws_ok($$ select public.save_word_game('chess', 0, '{}') $$, '22023', null, 'not a word game');
select lives_ok($$ select public.save_word_game('word-factory', 1, '{"stars":"lots","machines":7,"bestStreak":"x"}') $$, 'a muddled save breaks nothing');

select * from finish();
rollback;
