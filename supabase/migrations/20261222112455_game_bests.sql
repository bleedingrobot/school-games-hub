-- Best scores on every new game's board (James, 21 Dec 2026: "at the moment it just adds trophies, but usually there are also
-- other things to measure, longest run, most gold/points, fastest"). docs/LEADERBOARD-PLAN.md, docs/game-guide/11-leaderboards.md.
--
--   1. game_measures: one row per thing a game's board can rank, saying where each pupil's best already sits in the game's
--      own save. A new game adds its rows in its own migration; no code changes.
--   2. game_bests_board(game, measure, scope): the board for one of them. Same rules as every board: my school's pupils only,
--      no teachers, no hidden pupils, Whole school / My year / My class through board_pupils(). Never a maths result.
--
-- Nothing new is stored about a pupil: the board reads the saves as they are.

create table public.game_measures (
  game text not null references public.hub_games (id) on update cascade on delete cascade,
  id text not null check (id ~ '^[a-z0-9-]{1,24}$'),
  -- The first one opens with the board.
  sort integer not null,
  label text not null check (length(label) between 1 and 24),
  emoji text not null,
  -- 'time' (value x scale is seconds, shown m:ss) or the word after the number.
  unit text not null check (length(unit) between 1 and 12),
  scale numeric not null default 1 check (scale > 0),
  decimals integer not null default 0 check (decimals between 0 and 2),
  lower_is_better boolean not null default false,
  -- Where it is: the table (one or more rows per player), its column, and the keys to follow inside a jsonb or text column.
  -- '*' is every child. Text that holds JSON is opened on the way.
  src_table text not null check (src_table ~ '^[a-z][a-z0-9_]*$'),
  src_col text not null check (src_col ~ '^[a-z][a-z0-9_]*$'),
  path text[] not null default '{}',
  pick text not null check (pick in ('max', 'min', 'sum', 'count')),
  -- Believable limits for the saved number, before scale. Browsers write most saves, so anything outside is left off.
  low numeric not null,
  high numeric not null,
  about text not null,
  primary key (game, id),
  unique (game, sort),
  check (low <= high)
);
alter table public.game_measures enable row level security;
revoke all on public.game_measures from anon, authenticated;

-- Everything at the end of a path, opening text that holds JSON on the way.
create function public.board_values(j jsonb, path text[])
returns setof jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  body text;
begin
  if j is null then
    return;
  end if;
  if jsonb_typeof(j) = 'string' then
    body := j #>> '{}';
    if left(ltrim(body), 1) in ('{', '[') and pg_input_is_valid(body, 'jsonb') then
      j := body::jsonb;
    end if;
  end if;
  if cardinality(path) = 0 then
    return next j;
  elsif path[1] = '*' then
    if jsonb_typeof(j) = 'object' then
      return query select v.* from jsonb_each(j) e, public.board_values(e.value, path[2:]) v;
    elsif jsonb_typeof(j) = 'array' then
      return query select v.* from jsonb_array_elements(j) e(item), public.board_values(e.item, path[2:]) v;
    end if;
  elsif jsonb_typeof(j) = 'object' then
    return query select v.* from public.board_values(j -> path[1], path[2:]) v;
  end if;
end;
$$;

-- One pupil's number for a measure from the values found: null if there is nothing believable.
create function public.board_pick(vals jsonb[], pick text, low numeric, high numeric)
returns numeric
language sql
immutable
set search_path = ''
as $$
  with v as (
    select x.j, x.j #>> '{}' as body from unnest(vals) x(j)),
  n as (
    select v.body::numeric as num from v
    where jsonb_typeof(v.j) in ('number', 'string') and length(v.body) <= 40 and v.body ~ '^-?[0-9]+([.][0-9]+)?([eE][+-]?[0-9]{1,2})?$'),
  r as (
    select case board_pick.pick
      when 'max' then (select max(n.num) from n where n.num between low and high)
      when 'min' then (select min(n.num) from n where n.num between low and high)
      when 'sum' then (select sum(n.num) from n where n.num >= 0)
      else (select count(*) from v where v.j not in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb, '{}'::jsonb, '[]'::jsonb))
    end as num)
  select r.num from r where r.num between low and high
$$;

