-- Checks who can see and change progress: students can't write points, ratings or
-- achievements; leaderboards show only names, avatars and badges and leave out hidden
-- students; the teacher functions refuse students and outsiders, and work for teachers.
-- Run with: npm run test:db  (needs the local Supabase copy running: npx supabase start)
begin;
create extension if not exists pgtap with schema extensions;
select plan(65);
-- Homework achievements (migration 20261113000100) depend on the time of day a game is saved; keep them out of this file's
-- points so it gives the same answer whenever it runs.
alter table public.scored_games disable trigger homework_when_scored;


-- 14 students (s1..s14) and a teacher. IDs end in the student's number.
insert into auth.users (id, email)
select ('00000000-0000-0000-0000-0000000001' || lpad(n::text, 2, '0'))::uuid, 's' || n || '@douglaspark.school.nz'
from generate_series(1, 14) n;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz');
update public.profiles set role = 'teacher', school_admin = true where id = '00000000-0000-0000-0000-00000000000e';
select set_config('test.cls', (select default_class::text from public.schools where id = 1), true);
insert into public.class_teachers (class_id, teacher_id) values (current_setting('test.cls')::uuid, '00000000-0000-0000-0000-00000000000e') on conflict do nothing;

create function pg_temp.id(n integer) returns uuid language sql as $$
  select ('00000000-0000-0000-0000-0000000001' || lpad(n::text, 2, '0'))::uuid
$$;
create function pg_temp.act_as(id uuid, email text) returns void language sql as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', id, 'email', email, 'role', 'authenticated')::text, true);
$$;
create function pg_temp.act_as_student(n integer) returns void language sql as $$
  select pg_temp.act_as(pg_temp.id(n), 's' || n || '@douglaspark.school.nz')
$$;
create function pg_temp.act_as_teacher() returns void language sql as $$
  select pg_temp.act_as('00000000-0000-0000-0000-00000000000e', 'mr.teacher@douglaspark.school.nz')
$$;
create function pg_temp.act_as_anon() returns void language sql as $$
  select set_config('role', 'anon', true), set_config('request.jwt.claims', '{"role":"anon"}', true);
$$;
create function pg_temp.reset() returns void language sql as $$
  select set_config('role', 'postgres', true), set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.bot(n integer, level text, result text, how_many integer) returns void language sql as $$
  insert into public.bot_games (player, game, bot_level, player_side, moves, result, reason, player_moves, counts_for_points)
  select pg_temp.id(n), 'chess', level, 'white', '{e2e4}', result, 'resigned', 12, true from generate_series(1, how_many)
$$;

-- This week's chess points: student n (1..12) loses 3 games to Very Easy (1 point each) and
-- wins n (3 each): 3 + 3n points. s13 just loses 3 (3 points, last). s14 has the most but is
-- hidden. s11 has only 2 games: not enough to be on the weekly board.
select pg_temp.bot(n, 'very-easy', 'lost', 3) from generate_series(1, 12) n where n <> 11;
select pg_temp.bot(n, 'very-easy', 'won', n) from generate_series(1, 12) n where n <> 11;
select pg_temp.bot(11, 'very-easy', 'won', 2);
select pg_temp.bot(13, 'very-easy', 'lost', 3);
select pg_temp.bot(14, 'medium', 'won', 5);
update public.profiles set hidden = true where id = pg_temp.id(14);
-- Checkers friend games: s1 beats s2 five times, so both have 5 rated games.
insert into public.mp_games (game, created_by, first_player, second_player, status, winner, reason, counts_for_points, finished_at)
select 'checkers', pg_temp.id(1), pg_temp.id(1), pg_temp.id(2), 'finished', 'first', 'checkmate', true, now() - n * interval '1 minute'
from generate_series(1, 5) n;

-- ---- Nobody can write scores from the website ----
select pg_temp.act_as_student(1);
select throws_ok($$ insert into public.scored_games (player, game, kind, bot_game, result, reason, points, finished_at, nz_day)
  values (auth.uid(), 'chess', 'bot', gen_random_uuid(), 'won', 'checkmate', 999, now(), current_date) $$,
  '42501', null, 'a student can''t add points');
