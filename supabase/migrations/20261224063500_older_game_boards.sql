-- Best scores and trophies for the older games (second hub review, 23 Dec 2026, findings C-8 and C-9).
--
--   1. The older games on the 🎮 Game boards tab ranked achievements only. Each now ranks its own feats too, the same way the
--      December games do (20261222112455_game_bests.sql). Nothing new is stored: the boards read what the games already keep.
--      Chess, Checkers, Gem Keep, Maths Monsters, Goblin Storm, Potion Shop, Neon Jump and Iron
--      Thunder keep the boards they have.
--      Never maths: no right answers, no walls or bags answered, no ladder steps. The daily games for the youngest rank days played.
--   2. Circuit Racer, Glyph Gates, Kingdom Keeper, Order Up! and Star Web had no trophy. Each gets a cup.

-- ---------------------------------------------------------------------------
-- 1. Boards
-- ---------------------------------------------------------------------------

-- A fastest time is on one named course, but these games keep a row per course: a view of that course for each.
create view public.board_circuit_first with (security_invoker = true) as
  select player, best_steps from public.circuit_progress where road = 'power-on';
create view public.board_marble_first with (security_invoker = true) as
  select player, steps from public.marble_bests where course = 'boulder-beach';
create view public.board_mine_first with (security_invoker = true) as
  select player, steps from public.mine_bests where level = 'l1';
create view public.board_marble_courses with (security_invoker = true) as
  select distinct player, course from public.marble_bests;
create view public.board_mine_mines with (security_invoker = true) as
  select distinct player, level from public.mine_bests;
create view public.board_kingdom_done with (security_invoker = true) as
  select player, people, points from public.kingdom_reigns where status = 'done';
create view public.board_decree_full with (security_invoker = true) as
  select player, id from public.decree_reigns where status = 'full';
create view public.board_card_101 with (security_invoker = true) as
  select player, kind, result from public.scored_games where game = '101' and result = 'won';
create view public.board_power_clash with (security_invoker = true) as
  select player, kind, result from public.scored_games where game = 'power-clash' and result = 'won';
create view public.board_space with (security_invoker = true) as
  select player, kind, result from public.scored_games where game = 'space' and result = 'won';
create view public.board_bond_ten with (security_invoker = true) as
  select player, best_seconds from public.bond_match_bests where bond_id = 'whole-10' and size = 'medium';