-- { measures: [{ id, label, emoji, unit, decimals, lower, about }], measure, rows: [{ place, name, avatar, value, is_me }] }: the top
-- 10 (ties share a place), then me if I'm further down. No measure given opens the game's first one; a game with none gives
-- empty lists.
create function public.game_bests_board(game text, measure text, scope text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m public.game_measures;
  list jsonb;
  found_rows jsonb;
begin
  perform public.require_school_user();
  select jsonb_agg(jsonb_build_object('id', g.id, 'label', g.label, 'emoji', g.emoji, 'unit', g.unit, 'decimals', g.decimals,
                                      'lower', g.lower_is_better, 'about', g.about) order by g.sort)
  into list from public.game_measures g where g.game = game_bests_board.game;
  if list is null then
    return jsonb_build_object('measures', '[]'::jsonb, 'measure', null, 'rows', '[]'::jsonb);
  end if;
  select * into m from public.game_measures g
  where g.game = game_bests_board.game and (game_bests_board.measure is null or g.id = game_bests_board.measure)
  order by g.sort limit 1;
  if m.id is null then
    raise exception 'That leaderboard doesn''t exist.' using errcode = '22023';
  end if;
  execute format($q$
    with pupils as materialized (select * from public.board_pupils($1)),
    scored as (
      select p.id, p.display_name, p.avatar,
             round(public.board_pick(array(
               select v.* from public.%I s, public.board_values(to_jsonb(s.%I), $2) v where s.player = p.id), $3, $4, $5) * $6, $7) as value
      from pupils p),
    ranked as (
      select r.*, rank() over (order by r.value * $8)::integer as place,
             row_number() over (order by r.value * $8, r.display_name)::integer as n
      from scored r where r.value is not null)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'value', r.value,
                                        'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()
  $q$, m.src_table, m.src_col)
  into found_rows
  using scope, m.path, m.pick, m.low, m.high, m.scale, m.decimals, case when m.lower_is_better then 1 else -1 end;
  return jsonb_build_object('measures', list, 'measure', m.id, 'rows', coalesce(found_rows, '[]'::jsonb));
end;
$$;

revoke execute on function public.board_values(jsonb, text[]), public.board_pick(jsonb[], text, numeric, numeric),
  public.game_bests_board(text, text, text) from public, anon, authenticated;
grant execute on function public.game_bests_board(text, text, text) to authenticated;

insert into public.game_measures
  (game, id, sort, label, emoji, unit, scale, decimals, lower_is_better, src_table, src_col, path, pick, low, high, about)
values
  ('cinderwatch', 'monsters', 1, 'Monsters beaten', '💥', 'monsters', 1, 0, false, 'cinderwatch_saves', 'progress', array['slain'], 'max', 1, 1000000,
   'All the monsters you have ever beaten.'),
  ('cinderwatch', 'lands', 2, 'Lands won', '🏔️', 'lands', 1, 0, false, 'cinderwatch_saves', 'progress', array['lands', '*', 'wins'], 'count', 1, 20,
   'How many different lands you have saved.'),
  ('cinderwatch', 'flawless', 3, 'Perfect defences', '🔥', 'wins', 1, 0, false, 'cinderwatch_saves', 'progress', array['flawless'], 'max', 1, 100000,
   'Battles you won without losing one flame.'),
  ('brawl', 'combo', 1, 'Biggest combo', '⚡', 'hits', 1, 0, false, 'brawl_saves', 'progress', array['bestCombo'], 'max', 2, 200,
   'The most hits you landed in one combo.'),
  ('brawl', 'rivals', 2, 'Rivals beaten', '🥊', 'rivals', 1, 0, false, 'brawl_saves', 'progress', array['rivals', '*', 'wins'], 'count', 1, 12,
   'How many different rivals you have beaten.'),
  ('brawl', 'wins', 3, 'Fights won', '🏆', 'wins', 1, 0, false, 'brawl_saves', 'progress', array['wins'], 'max', 1, 100000,
   'All the fights you have won.'),
  ('brawl', 'flawless', 4, 'Perfect rounds', '🛡️', 'rounds', 1, 0, false, 'brawl_saves', 'progress', array['flawless'], 'max', 1, 100000,
   'Rounds you won without getting hurt at all.'),
  ('cozy', 'biggest-fish', 1, 'Biggest fish', '🐟', 'kg', 1, 2, false, 'cozy_saves', 'island', array['fishBest', '*'], 'max', 0.05, 100,
   'The heaviest fish you have ever caught.'),
  ('cozy', 'fish-kinds', 2, 'Kinds of fish', '🎣', 'kinds', 1, 0, false, 'cozy_saves', 'island', array['fishBest', '*'], 'count', 1, 100,
   'How many different sorts of fish you have caught.'),
  ('cozy', 'perfect-dishes', 3, '3-star dishes', '🍲', 'dishes', 1, 0, false, 'cozy_saves', 'island', array['p.perfect_dishes'], 'max', 1, 100000,
   'Dishes you cooked well enough to get three stars.'),
  ('deepglow', 'floor1-time', 1, 'Fastest floor 1', '⏱️', 'time', 1.0/30, 1, true, 'deepglow_saves', 'progress', array['floors', '1', 'bestSteps'], 'min', 150, 18000,
   'Your quickest clear of Mossglow Caves, the first floor.'),
  ('deepglow', 'run-gems', 2, 'Most gems in a run', '💎', 'gems', 1, 0, false, 'deepglow_saves', 'progress', array['floors', '*', 'bestGems'], 'max', 1, 100000,
   'The most gems you picked up in one go.'),
  ('deepglow', 'floors', 3, 'Floors cleared', '🕯️', 'floors', 1, 0, false, 'deepglow_saves', 'progress', array['floors', '*', 'clears'], 'count', 1, 24,
   'How many different floors you have cleared.'),
  ('deepglow', 'popped', 4, 'Gloomlings popped', '🫧', 'popped', 1, 0, false, 'deepglow_saves', 'progress', array['popped'], 'max', 1, 10000000,
   'All the Gloomlings you have ever popped.'),
  ('reel', 'biggest-fish', 1, 'Biggest catch', '🐟', 'kg', 0.001, 2, false, 'reel_saves', 'progress', array['log', '*', 'bestG'], 'max', 10, 200000,
   'The heaviest thing you have ever reeled in.'),
  ('reel', 'fish', 2, 'Fish caught', '🎣', 'fish', 1, 0, false, 'reel_saves', 'progress', array['fish'], 'max', 1, 1000000,
   'All the fish you have ever caught.'),
  ('reel', 'kinds', 3, 'Catch book', '📖', 'kinds', 1, 0, false, 'reel_saves', 'progress', array['log', '*', 'n'], 'count', 1, 100,
   'How many different things are in your catch book.'),
  ('reel', 'coins', 4, 'Coins earned', '🪙', 'coins', 1, 0, false, 'reel_saves', 'progress', array['coinsTotal'], 'max', 1, 10000000,
   'All the coins your fishing has ever earned.'),
  ('hollow', 'harvest', 1, 'Crops harvested', '🌽', 'crops', 1, 0, false, 'hollow_farms', 'data', array['farm', 'harvested'], 'max', 1, 10000000,
   'All the crops you have ever picked.'),
  ('hollow', 'orders', 2, 'Orders filled', '📦', 'orders', 1, 0, false, 'hollow_farms', 'data', array['farm', 'ordersDone'], 'max', 1, 100000,
   'Orders you have filled for the townsfolk.'),
  ('hollow', 'level', 3, 'Farm level', '🚜', 'level', 1, 0, false, 'hollow_farms', 'data', array['farm', 'best'], 'max', 2, 20,
   'The highest level your farm has reached.'),
  ('boostball', 'goals', 1, 'Goals scored', '⚽', 'goals', 1, 0, false, 'boostball_saves', 'progress', array['goals'], 'max', 1, 1000000,
   'All the goals you have ever scored.'),
  ('boostball', 'big-win', 2, 'Biggest win', '🚀', 'goals', 1, 0, false, 'boostball_saves', 'progress', array['bestWinBy'], 'max', 1, 30,
   'The most goals you have won a match by.'),
  ('boostball', 'hattricks', 3, 'Hat-trick matches', '🎩', 'matches', 1, 0, false, 'boostball_saves', 'progress', array['hattricks'], 'max', 1, 100000,
   'Matches where you scored three or more goals.'),
  ('boostball', 'wins', 4, 'Matches won', '🏆', 'wins', 1, 0, false, 'boostball_saves', 'progress', array['wins'], 'max', 1, 100000,
   'All the matches you have won.'),
  ('tinytown', 'biggest-town', 1, 'Biggest town', '🏘️', 'pieces', 1, 0, false, 'tinytown_saves', 'progress', array['piecesBest'], 'max', 1, 20000,
   'The most pieces one of your towns has had.'),
  ('tinytown', 'islands', 2, 'Islands opened', '🏝️', 'islands', 1, 0, false, 'tinytown_saves', 'progress', array['maps'], 'max', 2, 5,
   'How many islands you have opened to build on.'),
  ('snack', 'suburb-time', 1, 'Fastest Sunny Suburb', '⏱️', 'time', 1, 1, true, 'snack_saves', 'hole', array['text', 'tour', 'bestClear', 'suburb'], 'min', 20, 36000,
   'Your quickest time to gobble up all of Sunny Suburb on the Tour.'),
  ('snack', 'combo', 2, 'Biggest combo', '🔥', 'combo', 1, 0, false, 'snack_saves', 'hole', array['text', 'stats', 'bestCombo'], 'max', 2, 100000,
   'The longest combo you have made in one go.'),
  ('snack', 'total', 3, 'Most eaten', '🕳️', 'things', 1, 0, false, 'snack_saves', 'hole', array['text', 'stats', 'totalEaten'], 'max', 1, 1000000000,
   'All the things you have ever swallowed.'),
  ('snack', 'size', 4, 'Biggest hole', '📏', 'size', 1, 0, false, 'snack_saves', 'hole', array['text', 'stats', 'bestLevel'], 'max', 2, 500,
   'The biggest size you have grown to in one round.'),
  ('spout', 'suburb-time', 1, 'Fastest Sunny Suburb', '⏱️', 'time', 1, 1, true, 'spout_saves', 'town', array['text', 'tour', 'bestClear', 'suburb'], 'min', 20, 36000,
   'Your quickest time to build all of Sunny Suburb on the Tour.'),
  ('spout', 'combo', 2, 'Biggest combo', '🔥', 'combo', 1, 0, false, 'spout_saves', 'town', array['text', 'stats', 'bestCombo'], 'max', 2, 100000,
   'The longest combo you have made in one go.'),
  ('spout', 'total', 3, 'Most built', '🏗️', 'things', 1, 0, false, 'spout_saves', 'town', array['text', 'stats', 'totalEaten'], 'max', 1, 1000000000,
   'All the things you have ever built.'),
  ('spout', 'size', 4, 'Biggest size', '📏', 'size', 1, 0, false, 'spout_saves', 'town', array['text', 'stats', 'bestLevel'], 'max', 2, 500,
   'The biggest size you have grown to in one round.'),
  ('citty', 'monsters', 1, 'Monsters beaten', '👾', 'monsters', 1, 0, false, 'citty_saves', 'story', array['beatenEver'], 'max', 1, 99999,
   'All the monsters you have ever beaten.'),
  ('citty', 'outfits', 2, 'Looks collected', '🎀', 'looks', 1, 0, false, 'citty_saves', 'story', array['owned', '*'], 'count', 1, 200,
   'How many outfit pieces you have collected.'),
  ('citty', 'spells', 3, 'Spells learned', '✨', 'spells', 1, 0, false, 'citty_saves', 'story', array['known', '*'], 'count', 1, 6,
   'How many spells you have learned from the shopkeepers.'),
  ('klepto', 'stars', 1, 'Mansion stars', '⭐', 'stars', 1, 0, false, 'klepto_saves', 'stash', array['text', 'best', '*', 'stars'], 'sum', 1, 60,
   'All the stars you have won in the mansions.'),
  ('klepto', 'mansion-1', 2, 'Fastest mansion 1', '⏱️', 'time', 1, 0, true, 'klepto_saves', 'stash', array['text', 'best', '1', 'seconds'], 'min', 1, 600,
   'Your quickest escape from the first mansion.'),
  ('klepto', 'escapes', 3, 'Great escapes', '🐾', 'escapes', 1, 0, false, 'klepto_saves', 'stash', array['text', 'escapes'], 'max', 1, 100000,
   'How many times you have escaped with your cat.'),
  ('klepto', 'night', 4, 'Highest night heist', '🌙', 'nights', 1, 0, false, 'klepto_saves', 'stash', array['text', 'nights'], 'max', 1, 5000,
   'The biggest night heist you have finished.'),
  ('hearthlight', 'earned', 1, 'Coins earned', '🪙', 'coins', 1, 0, false, 'hearthlight_saves', 'save', array['stats', 'earned'], 'max', 1, 10000000,
   'All the coins you have ever earned in the valley.'),
  ('hearthlight', 'fish', 2, 'Fish caught', '🎣', 'fish', 1, 0, false, 'hearthlight_saves', 'save', array['stats', 'fish'], 'max', 1, 100000,
   'All the fish you have caught.'),
  ('hearthlight', 'found', 3, 'Things discovered', '📔', 'things', 1, 0, false, 'hearthlight_saves', 'save', array['collection', '*'], 'count', 1, 1000,
   'How many different things are in your collection book.'),
  ('hearthlight', 'crops', 4, 'Crops picked', '🥕', 'crops', 1, 0, false, 'hearthlight_saves', 'save', array['stats', 'crops'], 'max', 1, 100000,
   'All the crops you have picked from your garden.'),
  ('falcon', 'popped', 1, 'Robots popped', '💥', 'robots', 1, 0, false, 'falcon_saves', 'progress', array['popped'], 'max', 1, 5000000,
   'All the swarm robots you have popped.'),
  ('falcon', 'endless', 2, 'Longest endless flight', '🦅', 'time', 1, 0, false, 'falcon_saves', 'progress', array['modes', 'endless', 'best'], 'max', 1, 600,
   'Your longest flight in Endless Skies.'),
  ('falcon', 'boss-rush', 3, 'Fastest boss rush', '⏱️', 'time', 1.0/60, 1, true, 'falcon_saves', 'progress', array['modes', 'rush', 'best'], 'min', 600, 36300,
   'Your quickest time to beat all ten bosses.'),
  ('falcon', 'waves', 4, 'Waves cleared', '🌊', 'waves', 1, 0, false, 'falcon_saves', 'progress', array['waves', '*', 'clears'], 'count', 1, 40,
   'How many different waves you have cleared.'),
  ('boat', 'storm', 1, 'Best storm score', '⛈️', 'points', 1, 0, false, 'boat_saves', 'stash', array['text', 'best'], 'max', 1, 10000000,
   'Your top score in one Storm run.'),
  ('boat', 'longest', 2, 'Longest sail', '⛵', 'time', 1, 0, false, 'boat_saves', 'stash', array['text', 'longest'], 'max', 1, 36000,
   'The longest you have kept your boat afloat.'),
  ('boat', 'stars', 3, 'Voyage stars', '⭐', 'stars', 1, 0, false, 'boat_saves', 'stash', array['text', 'voyages', '*', 'stars'], 'sum', 1, 45,
   'All the stars you have won on voyages.'),
  ('salvage', 'deepest', 1, 'Deepest dive', '🤿', 'm', 1, 0, false, 'salvage_saves', 'stash', array['text', 'record', 'deepest'], 'max', 1, 1000,
   'The deepest your submarine has ever been.'),
  ('salvage', 'earned', 2, 'Treasure money', '💰', 'credits', 1, 0, false, 'salvage_saves', 'stash', array['text', 'record', 'earned'], 'max', 1, 10000000,
   'All the money your finds have ever sold for.'),
  ('salvage', 'finds', 3, 'Treasures salvaged', '⚓', 'finds', 1, 0, false, 'salvage_saves', 'stash', array['text', 'record', 'finds'], 'max', 1, 100000,
   'How many finds you have brought up and sold.'),
  ('squirm', 'stars', 1, 'Garden stars', '⭐', 'stars', 1, 0, false, 'squirm_saves', 'stash', array['text', 'squirm-progress', 'stars', '*'], 'sum', 1, 2000,
   'All the stars you have won in the garden.'),
  ('squirm', 'streak', 2, 'Best endless streak', '🔥', 'patches', 1, 0, false, 'squirm_saves', 'stash', array['text', 'squirm-progress', 'endless', '*', 'best'], 'max', 1, 10000,
   'The most endless patches you have solved in a row.'),
  ('squirm', 'patches', 3, 'Patches grown', '🌱', 'patches', 1, 0, false, 'squirm_saves', 'stash', array['text', 'squirm-progress', 'best', '*'], 'count', 1, 1000,
   'How many garden patches you have solved.'),
  ('squirm', 'meadow', 4, 'Endless patches', '🌾', 'patches', 1, 0, false, 'squirm_saves', 'stash', array['text', 'squirm-progress', 'endless', '*', 'cleared'], 'sum', 1, 100000,
   'All the endless patches you have solved.'),
  ('thrill', 'guests', 1, 'Most park guests', '🎢', 'guests', 1, 0, false, 'thrill_saves', 'progress', array['guestsBest'], 'max', 1, 100000,
   'The most visitors you have had in one park.'),
  ('thrill', 'rides', 2, 'Most rides', '🎡', 'rides', 1, 0, false, 'thrill_saves', 'progress', array['ridesBest'], 'max', 1, 2000,
   'The most rides you have built in one park.'),
  ('thrill', 'rating', 3, 'Best park rating', '🌟', 'points', 1, 0, false, 'thrill_saves', 'progress', array['ratingBest'], 'max', 1, 1000,
   'The highest rating one of your parks has reached.'),
  ('thrill', 'wins', 4, 'Scenarios won', '🏁', 'parks', 1, 0, false, 'thrill_saves', 'progress', array['wins', '*'], 'count', 1, 60,
   'How many park challenges you have won.'),
  ('merry', 'bone-rush', 1, 'Best Bone Rush', '🦴', 'bones', 1, 0, false, 'merry_saves', 'stash', array['text', 'merry.records.v1', 'bests', '*', 'bones', 'score'], 'max', 1, 500,
   'The most bones you have grabbed in one Bone Rush.'),
  ('merry', 'dog-stars', 2, 'Dog stars', '⭐', 'stars', 1, 0, false, 'merry_saves', 'stash', array['text', 'merry.progress.v1', 'xp'], 'max', 1, 10000000,
   'All the stars your dog has ever earned.'),
  ('merry', 'treasures', 3, 'Treasures dug up', '💎', 'finds', 1, 0, false, 'merry_saves', 'stash', array['text', 'merry.progress.v1', 'stats', 'treasures'], 'max', 1, 100000,
   'How many buried treasures you have dug up.'),
  ('merry', 'pigeons', 4, 'Pigeons scared', '🐦', 'pigeons', 1, 0, false, 'merry_saves', 'stash', array['text', 'merry.progress.v1', 'stats', 'pigeons'], 'max', 1, 1000000,
   'All the pigeons you have sent flapping.'),
  ('catduck', 'best', 1, 'Best score', '🎯', 'points', 1, 0, false, 'catduck_saves', 'stash', array['text', 'catduck-best'], 'max', 1, 100000000,
   'Your top score in one game of pinball.'),
  ('catduck', 'levels', 2, 'Levels cleared', '🏓', 'levels', 1, 0, false, 'catduck_levels', 'cleared', '{}', 'sum', 1, 60,
   'Levels you have beaten on all the pinball tables.'),
  ('catduck', 'endless', 3, 'Best endless score', '♾️', 'points', 1, 0, false, 'catduck_saves', 'stash', array['text', 'catduck-endless', '*'], 'max', 1, 100000000,
   'Your top score in endless mode on any table.'),
  ('golf', 'best-round', 1, 'Best round', '⛳', 'strokes', 1, 0, true, 'golf_saves', 'stash', array['text', 'record', 'best'], 'min', 9, 300,
   'Your fewest putts for all nine holes. Lower is better!'),
  ('golf', 'aces', 2, 'Holes in one', '🕳️', 'aces', 1, 0, false, 'golf_saves', 'stash', array['text', 'record', 'aces'], 'max', 1, 100000,
   'How many times you sank the ball in one putt.'),
  ('golf', 'rounds', 3, 'Rounds finished', '🏌️', 'rounds', 1, 0, false, 'golf_saves', 'rounds', '{}', 'sum', 1, 100000,
   'How many full rounds of golf you have played.'),
  ('hockey', 'rally', 1, 'Longest rally', '🏓', 'hits', 1, 0, false, 'hockey_saves', 'stash', array['text', 'atelier-ah-best', '*', 'rally'], 'max', 1, 5000,
   'The most hits in one rally, in a match you won.'),
  ('hockey', 'speed', 2, 'Fastest puck', '💨', 'km/h', 1, 0, false, 'hockey_saves', 'stash', array['text', 'atelier-ah-best', '*', 'speed'], 'max', 1, 300,
   'The fastest puck in a match you won.'),
  ('hockey', 'top-wins', 3, 'Top rival wins', '🏆', 'wins', 1, 0, false, 'hockey_saves', 'stash', array['text', 'atelier-ah-record', 'ai2', 'w'], 'max', 1, 100000,
   'Matches won against the toughest computer rival.'),
  ('whisker', 'score', 1, 'Best score', '🧀', 'points', 1, 0, false, 'whisker_saves', 'stash', array['text', 'whisker-progress', 'best'], 'max', 1, 10000000,
   'Your highest score in one game.'),
  ('whisker', 'cleared', 2, 'Levels cleared', '🐭', 'levels', 1, 0, false, 'whisker_saves', 'stash', array['text', 'whisker-progress', 'cleared'], 'max', 1, 100000,
   'How many times you have cleared a level.'),
  ('attic', 'combo', 1, 'Biggest combo', '🔥', 'in a row', 1, 0, false, 'attic_saves', 'stash', array['text', 'attic-save-v1', 'bestCombo'], 'max', 2, 500,
   'The most things found quickly one after another.'),
  ('attic', 'stars', 2, 'Stars', '⭐', 'stars', 1, 0, false, 'attic_saves', 'stash', array['text', 'attic-save-v1', 'stars', '*'], 'sum', 1, 300000,
   'All the stars you have won in the rooms.'),
  ('attic', 'mice', 3, 'Golden mice', '🐭', 'mice', 1, 0, false, 'attic_saves', 'stash', array['text', 'attic-save-v1', 'mice', '*'], 'count', 1, 100000,
   'Golden mice you have spotted.'),
  ('pulsegrid', 'score', 1, 'Total song score', '🎵', 'points', 1, 0, false, 'pulsegrid_saves', 'stash', array['text', 'scores', '*', 'score'], 'sum', 1, 16000000,
   'Your best score on every song and level, added up.'),
  ('pulsegrid', 'combo', 2, 'Biggest combo', '🔥', 'notes', 1, 0, false, 'pulsegrid_saves', 'stash', array['text', 'scores', '*', 'maxCombo'], 'max', 1, 10000,
   'The most notes hit in a row in one of your best songs.'),
  ('pulsegrid', 'full-combo', 3, 'Full combo songs', '💎', 'songs', 1, 0, false, 'pulsegrid_saves', 'stash', array['text', 'scores', '*', 'fullCombo'], 'count', 1, 16,
   'Songs where your best run missed no notes.'),
  ('blocky', 'survive', 1, 'Longest survival', '⏱️', 'time', 1, 0, false, 'blocky_saves', 'stash', array['text', 'blocky-survivors.best', '*'], 'max', 1, 36000,
   'Your longest time alive in one run.'),
  ('blocky', 'all-heroes', 2, 'All heroes time', '🦸', 'time', 1, 0, false, 'blocky_saves', 'stash', array['text', 'blocky-survivors.best', '*'], 'sum', 1, 360000,
   'Your best survival time with each hero, added up.'),
  ('menagerie', 'tower', 1, 'Tallest tower', '🗼', 'animals', 1, 0, false, 'menagerie_saves', 'best', '{}', 'max', 1, 200,
   'The most animals you have stacked in one tower.'),
  ('menagerie', 'runs', 2, 'Towers built', '🐘', 'towers', 1, 0, false, 'menagerie_saves', 'runs', '{}', 'max', 1, 100000,
   'How many towers you have built.'),
  ('cranky', 'score', 1, 'Total best score', '🎯', 'points', 1, 0, false, 'cranky_saves', 'stash', array['text', 'cranky-save', 'best', '*'], 'sum', 1, 20000000,
   'Your best score on every level, added up.'),
  ('cranky', 'bonked', 2, 'Raccoons bonked', '🦝', 'raccoons', 1, 0, false, 'cranky_saves', 'stash', array['text', 'cranky-save', 'bonked'], 'max', 1, 1000000,
   'All the raccoons your hens have knocked out.'),
  ('cranky', 'stars', 3, 'Stars', '⭐', 'stars', 1, 0, false, 'cranky_saves', 'stash', array['text', 'cranky-save', 'stars', '*'], 'sum', 1, 54,
   'All the stars you have won on the levels.'),
  ('halfpipe', 'pipe', 1, 'Best halfpipe score', '🛹', 'points', 1, 0, false, 'halfpipe_saves', 'stash', array['text', 'halfpipe-best'], 'max', 1, 1000000,
   'Your best score in one go on the halfpipe.'),
  ('halfpipe', 'air', 2, 'Biggest air', '🚀', 'm', 1, 1, false, 'halfpipe_saves', 'stash', array['text', 'halfpipe-air'], 'max', 0.1, 30,
   'The highest you have flown.'),
  ('halfpipe', 'street', 3, 'Best street score', '🛣️', 'points', 1, 0, false, 'halfpipe_saves', 'stash', array['text', 'halfpipe-best-street'], 'max', 1, 1000000,
   'Your best score in one go at the street park.'),
  ('halfpipe', 'bmx', 4, 'Best BMX score', '🚲', 'points', 1, 0, false, 'halfpipe_saves', 'stash', array['text', 'halfpipe-best-bmx'], 'max', 1, 1000000,
   'Your best score in one go at the BMX park.'),
  ('moon', 'softest', 1, 'Softest landing', '🪶', 'm/s', 1, 2, true, 'moon_saves', 'stash', array['text', 'g499:moon-touchdown:progress', 'softest'], 'min', 0.01, 2,
   'Your gentlest touchdown, flown without Help. Lower is better.'),
  ('moon', 'stars', 2, 'Landing stars', '⭐', 'stars', 1, 0, false, 'moon_saves', 'stash', array['text', 'g499:moon-touchdown:progress', 'best', '*'], 'sum', 1, 21,
   'Your best stars at every landing site, added up.'),
  ('moon', 'landings', 3, 'Soft landings', '🌙', 'landings', 1, 0, false, 'moon_saves', 'stash', array['text', 'g499:moon-touchdown:progress', 'landings'], 'max', 1, 100000,
   'How many soft landings you have made.'),
  ('quimble', 'hats', 1, 'Most hats', '🎩', 'hats', 1, 0, false, 'quimble_saves', 'stash', array['text', 'quimble-save', 'best'], 'max', 1, 500,
   'The most hats you had when the bell rang.'),
  ('quimble', 'knocked', 2, 'Hats knocked off', '💥', 'hats', 1, 0, false, 'quimble_saves', 'stash', array['text', 'quimble-save', 'knocked'], 'max', 1, 1000000,
   'All the hats you have knocked off other players.'),
  ('quimble', 'wins', 3, 'Rounds won', '🏆', 'wins', 1, 0, false, 'quimble_saves', 'stash', array['text', 'quimble-save', 'wins'], 'max', 1, 100000,
   'How many rounds you have won.'),
  ('fruit', 'levels', 1, 'Levels won', '🏆', 'levels', 1, 0, false, 'fruit_saves', 'stash', array['text', 'fsp-levels', 'won', '*'], 'count', 1, 30,
   'How many fruit levels you have won.'),
  ('fruit', 'sliced', 2, 'Fruit sliced', '🍉', 'fruit', 1, 0, false, 'fruit_saves', 'stash', array['text', 'fsp-totals', 'sliced'], 'max', 1, 1000000,
   'Every piece of fruit you have ever sliced.'),
  ('fruit', 'score', 3, 'Best round score', '🎯', 'points', 1, 0, false, 'fruit_saves', 'stash', array['text', 'fsp-best', '*'], 'max', 1, 5000,
   'The most points you have scored in one round.'),
  ('doodle', 'stars', 1, 'Stars earned', '⭐', 'stars', 1, 0, false, 'doodle_saves', 'stash', array['text', 'save', 'best', '*', 'stars'], 'sum', 1, 45,
   'Stars won on all the courses.'),
  ('doodle', 'courses', 2, 'Courses finished', '🏁', 'courses', 1, 0, false, 'doodle_saves', 'stash', array['text', 'save', 'best', '*'], 'count', 1, 15,
   'How many courses your drawings have finished.'),
  ('doodle', 'sunday-lane', 3, 'Fastest Sunday Lane', '⏱️', 'time', 1, 1, true, 'doodle_saves', 'stash', array['text', 'save', 'best', 'sunday-lane', 'time'], 'min', 1, 600,
   'Your quickest drive on the first course, Sunday Lane.'),
  ('snowdrift', 'peaks', 1, 'Fastest Frosty Peaks', '🏔️', 'time', 1, 1, true, 'snowdrift_saves', 'stash', array['text', 'snowdrift-save', 'parkourBest'], 'min', 10, 900,
   'Your quickest climb to the top of Frosty Peaks.'),
  ('snowdrift', 'blitz', 2, 'Snowball Blitz best', '❄️', 'hits', 1, 0, false, 'snowdrift_saves', 'stash', array['text', 'snowdrift-save', 'blitzBest'], 'max', 1, 300,
   'The most hits in one 30 second snowball round.'),
  ('snowdrift', 'big-fish', 3, 'Biggest catch', '🐠', 'kg', 1, 2, false, 'snowdrift_saves', 'stash', array['text', 'snowdrift-save', 'catches', '*', 'best'], 'max', 0.01, 14,
   'The heaviest thing you have fished out.'),
  ('snowdrift', 'fish', 4, 'Catches', '🎣', 'caught', 1, 0, false, 'snowdrift_saves', 'stash', array['text', 'snowdrift-save', 'catches', '*', 'total'], 'sum', 1, 100000,
   'Everything you have ever caught with your rod.'),
  ('crayon', 'stars', 1, 'Stars earned', '⭐', 'stars', 1, 0, false, 'crayon_saves', 'stash', array['text', 'save', 'cc-progress', '*'], 'sum', 1, 300,
   'Stars won on all the levels.'),
  ('crayon', 'aces', 2, 'Three star levels', '🌟', 'levels', 1, 0, false, 'crayon_saves', 'stash', array['text', 'save', 'cc-aces'], 'max', 1, 100,
   'Levels solved with all three stars.'),
  ('crayon', 'levels', 3, 'Levels solved', '🖍️', 'levels', 1, 0, false, 'crayon_saves', 'stash', array['text', 'save', 'cc-progress', '*'], 'count', 1, 100,
   'How many crayon puzzles you have solved.'),
  ('rugby', 'longest', 1, 'Longest goal', '🚀', 'm', 1, 1, false, 'rugby_saves', 'stash', array['text', 'rgk.scores', 'data', 'totals', 'longest'], 'max', 5, 45,
   'Your furthest kick that went over the posts.'),
  ('rugby', 'streak', 2, 'Goals in a row', '🔥', 'goals', 1, 0, false, 'rugby_saves', 'stash', array['text', 'rgk.scores', 'data', '*', 'bestStreak'], 'max', 1, 1000,
   'The most goals kicked without a miss.'),
  ('rugby', 'goals', 3, 'Goals kicked', '🏉', 'goals', 1, 0, false, 'rugby_saves', 'stash', array['text', 'rgk.scores', 'data', 'totals', 'goals'], 'max', 1, 1000000,
   'Every goal you have kicked in matches.'),
  ('rugby', 'points', 4, 'Best match score', '🎯', 'points', 1, 0, false, 'rugby_saves', 'stash', array['text', 'rgk.scores', 'data', '*', 'bestPoints'], 'max', 1, 20,
   'The most points in one ten kick match.'),
  ('match', 'score', 1, 'Best score', '🎵', 'points', 1, 0, false, 'match_saves', 'stash', array['text', 'musicalMatchSaga', 'highScore'], 'max', 1, 10000000,
   'The most points in one game.'),
  ('match', 'level', 2, 'Highest level', '🏆', 'levels', 1, 0, false, 'match_saves', 'stash', array['text', 'musicalMatchSaga', 'highestLevel'], 'max', 1, 20,
   'The furthest level you have won.'),
  ('match', 'combo', 3, 'Biggest combo', '💥', 'combo', 1, 0, false, 'match_saves', 'stash', array['text', 'musicalMatchSaga', 'bestCombo'], 'max', 2, 100,
   'Your biggest chain of matches.'),
  ('rails', 'passengers', 1, 'Passengers carried', '🚂', 'riders', 1, 0, false, 'rails_saves', 'stash', array['text', 'rail-builder:save', 'delivered'], 'max', 1, 10000000,
   'Everyone your trains have carried.'),
  ('rails', 'stations', 2, 'Stations built', '🚉', 'stations', 1, 0, false, 'rails_saves', 'stash', array['text', 'rail-builder:save', 'stations'], 'max', 2, 2000,
   'How big your railway has grown.'),
  ('rails', 'goals', 3, 'Railway goals', '🎯', 'goals', 1, 0, false, 'rails_saves', 'stash', array['text', 'rail-builder:save', 'goals'], 'max', 1, 1000,
   'Railway goals you have finished.'),
  ('safari', 'hard', 1, 'Fastest hard puzzle', '⏱️', 'time', 1, 1, true, 'safari_saves', 'stash', array['text', 'safari-save', 'fast', 'hard'], 'min', 8, 3600,
   'Your quickest Hard jigsaw without the Helper.'),
  ('safari', 'stars', 2, 'Animal stars', '⭐', 'stars', 1, 0, false, 'safari_saves', 'stash', array['text', 'safari-save', 'stars', '*', '*'], 'count', 1, 300,
   'One star for each animal at each level.'),
  ('safari', 'puzzles', 3, 'Puzzles finished', '🧩', 'puzzles', 1, 0, false, 'safari_saves', 'stash', array['text', 'safari-save', 'done'], 'max', 1, 100000,
   'Every jigsaw you have finished.'),
  ('safari', 'easy', 4, 'Fastest easy puzzle', '⚡', 'time', 1, 1, true, 'safari_saves', 'stash', array['text', 'safari-save', 'fast', 'easy'], 'min', 2, 3600,
   'Your quickest Easy jigsaw without the Helper.'),
  ('discdogs', 'wins', 1, 'Matches won', '🏆', 'wins', 1, 0, false, 'discdogs_saves', 'stash', array['text', 'zoomies', 'totals', 'wins'], 'max', 1, 100000,
   'Matches your dogs have won.'),
  ('discdogs', 'points', 2, 'Points scored', '🥏', 'points', 1, 0, false, 'discdogs_saves', 'stash', array['text', 'zoomies', 'totals', 'points'], 'max', 1, 300000,
   'Every point your dogs have ever scored.'),
  ('discdogs', 'paws', 3, 'Paws earned', '🐾', 'paws', 1, 0, false, 'discdogs_saves', 'stash', array['text', 'zoomies', 'paws', '*', '*'], 'sum', 1, 100,
   'Paws for your best win over each cat team.'),
  ('discdogs', 'cups', 4, 'Cups won', '🥇', 'cups', 1, 0, false, 'discdogs_saves', 'stash', array['text', 'zoomies', 'trophies', '*'], 'sum', 1, 100000,
   'Cups your dogs have taken home.'),
  ('hotair', 'longest', 1, 'Longest flight', '🎈', 'm', 1, 0, false, 'hotair_saves', 'stash', array['text', 'hotair.progress.v2', 'longest'], 'max', 1, 200000,
   'The furthest you have flown and landed safely.'),
  ('hotair', 'score', 2, 'Best flight score', '🎯', 'points', 1, 0, false, 'hotair_saves', 'stash', array['text', 'hotair.progress.v2', 'records', '*', 'score'], 'max', 1, 400000,
   'Your best flight: distance, plus more for a soft landing.'),
  ('hotair', 'flown', 3, 'Distance flown', '🗺️', 'm', 1, 0, false, 'hotair_saves', 'stash', array['text', 'hotair.progress.v2', 'flown'], 'max', 1, 100000000,
   'All your safe flights added together.'),
  ('hotair', 'perfect', 4, 'Perfect landings', '🪶', 'landings', 1, 0, false, 'hotair_saves', 'stash', array['text', 'hotair.progress.v2', 'perfect'], 'max', 1, 100000,
   'Super soft landings after a real flight.'),
  ('plane', 'flight', 1, 'Longest flight', '✈️', 'm', 1, 1, false, 'plane_saves', 'stash', array['text', 'save', 'best'], 'max', 1, 100000,
   'How far your best paper plane has flown.'),
  ('tanks', 'kills', 1, 'Tanks beaten', '💥', 'tanks', 1, 0, false, 'tanks_saves', 'stash', array['text', 'tanks.save.v1', 'totalKills'], 'max', 1, 1000000,
   'All the enemy tanks you have ever beaten.'),
  ('tanks', 'stage1', 2, 'Fastest Stage 1', '⏱️', 'time', 1, 1, true, 'tanks_saves', 'stash', array['text', 'tanks.save.v1', 'stage1Best'], 'min', 5, 3600,
   'Your quickest win on the very first stage.'),
  ('tanks', 'stars', 3, 'Stage stars', '⭐', 'stars', 1, 0, false, 'tanks_saves', 'stash', array['text', 'tanks.save.v1', 'stars', '*'], 'sum', 1, 150,
   'Stars collected across all 50 stages.'),
  ('parkour', 'climb', 1, 'Highest Turbo climb', '🚀', 'm', 1, 0, false, 'parkour_saves', 'stash', array['text', 'parkour.save', 'topClimb'], 'max', 1, 3000,
   'The highest you have climbed in Turbo Mode.'),
  ('parkour', 'levels', 2, 'Levels cleared', '🏁', 'levels', 1, 0, false, 'parkour_saves', 'stash', array['text', 'parkour.save', 'completed', '*'], 'count', 1, 100000,
   'How many different levels you have finished.'),
  ('parkour', 'moon-time', 3, 'Fastest Moon run', '🌙', 'time', 1, 1, true, 'parkour_saves', 'stash', array['text', 'parkour.save', 'bestTime', 'moon'], 'min', 10, 3600,
   'Your quickest time across the very hard Moon level.'),
  ('parkour', 'level1-time', 4, 'Fastest Level 1', '⏱️', 'time', 1, 1, true, 'parkour_saves', 'stash', array['text', 'parkour.save', 'bestTime', 'c:1'], 'min', 1, 3600,
   'Your quickest time on campaign Level 1.'),
  ('wobble', 'race-time', 1, 'Fastest race', '⏱️', 'time', 0.001, 1, true, 'wobble_saves', 'stash', array['text', 'wobble.best'], 'min', 10000, 3600000,
   'Your quickest run to the finish line.'),
  ('wobble', 'wins', 2, 'Races won', '🥇', 'wins', 1, 0, false, 'wobble_saves', 'stash', array['text', 'wobble.wins'], 'max', 1, 100000,
   'How many races you have come first in.'),
  ('wobble', 'races', 3, 'Races finished', '🏁', 'races', 1, 0, false, 'wobble_saves', 'stash', array['text', 'wobble.finishes'], 'max', 1, 100000,
   'How many times you have reached the finish.'),
  ('roadster', 'jramp', 1, 'Best J-Ramp score', '🤸', 'points', 1, 0, false, 'roadster_saves', 'stash', array['text', 'roadster.best.jramp'], 'max', 1, 1000000,
   'Your top score on one J-Ramp stunt.'),
  ('roadster', 'flips', 2, 'Most flips', '🔄', 'flips', 1, 1, false, 'roadster_saves', 'stash', array['text', 'roadster.most.flips'], 'max', 0.5, 100,
   'The most flips you have done and still landed.'),
  ('roadster', 'jump', 3, 'Best Car Jump score', '🚗', 'points', 1, 0, false, 'roadster_saves', 'stash', array['text', 'roadster.best.jump'], 'max', 1, 1000000,
   'Your top score jumping over the cars.'),
  ('roadster', 'air', 4, 'Longest air time', '🪂', 's', 1, 2, false, 'roadster_saves', 'stash', array['text', 'roadster.most.air'], 'max', 0.1, 60,
   'Your longest time flying before a safe landing.'),
  ('kaiju', 'score', 1, 'Best rampage score', '🦖', 'points', 1, 0, false, 'kaiju_saves', 'stash', array['text', 'kaiju.save.v1', 'best', 'score'], 'max', 1, 100000000,
   'Your top score in one rampage.'),
  ('kaiju', 'combo', 2, 'Biggest combo', '🔥', 'hits', 1, 0, false, 'kaiju_saves', 'stash', array['text', 'kaiju.save.v1', 'records', 'combo'], 'max', 1, 100000,
   'Your longest chain of smashes without stopping.'),
  ('kaiju', 'one-run', 3, 'Most buildings smashed', '🏙️', 'buildings', 1, 0, false, 'kaiju_saves', 'stash', array['text', 'kaiju.save.v1', 'records', 'buildings'], 'max', 1, 10000,
   'The most buildings you knocked down in one rampage.'),
  ('kaiju', 'buildings', 4, 'Buildings ever smashed', '🧱', 'buildings', 1, 0, false, 'kaiju_saves', 'stash', array['text', 'kaiju.save.v1', 'records', 'totalBuildings'], 'max', 1, 10000000,
   'All the buildings you have ever knocked down.'),
  ('claw', 'kinds', 1, 'Different prizes', '🧸', 'prizes', 1, 0, false, 'claw_saves', 'album', array['*'], 'count', 1, 40,
   'How many different toys are in your album.'),
  ('claw', 'stars', 2, 'Prize stars', '⭐', 'stars', 1, 0, false, 'claw_saves', 'stars', '{}', 'max', 1, 1000000,
   'All the stars from the toys you have won.'),
  ('claw', 'catches', 3, 'Toys caught', '🕹️', 'toys', 1, 0, false, 'claw_saves', 'catches', '{}', 'max', 1, 100000,
   'Every toy you have ever dropped down the chute.'),
  ('skyway', 'time', 1, 'Fastest Skyway', '⏱️', 'time', 1, 1, true, 'skyway_saves', 'stash', array['text', 'monster-skyway.progress.v1', 'skywayBest'], 'min', 10, 3600,
   'Your quickest drive along Skyway Adventure.'),
  ('skyway', 'wins', 2, 'Races won', '🥇', 'wins', 1, 0, false, 'skyway_saves', 'stash', array['text', 'monster-skyway.progress.v1', 'challengeWins'], 'max', 1, 100000,
   'How many races you have won against rivals.'),
  ('skyway', 'stars', 3, 'Truck stars', '⭐', 'stars', 1, 0, false, 'skyway_saves', 'stash', array['text', 'monster-skyway.progress.v1', 'stars'], 'max', 1, 10000000,
   'Stars you have collected for your garage.'),
  ('magicstar', 'score', 1, 'Total high score', '🌟', 'points', 1, 0, false, 'magicstar_saves', 'stash', array['text', 'magicstar.save.v1', 'best', '*', 'score'], 'sum', 1, 10000000,
   'Your best score from every level, added up.'),
  ('magicstar', 'stars', 2, 'Level stars', '⭐', 'stars', 1, 0, false, 'magicstar_saves', 'stash', array['text', 'magicstar.save.v1', 'best', '*', 'stars'], 'sum', 1, 1000,
   'Stars earned across all the levels.'),
  ('magicstar', 'levels', 3, 'Levels finished', '🏁', 'levels', 1, 0, false, 'magicstar_saves', 'stash', array['text', 'magicstar.save.v1', 'best', '*'], 'count', 1, 300,
   'How many different levels you have finished.'),
  ('wand', 'wins', 1, 'Duels won', '🪄', 'wins', 1, 0, false, 'wand_saves', 'stash', array['text', 'wandduel.wins'], 'max', 1, 100000,
   'Duels you have won against the computer.'),
  ('wand', 'tower-stars', 2, 'Tower stars', '⭐', 'stars', 1, 0, false, 'wand_saves', 'stash', array['text', 'wandduel.tower', 'stars', '*'], 'sum', 1, 300,
   'Stars earned climbing the Wizard Tower.'),
  ('wand', 'floors', 3, 'Tower floors beaten', '🏰', 'floors', 1, 0, false, 'wand_saves', 'stash', array['text', 'wandduel.tower', 'stars', '*'], 'count', 1, 100,
   'How many floors of the Wizard Tower you have won.'),
  ('derby', 'points', 1, 'Derby points', '💥', 'points', 1, 0, false, 'derby_saves', 'stash', array['text', 'derby.career', 'points'], 'max', 1, 10000000,
   'All the points from every derby you have finished.'),
  ('derby', 'wins', 2, 'Derbies won', '🏆', 'wins', 1, 0, false, 'derby_saves', 'stash', array['text', 'derby.career', 'wins'], 'max', 1, 100000,
   'How many matches you have won.'),
  ('derby', 'matches', 3, 'Matches driven', '🚗', 'matches', 1, 0, false, 'derby_saves', 'stash', array['text', 'derby.career', 'matches'], 'max', 1, 100000,
   'How many matches you have finished.'),
  ('skybreak', 'wave', 1, 'Highest wave', '🌊', 'waves', 1, 0, false, 'skybreak_saves', 'stash', array['text', 'skybreak.save', 'bestWave'], 'max', 1, 10000,
   'The furthest wave you have reached.'),
  ('skybreak', 'score', 2, 'Best score', '🎯', 'points', 1, 0, false, 'skybreak_saves', 'stash', array['text', 'skybreak.save', 'bestScore'], 'max', 1, 100000000,
   'Your top score in one flight.'),
  ('skybreak', 'kills', 3, 'Enemies shot down', '💥', 'kills', 1, 0, false, 'skybreak_saves', 'stash', array['text', 'skybreak.save', 'totalKills'], 'max', 1, 10000000,
   'All the enemies you have ever shot down.');