select throws_ok($$ update public.ratings set rating = 3000 $$, '42501', null, 'a student can''t change ratings');
select throws_ok($$ insert into public.achievements values (auth.uid(), 'chess-champion', now()) $$,
  '42501', null, 'a student can''t give themselves an achievement');
select throws_ok($$ delete from public.achievements $$, '42501', null, 'a student can''t delete achievements');
select throws_ok($$ update public.achievement_types set goal = 1 $$, '42501', null, 'a student can''t change the achievement list');
select throws_ok($$ select * from public.scored_games $$, '42501', null, 'a student can''t read the score table directly');
select throws_ok($$ select * from public.ratings $$, '42501', null, 'a student can''t read raw ratings');
select throws_ok($$ select public.rebuild_progress() $$, '42501', null, 'a student can''t re-run the scoring');
select throws_ok($$ select public.score_bot_game(b) from public.bot_games b limit 1 $$, '42501', null,
  'a student can''t score a game');
select throws_ok($$ select public.award_achievements(auth.uid(), 'chess', now()) $$, '42501', null,
  'a student can''t hand out achievements');
select throws_ok($$ update public.bot_games set result = 'won' $$, '42501', null, 'a student can''t change a saved game');
select is((select count(*)::int from public.achievement_types), 1249, 'students can read the achievement list');  -- (+ Wave Riders' 9) (+ Blob Knight's 10) (+ Hyperforge's 9) (+ Pelico Mania's 9) (+ Bite's 9) (+ Extreme Ski Jumping's 9) (+ Overdrive Riot's 9) (+ Slime Tamer's 10) (+ Block City Pizza Dash's 9) (+ Hyper Ping Pong's 9) (+ Fists of Fluff's 10) (+ Sky Bashers' 9) (+ Clay Brigade's 9) (+ Harvest Hollow 14) (+ Marble Mist's 9) (+ Reel Bay crab team's 5) (+ Hivebound's 8) (+ Skybreak Protocol's 9) (+ Claw Machine machines' 8) (+ Paper Plane checkpoints' 2) (+ Demolition Derby's 9) (+ Magic Star Adventure's 9) (+ Monster Skyway's 9) (+ Wand Duel's 9) (+ Claw Machine's 10) (+ Parkour Universe's 10) (+ Kaiju Dokan's 9) (+ Battle Tank Arena's 9) (+ Roadster Flip's 9) (+ Wobble Rush's 9) (+ Snap Safari's 8) (+ Disc Dogs' 9) (+ Paper Plane's 8) (+ Hot Air's 9) (+ Rail Builder's 8) (+ Musical Match Saga's Combo Crescendo) (+ Rugby Goal Kick's Bonus Boot) (+ Rugby Goal Kick's 8) (+ Snowdrift Valley's 8) (+ Musical Match Saga's 8) (+ CatDuck Pinball tables' 14) (+ Crayon Contraptions' 8) (+ Cranky Coop's 8) (+ Doodle Drive's 8) (+ Fruit Slice Party's 8) (+ Moon Touchdown's 8) (+ Skateboard Halfpipe's 8) (+ Quimbleshaw's 8) (+ Menagerie's 9) (+ Whisker Trap's Say Cheese!) (+ Blocky Survivors' 8) (+ Pulse Grid's 8) (+ Magic Attic's 8) (+ Atelier Air Hockey's 8) (+ Mini Golf's 8) (+ CatDuck Pinball's 8) (+ Merry's Big Escape's 8) (+ Thrill Park's 8) (+ Deep Salvage's 8) (+ Spout Town's 11) (+ Squirm's 8) (+ Snack Hole Singularity's 3) (+ Paper Boat's 8) (+ Marble Rush machine courses' 2) (+ Hearthlight solo's 8) (+ Reel Bay expansion's 13) (+ Hearthlight's 2) (+ KleptoKitty's 8) (+ Citty's 8) (+ Snack Hole's 8) (+ Tiny Town maps' 3) (+ Cinderwatch more lands' 5) (+ Bolt Brawlers Champion mode's 5) (+ Deepglow Deeper's 4) (+ Tiny Town's 8) (+ Boost Ball's 9) (+ Harvest Hollow's 8) (+ Reel Bay's 10) (+ Deepglow's 12) (+ Cozy Island's 8) (+ Bolt Brawlers' 10) (+ Cinderwatch's 10) (+ Falcon Flight Far Islands' 10) (+ Toon Flap World 2's 10) (+ Toon Flap Showdowns' 10) (+ Falcon Flight's 12) (+ Gem Keep World 2's 10) (+ Maths Monsters alien world's 12) (+ Star Trader Hive Queen's 3) (+ Star Trader Alien Forge's 3) (+ Star Trader alien tech's 4) (+ Star Trader Rift's 5) (+ Star Trader occupied planets' 2) (+ Star Trader aliens wave one's 6) (+ Star Trader invasion signal's 2) (+ Star Trader gifts' 2) (+ Star Trader Forge fun's 3) (+ Star Trader events' 2) (+ Star Trader salvage's 5) (+ Star Trader map's 3) (+ Star Trader bosses' 3) (+ Star Trader pirates' 8) (+ Star Trader crew's 6) (+ Star Trader fleet's 4) (+ Diamond Drop Burrow Boss's 7) (+ Diamond Drop Dig Pets' 5) (+ Diamond Drop Jeweller's Bench's 5) (+ Star Quest Ace) (+ Sky Isles islands' 4) (+ Smash Quest more content's 9) (+ Diamond Drop Asteroid Mine's 7) (+ Code Hunt's 2) (+ Potion Shop's Star Stirrer) (+ Diamond Drop Rare Bone Book's 4) (+ Diamond Drop Fossil Dig's 7) (+ Potion Shop's Bubble Book 3) (+ Star Quest Hero) (+ Iron Thunder's 8) (+ Century Club's 34) (+ Potion Shop's decorations 4) (+ Neon Jump's 15) (+ Goblin Storm's Full Power) (+ Potion Shop's 7) (+ Heads Up Numbers' 2) (+ Stand Up If's 2) (+ Smash Quest's 10) (+ Rocket Relay's 2) (+ Maths Mingle's 1) (+ Real-life Four Corners' 1) (+ Toon Flap Relay's 3) (+ Glitches' 3) (+ Star Web's 7) (+ Floor is Lava's 4) (+ Musical Thrones' 4) (+ Colour Clash's 4) (+ Ghost Tag's 3) (+ Shark Bay's 4) (+ Diamond Drop Monster Dig's 7) (+ Four Corners' 4) (+ Class Live's 8) (+ Class Showdown's 8) (+ Circuit Racer's 9) (+ Star Quest Legend) (+ Goblin Storm's Storm Gate and Storm Breaker) (+ Weekly class quests' 5) (+ Homework's 7) 83 + Archery's 10 + Kingdom Keeper's 6 + Clan Quest's Master Builder and Giant Slayer + Diamond Drop's 6 + Maths Monsters quests' 5 + Sky Isles' 8 + Kiwi's Beanstalk's 6 + Hop's Glow-worm Pond's 6 + Pipi's Hidden Shells' 6 + Penguin Pairs' 6 + Weka's Stepping Stones' 6 + Tūī's Ten Tree's 5 + Royal Decree's 6 + Pigeon's 5 + Parrot's See-saw's 5 + Lizard's Bundles' 5 + Swamp Hen's Reed Rows' 5 + Robin's Berry Basket's 5 + Toon Flap's 10 + Marble Rush's 3 + Bond Match's 3 + Glyph Gates' 9 + Order Up's 8 + Diamond Drop rare gems' 5 + Goblin Storm's 5 + Ultimate Dragon Slayer + Star Quest Master + The Famous
select is((select count(*)::int from public.achievement_types where how is null), 0,
  'every achievement says how to earn it (achievement_types.how, docs/game-guide/5-server-and-saving.md)');