revoke all on public.board_card_101, public.board_power_clash, public.board_space, public.board_bond_ten, public.board_circuit_first, public.board_marble_first, public.board_mine_first, public.board_marble_courses,
  public.board_mine_mines, public.board_kingdom_done, public.board_decree_full from anon, authenticated;

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('101', 'wins', 1, 'Games won', '🏆', 'wins', 1, 0, false, 'board_card_101', 'result', '{}', 'count', 1, 100000,
   'Games of 101 you have won.'),
  ('power-clash', 'wins', 1, 'Games won', '🏆', 'wins', 1, 0, false, 'board_power_clash', 'result', '{}', 'count', 1, 100000,
   'Clashes you have won.'),
  ('space', 'wins', 1, 'Games won', '🏆', 'wins', 1, 0, false, 'board_space', 'result', '{}', 'count', 1, 100000,
   'Times you have docked first.'),

  ('archery', 'duels', 1, 'Duels won', '⚔️', 'wins', 1, 0, false, 'archery_players', 'stats', array['duel_wins'], 'max', 1, 100000,
   'Duels you have won against other pupils.'),
  ('archery', 'perfect', 2, 'Perfect rounds', '🎯', 'rounds', 1, 0, false, 'archery_players', 'stats', array['perfect_rounds'], 'max', 1, 100000,
   'Rounds where every arrow was perfect.'),
  ('archery', 'solo', 3, 'Solo fights won', '🏹', 'wins', 1, 0, false, 'archery_players', 'stats', array['plain_wins'], 'max', 1, 100000,
   'Fights you have won against the computer archers.'),

  ('bond-match', 'stars', 1, 'Stars', '⭐', 'stars', 1, 0, false, 'bond_match_bests', 'best_stars', '{}', 'sum', 1, 1000,
   'Your best stars on every board, added up.'),
  ('bond-match', 'ten', 2, 'Fastest pairs to 10', '⏱️', 'time', 1, 0, true, 'board_bond_ten', 'best_seconds', '{}', 'min', 10, 3600,
   'Your quickest medium board of pairs that make 10.'),
  ('bond-match', 'boards', 3, 'Boards cleared', '🃏', 'boards', 1, 0, false, 'bond_match_games', 'size', '{}', 'count', 1, 100000,
   'Every board you have cleared.'),

  ('bonkers', 'fights', 1, 'Fights won', '💥', 'wins', 1, 0, false, 'bonkers_progress', 'progress', array['stats', 'fightsWon'], 'max', 1, 1000000,
   'All the baddies you have bonked.'),
  ('bonkers', 'boss', 2, 'Class boss damage', '👹', 'hits', 1, 0, false, 'bonkers_boss_hits', 'dealt', '{}', 'sum', 1, 1000000,
   'All the damage you have done to class bosses.'),
  ('bonkers', 'stickers', 3, 'Stickers', '📒', 'stickers', 1, 0, false, 'bonkers_progress', 'progress', array['stickers'], 'max', 1, 100000,
   'Stickers in your baddie book.'),

  ('century', 'streak', 1, 'Longest streak', '🔥', 'days', 1, 0, false, 'century_stats', 'best_streak', '{}', 'max', 1, 1000,
   'The most school days in a row you have finished your 100.'),
  ('century', 'days', 2, 'Days of 100', '💯', 'days', 1, 0, false, 'century_stats', 'days_100', '{}', 'max', 1, 5000,
   'Days you have finished your 100.'),

  ('circuit', 'power-on', 1, 'Fastest Power On', '⏱️', 'time', 0.0333333333333, 1, true, 'board_circuit_first', 'best_steps', '{}', 'min', 300, 18000,
   'Your quickest time on the first road, Power On.'),
  ('circuit', 'roads', 2, 'Roads finished', '🛣️', 'roads', 1, 0, false, 'circuit_progress', 'road', '{}', 'count', 1, 60,
   'Different roads you have reached the end of.'),
  ('circuit', 'finishes', 3, 'Races finished', '🏁', 'races', 1, 0, false, 'circuit_progress', 'finishes', '{}', 'sum', 1, 100000,
   'Every finish on every road.'),

  ('classlive', 'safe', 1, 'Safe rounds', '🛡️', 'rounds', 1, 0, false, 'classlive_stats', 'safe_rounds', '{}', 'max', 1, 100000,
   'Rounds you have stayed safe in Four Corners.'),
  ('classlive', 'escapes', 2, 'Escapes', '🏃', 'escapes', 1, 0, false, 'classlive_stats', 'escapes', '{}', 'max', 1, 100000,
   'Times you have escaped and got back in the game.'),
  ('classlive', 'sessions', 3, 'Class games played', '🙌', 'games', 1, 0, false, 'classlive_stats', 'sessions', '{}', 'max', 1, 100000,
   'Class Live games you have played with your class.'),

  ('clan-quest', 'mines', 1, 'Mine fights won', '⛏️', 'wins', 1, 0, false, 'clans', 'stats', array['mineWins'], 'max', 1, 1000000,
   'Fights your clan has won in the Mines.'),
  ('clan-quest', 'bosses', 2, 'Bosses beaten', '👹', 'bosses', 1, 0, false, 'clans', 'stats', array['bossWins'], 'max', 1, 100000,
   'Mine bosses your clan has beaten.'),
  ('clan-quest', 'fame', 3, 'Most fame', '🌟', 'fame', 1, 0, false, 'clans', 'fame', '{}', 'max', 1, 10000000,
   'How famous your clan is this season.'),

  ('dragon-maths', 'dragons', 1, 'Dragons beaten', '🐉', 'dragons', 1, 0, false, 'lord_scores', 'dragon_wins', '{}', 'sum', 1, 10000,
   'Times you have beaten the Red Dragon.'),
  ('dragon-maths', 'masters', 2, 'Masters beaten', '🥋', 'masters', 1, 0, false, 'lord_scores', 'master_wins', '{}', 'sum', 1, 100000,
   'Masters you have beaten, every season added up.'),
  ('dragon-maths', 'forest', 3, 'Forest fights won', '🌲', 'wins', 1, 0, false, 'lord_scores', 'forest_wins', '{}', 'sum', 1, 1000000,
   'Fights you have won in the Forest, every season added up.'),

  ('decree', 'points', 1, 'Best reign', '👑', 'points', 1, 0, false, 'decree_reigns', 'points', '{}', 'max', 1, 100000,
   'Your best reign.'),
  ('decree', 'full', 2, 'Full reigns', '🏰', 'reigns', 1, 0, false, 'board_decree_full', 'id', '{}', 'count', 1, 100000,
   'Times you have ruled right to the end.'),

  ('diamond', 'deepest', 1, 'Deepest level', '⛏️', 'levels', 1, 0, false, 'diamond_players', 'state', array['deepest'], 'max', 1, 1000,
   'The deepest level you have opened.'),
  ('diamond', 'gems', 2, 'Gems grabbed', '💎', 'gems', 1, 0, false, 'diamond_players', 'state', array['lifetime', 'gems'], 'max', 1, 10000000,
   'All the gems you have ever pulled up.'),
  ('diamond', 'monsters', 3, 'Monsters found', '👾', 'kinds', 1, 0, false, 'diamond_players', 'state', array['lifetime', 'monsters', '*'], 'count', 1, 1000,
   'Different monsters you have dug up.'),

  ('glyph', 'temples', 1, 'Temples passed', '🛕', 'temples', 1, 0, false, 'glyph_progress', 'progress', array['passed'], 'max', 1, 100,
   'How far you have got through the temples.'),
  ('glyph', 'escape', 2, 'Fastest Escape', '⏱️', 'time', 0.001, 1, true, 'glyph_progress', 'progress', array['escape', 'best'], 'min', 5000, 3600000,
   'Your quickest way out in the Escape run.'),

  ('isles', 'races', 1, 'Boat races won', '⛵', 'wins', 1, 0, false, 'isles_islands', 'island', array['racesWon'], 'max', 1, 100000,
   'Boat races you have won this season.'),
  ('isles', 'islanders', 2, 'Most islanders', '🏝️', 'islanders', 1, 0, false, 'isles_islands', 'island', array['islanders'], 'max', 1, 1000000,
   'How many islanders live on your island.'),

  ('kingdom', 'people', 1, 'Biggest city', '🏙️', 'people', 1, 0, false, 'board_kingdom_done', 'people', '{}', 'max', 1, 1000000,
   'The most people in a city at the end of a reign.'),
  ('kingdom', 'points', 2, 'Best reign', '👑', 'points', 1, 0, false, 'board_kingdom_done', 'points', '{}', 'max', 1, 1000000,
   'Your best finished reign.'),
  ('kingdom', 'reigns', 3, 'Reigns finished', '📜', 'reigns', 1, 0, false, 'board_kingdom_done', 'people', '{}', 'count', 1, 100000,
   'Cities you have looked after right to the end.'),

  ('marble', 'boulder', 1, 'Fastest Boulder Beach', '⏱️', 'time', 0.0166666666667, 1, true, 'board_marble_first', 'steps', '{}', 'min', 300, 36000,
   'Your quickest roll down Boulder Beach.'),
  ('marble', 'courses', 2, 'Courses finished', '🗺️', 'courses', 1, 0, false, 'board_marble_courses', 'course', '{}', 'count', 1, 200,
   'Different courses you have rolled to the end of.'),
  ('marble', 'rolls', 3, 'Rolls finished', '🏁', 'rolls', 1, 0, false, 'marble_runs', 'course', '{}', 'count', 1, 100000,
   'Every time you have reached a finish line.'),

  ('mine', 'first', 1, 'Fastest first mine', '⏱️', 'time', 0.0333333333333, 1, true, 'board_mine_first', 'steps', '{}', 'min', 600, 27000,
   'Your quickest way out of the first mine.'),
  ('mine', 'mines', 2, 'Mines escaped', '⛏️', 'mines', 1, 0, false, 'board_mine_mines', 'level', '{}', 'count', 1, 100,
   'Different mines you have got out of, hard ones too.'),
  ('mine', 'runs', 3, 'Escapes', '🚀', 'escapes', 1, 0, false, 'mine_runs', 'level', '{}', 'count', 1, 100000,
   'Every time you have made it out.'),

  ('orderup', 'level', 1, 'Highest level', '🍔', 'levels', 1, 0, false, 'orderup_progress', 'passed', '{}', 'max', 1, 100,
   'The highest level you have passed.'),
  ('orderup', 'orders', 2, 'Orders packed', '🛍️', 'orders', 1, 0, false, 'orderup_sets', 'done', '{}', 'sum', 1, 1000000,
   'Every bag you have packed for a customer.'),

  ('showdown', 'bosses', 1, 'Bosses beaten', '👹', 'bosses', 1, 0, false, 'showdown_stats', 'bosses_beaten', '{}', 'max', 1, 100000,
   'Bosses you have helped your class beat.'),
  ('showdown', 'shields', 2, 'Shields given', '🛡️', 'shields', 1, 0, false, 'showdown_stats', 'shields', '{}', 'max', 1, 100000,
   'Shields you have put up for your class.'),
  ('showdown', 'revives', 3, 'Friends revived', '💚', 'revives', 1, 0, false, 'showdown_stats', 'revives', '{}', 'max', 1, 100000,
   'Classmates you have brought back into the fight.'),

  ('starweb', 'lit', 1, 'Skies lit', '✨', 'skies', 1, 0, false, 'starweb_progress', 'progress', array['lit'], 'max', 1, 100000,
   'Skies you have lit all the way up.'),
  ('starweb', 'stars', 2, 'Stars found', '⭐', 'stars', 1, 0, false, 'starweb_progress', 'progress', array['stars'], 'max', 1, 10000000,
   'All the stars you have found.'),

  ('toonflap', 'dash', 1, 'Longest Sky Dash', '🎈', 'walls', 1, 0, false, 'toonflap_dash_best', 'walls', '{}', 'max', 1, 100000,
   'The most walls you have got past in one Sky Dash.'),
  ('toonflap', 'garden', 2, 'Fastest Toon Garden', '⏱️', 'time', 1, 1, true, 'toonflap_progress', 'progress', array['levels', 'garden', 'best'], 'min', 10, 3600,
   'Your quickest flight through Toon Garden.'),
  ('toonflap', 'flights', 3, 'Flights finished', '🏁', 'flights', 1, 0, false, 'toonflap_progress', 'progress', array['levels', '*', 'finishes'], 'sum', 1, 100000,
   'Every level you have flown to the end of.'),

  ('trader', 'worth', 1, 'Richest trader', '💰', 'credits', 1, 0, false, 'trader_games', 'net_worth', '{}', 'max', 101, 1000000000,
   'What your ship, cargo and credits are worth.'),
  ('trader', 'pirates', 2, 'Pirates beaten', '🏴‍☠️', 'pirates', 1, 0, false, 'trader_games', 'game', array['stats', 'piratesBeaten'], 'max', 1, 1000000,
   'Pirates you have beaten in a fight.'),
  ('trader', 'jumps', 3, 'Star jumps', '🚀', 'jumps', 1, 0, false, 'trader_games', 'game', array['stats', 'jumps'], 'max', 1, 1000000,
   'Trips you have made between planets.');