-- ---- Signed-out visitors and outsiders see nothing ----
select pg_temp.act_as_anon();
select throws_ok($$ select * from public.leaderboard('chess', 'week') $$, '42501', null, 'signed out: no leaderboard');
select throws_ok($$ select public.my_progress() $$, '42501', null, 'signed out: no progress');
select throws_ok($$ select public.progress_rules() $$, '42501', null, 'signed out: no rules');
select pg_temp.act_as('00000000-0000-0000-0000-0000000000ff', 'someone@gmail.com');
select is((select count(*)::int from public.leaderboard('chess', 'week')), 0, 'a non-school token sees an empty leaderboard');
select is(public.my_progress(), null, 'a non-school token has no progress');

-- ---- Leaderboards ----
select is(pg_get_function_result('public.leaderboard(text, text)'::regprocedure),
  'TABLE(place integer, display_name text, avatar jsonb, rank text, points integer, games integer, is_me boolean)',
  'a leaderboard row is only a place, name, avatar, badge, points and games: no IDs or emails');

select pg_temp.act_as_student(13);
select is((select count(*)::int from public.leaderboard('chess', 'week')), 11, 'top 10, plus my own line below them');
select is((select array_agg(points order by place) from public.leaderboard('chess', 'week') where place <= 10),
  -- 3 + 3n from games, plus 10 a badge: First game, First win, Beat Very Easy, and 10 games for n >= 7.
  array[79, 73, 70, 67, 64, 51, 48, 45, 42, 39], 'the weekly board is ordered by points this week, badges included');
select is((select place from public.leaderboard('chess', 'week') where is_me), 12,
  'I see my own place even outside the top 10');
select ok(not exists (select 1 from public.leaderboard('chess', 'week') where display_name =
  (select display_name from public.profiles where id = pg_temp.id(14))), 'hidden students aren''t on the board');
select pg_temp.act_as_student(11);
select is((select place from public.leaderboard('chess', 'week') where is_me), null,
  'with only 2 games this week I''m not on the board yet (no place)...');
select is((select games from public.leaderboard('chess', 'week') where is_me), 2, '...and the page can say how many I''ve played');
select is((select count(*)::int from public.leaderboard('chess', 'week') where not is_me and place is null), 0,
  'other people never appear without a place');
select pg_temp.act_as_student(14);
select is((select place from public.leaderboard('chess', 'week') where is_me), null, 'a hidden student has no place either');

select pg_temp.act_as_student(5);
select is((select array_agg(rank order by place) from public.leaderboard('checkers', 'all-time') where place is not null),
  array['silver', 'bronze'], 'the all-time board shows badges, best first, and only players with 5 rated games');
select is((select count(*)::int from public.leaderboard('checkers', 'all-time') where points is not null), 0,
  'the all-time board shows no numbers');
select is((select count(*)::int from public.leaderboard('checkers', 'improved') where place is not null), 1,
  'most improved: only players whose rating went up this week');
select is((select count(*)::int from public.leaderboard('chess', 'all-time') where place is not null), 0,
  'chess and checkers have separate boards');
select throws_ok($$ select * from public.leaderboard('chess', 'everything') $$, '22023', null, 'unknown boards are refused');

-- ---- My progress ----
select pg_temp.act_as_student(1);
-- 3 chess badges (First game, First win, Beat Very Easy), 4 checkers (First game, First win, Beat a friend, Silver).
select is((public.my_progress() ->> 'points')::int, 6 + 5 * 8 + 7 * 10,
  'my points: bot games + friend games + 10 for each achievement');