-- The daily games for Years 1 to 3: days played, never how hard the maths is.
insert into public.game_measures (game, id, sort, label, emoji, unit, src_table, src_col, pick, low, high, about)
select g, 'days', 1, 'Days played', '📅', 'days', g || '_progress', 'days_done', 'max', 1, 5000, 'Days you have finished your goes.'
from unnest(array['beanstalk', 'hop', 'korora', 'lizard', 'parrot', 'pigeon', 'pipi', 'robin', 'swamphen', 'tui', 'weka']) g;

-- ---------------------------------------------------------------------------
-- 2. Trophies
-- ---------------------------------------------------------------------------

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('circuit-trophy', 'circuit', 'Golden Circuit Cup', 'Finish 20 different roads in Circuit Racer.', 'trophy', 'once', null, 501),
  ('glyph-trophy', 'glyph', 'Golden Idol Cup', 'Pass all 6 temples in Glyph Gates.', 'trophy', 'once', null, 502),
  ('kingdom-trophy', 'kingdom', 'Legendary Crown Cup', 'Finish a Legendary reign in Kingdom Keeper.', 'trophy', 'once', null, 503),
  ('orderup-trophy', 'orderup', 'Golden Burger Cup', 'Finish 25 rounds of orders in Order Up!', 'trophy', 'once', null, 504),
  ('starweb-trophy', 'starweb', 'Golden Star Cup', 'Light 20 skies in Star Web.', 'trophy', 'once', null, 505);

-- One small trigger for all five, on each game's own record. A trophy never stops a save.
create function public.older_game_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cup text := tg_argv[0];
  won boolean;
begin
  won := case cup
    when 'circuit-trophy' then (select count(*) >= 20 from public.circuit_progress p where p.player = new.player and p.finishes > 0)
    when 'glyph-trophy' then coalesce((to_jsonb(new) -> 'progress' ->> 'passed')::integer, 0) >= 6
    when 'kingdom-trophy' then to_jsonb(new) ->> 'status' = 'done' and to_jsonb(new) ->> 'rating' = 'legendary'
    when 'orderup-trophy' then (select count(*) >= 25 from public.orderup_sets s where s.player = new.player and s.finished_at is not null)
    when 'starweb-trophy' then coalesce((to_jsonb(new) -> 'progress' ->> 'lit')::integer, 0) >= 20
  end;
  if won and not exists (select 1 from public.trophies t where t.player = new.player and t.trophy = cup) then
    perform public.award_trophy(new.player, cup, '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'the trophy % failed (%)', cup, sqlstate;
  return null;
end;
$$;
revoke execute on function public.older_game_trophies() from public, anon, authenticated;

create trigger cup_when_saved after insert or update on public.circuit_progress
  for each row execute function public.older_game_trophies('circuit-trophy');
create trigger cup_when_saved after insert or update of progress on public.glyph_progress
  for each row execute function public.older_game_trophies('glyph-trophy');
create trigger cup_when_saved after insert or update of status, rating on public.kingdom_reigns
  for each row execute function public.older_game_trophies('kingdom-trophy');
create trigger cup_when_saved after update of finished_at on public.orderup_sets
  for each row when (new.finished_at is not null) execute function public.older_game_trophies('orderup-trophy');
create trigger cup_when_saved after insert or update of progress on public.starweb_progress
  for each row execute function public.older_game_trophies('starweb-trophy');

-- Pupils who have already done it get theirs now.
do $$
declare
  r record;
begin
  for r in
    select p.player, 'circuit-trophy' as cup from public.circuit_progress p where p.finishes > 0 group by p.player having count(*) >= 20
    union all select g.player, 'glyph-trophy' from public.glyph_progress g where (g.progress ->> 'passed')::integer >= 6
    union all select distinct k.player, 'kingdom-trophy' from public.kingdom_reigns k where k.status = 'done' and k.rating = 'legendary'
    union all select o.player, 'orderup-trophy' from public.orderup_sets o where o.finished_at is not null group by o.player having count(*) >= 25
    union all select s.player, 'starweb-trophy' from public.starweb_progress s where (s.progress ->> 'lit')::integer >= 20
  loop
    perform public.award_trophy(r.player, r.cup, '{}'::jsonb);
  end loop;
end;
$$;