select is((public.my_progress() ->> 'level')::int, 2, 'and my level');
select is(public.my_progress() #>> '{games,0,game}', 'checkers', 'my progress for each game');
select is(public.my_progress() #>> '{games,0,rank,rank}', 'silver', 'my checkers badge');
select is(public.my_progress() #>> '{games,0,rank,next}', 'gold', 'and the next one to aim for');
select ok(public.my_progress()::text !~ '"rating"', 'no raw rating numbers are sent to the page');
select is(jsonb_array_length(public.my_progress() -> 'achievements'), 1043, 'every achievement, with my progress on each (Maths Monsters'' are hidden while it is switched off)');  -- Wave Riders +9, Blob Knight +10, Hyperforge +9, Pelico Mania +9, Bite +9, Extreme Ski Jumping +9, Overdrive Riot +9, Slime Tamer +10, Block City Pizza Dash +9, Fists of Fluff +10, Sky Bashers +9, Clay Brigade +9, (+ Harvest Hollow 14) Marble Mist +9, Reel Bay crab team +5, Hivebound +8, Skybreak Protocol +9, Claw Machine machines +8, Paper Plane checkpoints +2, Demolition Derby +9, Magic Star Adventure +9, Monster Skyway +9, Wand Duel +9, Claw Machine +10, Parkour Universe +10, Kaiju Dokan +9, Battle Tank Arena +9, Roadster Flip +9, Wobble Rush +9, Snap Safari +8, Disc Dogs +9, Paper Plane +8, Hot Air +9, Rail Builder +8, Musical Match Saga's Combo Crescendo +1, Rugby Goal Kick's Bonus Boot +1, Rugby Goal Kick +8, Snowdrift Valley +8, Musical Match Saga +8, CatDuck Pinball tables +14, Crayon Contraptions +8, Cranky Coop +8, Doodle Drive +8, Fruit Slice Party +8, Moon Touchdown +8, Skateboard Halfpipe +8, Quimbleshaw +8, Menagerie +9, Whisker Trap Say Cheese! +1, Blocky Survivors +8, Pulse Grid +8, Magic Attic + 8, Atelier Air Hockey +8, Mini Golf +8, CatDuck Pinball +8, Merry's Big Escape +8, Thrill Park +8, Deep Salvage +8, Spout Town +11, Squirm +8, Paper Boat +8, Marble Rush machine courses +2, Hearthlight solo +8, Reel Bay expansion's 13, Hearthlight +2, KleptoKitty +8, Citty +8, Snack Hole +8, Tiny Town maps' 3, Cinderwatch more lands' 5, Deepglow Deeper's 4, Tiny Town's 8, Boost Ball's 9, Harvest Hollow's 8, Reel Bay's 10, Deepglow's 12, Cozy Island's 8, Cinderwatch's 10, Falcon Flight Far Islands' 10, Toon Flap Showdowns' 10, Toon Flap World 2's 10, Falcon Flight's 12, Gem Keep World 2's 10, Smash Quest more content's 9, Code Hunt's 2, Potion Shop's Star Stirrer, Iron Thunder's 8, Century Club's 34, Potion Shop's decorations 4, Neon Jump's 15, Goblin Storm's Full Power, Potion Shop's 7, Heads Up Numbers' 2, Stand Up If's 2, Smash Quest's 10, Rocket Relay's 2, Maths Mingle's 1, Real-life Four Corners' 1, Toon Flap Relay's 3, Glitches' 3, Star Web's 7, Floor is Lava's 4, Musical Thrones' 4, Colour Clash's 4, Ghost Tag's 3, Shark Bay's 4, Four Corners' 4, Class Live's 8 + Class Showdown's 8 + Circuit Racer's 9 + Weekly class quests' 5 + 53 + Hop's Glow-worm Pond's 6 + Pipi's Hidden Shells' 6 + Penguin Pairs' 6 + Weka's Stepping Stones' 6 + Tūī's Ten Tree's 5 + Royal Decree's 6, on by default + Pigeon's 5 + Parrot's See-saw's 5 + Lizard's Bundles' 5 + Swamp Hen's Reed Rows' 5 + Robin's Berry Basket's 5 + Toon Flap's 10 + Marble Rush's 3 + Homework's 7 + Glyph Gates' 9 + Order Up's 8 + Goblin Storm's 7, on by default (no switch; Bond Match's are off here)
select is((public.progress_rules() ->> 'botDailyCap')::int, 40, 'the rules page reads the real daily cap');

-- ---- Teacher functions refuse students ----
select pg_temp.act_as_student(1);
select throws_ok($$ select * from public.teacher_students() $$, '42501', null, 'a student can''t list students');
select throws_ok(format('select public.teacher_student_detail(%L)', pg_temp.id(2)), '42501', null,
  'a student can''t see another student''s games');
select throws_ok($$ select public.teacher_set_multiplayer(false) $$, '42501', null, 'a student can''t switch off friend games');
select throws_ok(format('select public.teacher_set_role(%L, ''teacher'')', pg_temp.id(2)), '42501', null,
  'a student can''t make someone a teacher');
select throws_ok(format('select public.teacher_set_hidden(%L, true)', pg_temp.id(2)), '42501', null, 'a student can''t hide someone');
select throws_ok(format('select public.teacher_reset_name(%L)', pg_temp.id(2)), '42501', null, 'a student can''t rename someone');
select throws_ok(format('select public.teacher_delete_student(%L)', pg_temp.id(2)), '42501', null, 'a student can''t delete someone');
select throws_ok($$ select public.teacher_new_season('NEW SEASON') $$, '42501', null, 'a student can''t start a new season');
select pg_temp.act_as_anon();
select throws_ok($$ select * from public.teacher_students() $$, '42501', null, 'signed-out visitors can''t list students');

-- ---- Teachers can do each thing ----
select pg_temp.act_as_teacher();
select is((select count(*)::int from public.teacher_students()), 15, 'a teacher sees everyone, hidden students too');
select is((select bot_games from public.teacher_students() where id = pg_temp.id(3)), 6, 'with how many games they''ve played');
select is((select real_name from public.teacher_students() where id = pg_temp.id(3)), 's3',
  'and their real name: the part of their email before the @');
select is(public.teacher_student_detail(pg_temp.id(1)) #>> '{games,0,friend,won}', '5', 'a teacher can see a student''s stats');
select is(jsonb_array_length(public.teacher_student_detail(pg_temp.id(1)) -> 'recent'), 9, 'and their recent games');
select lives_ok($$ select public.teacher_set_multiplayer(false, target_class => current_setting('test.cls')::uuid) $$, 'a teacher can switch off friend games');
select is((select multiplayer_enabled from public.app_settings order by class_id nulls last limit 1), false, '...and they''re off');
select lives_ok(format('select public.teacher_set_role(%L, ''teacher'')', pg_temp.id(2)), 'a teacher can make someone a teacher');
select throws_ok($$ select public.teacher_set_role('00000000-0000-0000-0000-00000000000e', 'student') $$, '42501', null,
  'but not change their own role');
select isnt(public.teacher_reset_name(pg_temp.id(3)), (select display_name from public.profiles where id = pg_temp.id(3)),
  'a teacher can give someone a new name');
select lives_ok(format('select public.teacher_set_hidden(%L, true)', pg_temp.id(4)), 'a teacher can hide someone');
select lives_ok(format('select public.teacher_delete_student(%L)', pg_temp.id(5)), 'a teacher can delete a student');
select is((select count(*)::int from public.profiles where id = pg_temp.id(5)), 0, '...and their profile and scores are gone');
select throws_ok($$ select public.teacher_new_season('new season please') $$, '22023', null,
  'a new season needs the exact words NEW SEASON');
select is(public.teacher_new_season('NEW SEASON') ->> 'botGames', '102', 'a new season deletes the finished games');
select pg_temp.reset();
select is((select count(*)::int from public.scored_games) + (select count(*)::int from public.ratings)
  + (select count(*)::int from public.achievements), 0, '...and every point, rating and achievement');

select * from finish();
rollback;
