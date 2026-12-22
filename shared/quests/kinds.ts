/**
 * The kinds of weekly class quest (docs/CLASS-QUESTS-PLAN.md). Each must match a row in public.quest_kinds (same rule and
 * amount) and a watcher on its game's own table (migrations 20261118000100, 20261118003100 and later ones for newer games). A new game's
 * two quests go in its hub file (shared/<id>/hub.ts); the row and watcher in its migration; the painting in docs/<id>-quests-art/config.json.
 *
 * Rules: 'turns' use all of the day's turns on 5 of 7 days; 'days' do `amount` on 5 of 7 days; 'total' reach `amount` in the
 * week on any days; 'distinct' reach `amount` different things in the week.
 */
import { HUB_GAMES } from '../hubGames';

export type QuestKind = string;
export type QuestRule = 'turns' | 'days' | 'total' | 'distinct';
export type QuestGroup = 'complex' | 'easy';

export interface QuestKindInfo {
  id: QuestKind;
  /** The quest's name, shown on the bar and the teacher's card. */
  name: string;
  /** The game's home card id (its address and its "moves left" chip). */
  card: string;
  /** The game's name. */
  game: string;
  group: QuestGroup;
  rule: QuestRule;
  /** 'days': the amount a day. 'total' and 'distinct': the week's target. Not used by 'turns'. */
  amount?: number;
  /** What to do, as a command: each day for 'turns' and 'days', this week for 'total' and 'distinct'. */
  goal: string;
  /** One thing counted, for "7 of 12 runs" and "6 jumps left today". */
  unit: { one: string; many: string };
  /** What lights a played day-stone. */
  spark: string;
}

export const DAYS_IN_QUEST = 7;
export const DAYS_NEEDED = 5;

const k = (
  id: string, name: string, card: string, game: string, group: QuestGroup, rule: QuestRule, amount: number | undefined,
  goal: string, one: string, many: string, spark: string,
): QuestKindInfo => ({ id, name, card, game, group, rule, amount, goal, unit: { one, many }, spark });

/** Quests of games from before hub files (22 Dec 2026). A new game's two go in its hub file, not here. */
const BEFORE_HUB_FILES: QuestKindInfo[] = [
  // Complex maths
  k('trader', 'Every Jump', 'trader', 'Star Trader', 'complex', 'turns', undefined, 'Use all your jumps', 'jump', 'jumps', '🚀'),
  k('trader-planets', 'Star Explorer', 'trader', 'Star Trader', 'complex', 'distinct', 6, 'Land at 6 different planets', 'planet', 'planets', '🪐'),
  k('lord', 'Forest Hunter', 'dragon-maths', 'Dragon Maths', 'complex', 'turns', undefined, 'Use all your forest fights', 'forest fight', 'forest fights', '🔥'),
  k('lord-arena', 'Arena Regular', 'dragon-maths', 'Dragon Maths', 'complex', 'days', 1, 'Fight 1 arena fight (any result)', 'arena fight', 'arena fights', '⚔️'),
  k('clans', 'Mine Raider', 'clan-quest', 'Clan Quest', 'complex', 'turns', undefined, 'Use all your mine fights', 'mine fight', 'mine fights', '⛏️'),
  k('clans-raids', 'Village Raider', 'clan-quest', 'Clan Quest', 'complex', 'total', 6, 'Raid classmates’ villages 6 times', 'raid', 'raids', '🚩'),
  k('kingdom-years', 'Royal Routine', 'kingdom', 'Kingdom Keeper', 'complex', 'days', 1, 'Rule 1 year of your reign', 'year', 'years', '👑'),
  k('kingdom-reigns', 'Crown Week', 'kingdom', 'Kingdom Keeper', 'complex', 'total', 2, 'Finish 2 reigns (any rating)', 'reign', 'reigns', '🏰'),
  k('monsters-battles', 'Monster Trainer', 'monsters', 'Maths Monsters', 'complex', 'days', 3, 'Have 3 battles', 'battle', 'battles', '⚡'),
  k('monsters-catches', 'Monster Catcher', 'monsters', 'Maths Monsters', 'complex', 'total', 3, 'Catch 3 monsters', 'monster', 'monsters', '🔮'),
  // Easy maths
  k('archery-fights', 'Daily Archer', 'archery', 'Archery Challenge', 'easy', 'days', 1, 'Finish 1 bot fight (win or lose)', 'fight', 'fights', '🏹'),
  k('archery-sets', 'Quiver Filler', 'archery', 'Archery Challenge', 'easy', 'total', 6, 'Finish 6 maths sets', 'set', 'sets', '🎯'),
  k('bond-daily', 'Match Habit', 'bond-match', 'Bond Match', 'easy', 'days', 2, 'Finish 2 matches', 'match', 'matches', '🃏'),
  k('bond-total', 'Match Marathon', 'bond-match', 'Bond Match', 'easy', 'total', 10, 'Finish 10 matches', 'match', 'matches', '✨'),
  k('decree-cards', 'Daily Decrees', 'decree', 'Royal Decree', 'easy', 'days', 10, 'Decide 10 cards', 'card', 'cards', '📜'),
  k('decree-villagers', 'Meet the Village', 'decree', 'Royal Decree', 'easy', 'distinct', 6, 'Meet 6 different villagers', 'villager', 'villagers', '🧑‍🌾'),
  k('diamond-daily', 'Daily Dig', 'diamond', 'Diamond Drop', 'easy', 'days', 1, 'Play 1 level (replays count)', 'level', 'levels', '💎'),
  k('diamond-total', 'Claw Champion', 'diamond', 'Diamond Drop', 'easy', 'total', 10, 'Play 10 levels (replays count)', 'level', 'levels', '🦾'),
  k('gemkeep-daily', 'Keeper’s Watch', 'gem-keep', 'Gem Keep', 'easy', 'days', 1, 'Play 1 level (any result)', 'level', 'levels', '🛡️'),
  k('gemkeep-total', 'Wave Breaker', 'gem-keep', 'Gem Keep', 'easy', 'total', 6, 'Play 6 levels', 'level', 'levels', '🌊'),
  k('isles-turns', 'Island Keeper', 'isles', 'Sky Isles', 'easy', 'days', 6, 'Use all 6 turns', 'turn', 'turns', '🏝️'),
  k('isles-races', 'Sky Racer', 'isles', 'Sky Isles', 'easy', 'total', 6, 'Start 6 races (any result)', 'race', 'races', '⛵'),
  k('marble-daily', 'Daily Roll', 'marble', 'Marble Rush', 'easy', 'days', 2, 'Roll 2 runs', 'run', 'runs', '🔵'),
  k('marble-total', 'Marble Marathon', 'marble', 'Marble Rush', 'easy', 'total', 12, 'Roll 12 runs', 'run', 'runs', '🌀'),
  k('mine-daily', 'Daily Dive', 'mine', 'Mine Runner', 'easy', 'days', 2, 'Fly 2 runs', 'run', 'runs', '🔦'),
  k('mine-total', 'Deep Diver', 'mine', 'Mine Runner', 'easy', 'total', 10, 'Fly 10 runs', 'run', 'runs', '💥'),
  k('space-games', 'Launch Day', 'space', 'Wormholes & Black Holes', 'easy', 'days', 1, 'Finish 1 space game (bots or classmates)', 'game', 'games', '🛸'),
  k('space-wormholes', 'Wormhole Rider', 'space', 'Wormholes & Black Holes', 'easy', 'total', 10, 'Ride 10 wormholes', 'wormhole', 'wormholes', '🌌'),
  k('toonflap-daily', 'Daily Flight', 'toonflap', 'Toon Flap', 'easy', 'days', 3, 'Finish 3 runs', 'run', 'runs', '🎈'),
  k('toonflap-total', 'Frequent Flyer', 'toonflap', 'Toon Flap', 'easy', 'total', 15, 'Finish 15 runs', 'run', 'runs', '🪶'),
  k('goblinstorm-daily', 'Daily Storm', 'goblinstorm', 'Goblin Storm', 'easy', 'days', 2, 'Finish 2 runs', 'run', 'runs', '⚔️'),
  k('goblinstorm-total', 'Storm Chaser', 'goblinstorm', 'Goblin Storm', 'easy', 'total', 12, 'Finish 12 runs', 'run', 'runs', '🌪️'),
  k('potion-daily', 'Daily Brew', 'potion', 'Potion Shop', 'easy', 'days', 10, 'Get 10 right answers', 'right answer', 'right answers', '🧪'),
  k('potion-total', 'Master Brewer', 'potion', 'Potion Shop', 'easy', 'total', 101, 'Get 101 right answers', 'right answer', 'right answers', '⚗️'),
  k('bonkers-daily', 'Daily Smash', 'bonkers', 'Smash Quest', 'easy', 'days', 1, 'Finish 1 adventure (win or lose)', 'adventure', 'adventures', '💥'),
  k('bonkers-total', 'Smash Week', 'bonkers', 'Smash Quest', 'easy', 'total', 4, 'Finish 4 adventures (win or lose)', 'adventure', 'adventures', '🔨'),
  k('deepglow-daily', 'Daily Delve', 'deepglow', 'Deepglow', 'easy', 'days', 2, 'Finish 2 floors (cleared or not)', 'floor', 'floors', '🏮'),
  k('deepglow-total', 'Deep Explorer', 'deepglow', 'Deepglow', 'easy', 'total', 8, 'Finish 8 floors (replays count)', 'floor', 'floors', '💠'),
  k('neonjump-daily', 'Daily Jump', 'neonjump', 'Neon Jump', 'easy', 'days', 2, 'Finish 2 levels (replays count)', 'level', 'levels', '⚡'),
  k('neonjump-total', 'Neon Week', 'neonjump', 'Neon Jump', 'easy', 'total', 10, 'Finish 10 levels (replays count)', 'level', 'levels', '🤖'),
  k('falcon-daily', 'Daily Patrol', 'falcon', 'Falcon Flight', 'easy', 'days', 2, 'Finish 2 flights (any result)', 'flight', 'flights', '🦅'),
  k('falcon-total', 'Falcon Week', 'falcon', 'Falcon Flight', 'easy', 'total', 8, 'Finish 8 flights (any result)', 'flight', 'flights', '🛩️'),
  k('brawl-daily', 'Daily Sparring', 'brawl', 'Bolt Brawlers', 'easy', 'days', 2, 'Finish 2 fights (any result)', 'fight', 'fights', '🥊'),
  k('brawl-total', 'Brawl Week', 'brawl', 'Bolt Brawlers', 'easy', 'total', 8, 'Finish 8 fights (any result)', 'fight', 'fights', '🤖'),
  k('iron-daily', 'Daily Lap', 'iron', 'Iron Thunder', 'easy', 'days', 2, 'Finish 2 races (any result)', 'race', 'races', '🏁'),
  k('iron-total', 'Thunder Week', 'iron', 'Iron Thunder', 'easy', 'total', 8, 'Finish 8 races (any result)', 'race', 'races', '🏎️'),
  k('starweb-daily', 'Daily Weave', 'starweb', 'Star Web', 'easy', 'days', 2, 'Finish 2 skies (any result)', 'sky', 'skies', '🕸️'),
  k('starweb-total', 'Star Weaver', 'starweb', 'Star Web', 'easy', 'total', 8, 'Finish 8 skies (any result)', 'sky', 'skies', '🌟'),
  k('circuit-daily', 'Daily Drive', 'circuit', 'Circuit Racer', 'easy', 'days', 2, 'Finish 2 runs (any result)', 'run', 'runs', '🚦'),
  k('circuit-total', 'Road Warrior', 'circuit', 'Circuit Racer', 'easy', 'total', 8, 'Finish 8 runs (any result)', 'run', 'runs', '🛣️'),
  k('glyph-daily', 'Daily Glyph', 'glyph', 'Glyph Gates', 'easy', 'days', 1, 'Finish 1 temple go (any result)', 'go', 'goes', '🗿'),
  k('glyph-total', 'Temple Week', 'glyph', 'Glyph Gates', 'easy', 'total', 4, 'Finish 4 temple goes (any result)', 'go', 'goes', '🏛️'),
  k('orderup-daily', 'Daily Order', 'orderup', 'Order Up', 'easy', 'days', 1, 'Finish 1 set of orders (any result)', 'set', 'sets', '🛒'),
  k('orderup-total', 'Order Week', 'orderup', 'Order Up', 'easy', 'total', 4, 'Finish 4 sets of orders (any result)', 'set', 'sets', '📦'),
  k('boostball-daily', 'Daily Kickoff', 'boostball', 'Boost Ball', 'easy', 'days', 2, 'Finish 2 matches (any result)', 'match', 'matches', '⚽'),
  k('boostball-total', 'Boost Week', 'boostball', 'Boost Ball', 'easy', 'total', 8, 'Finish 8 matches (any result)', 'match', 'matches', '🚀'),
  k('cinderwatch-daily', 'Daily Watch', 'cinderwatch', 'Cinderwatch', 'easy', 'days', 1, 'Finish 1 battle (win or lose)', 'battle', 'battles', '🔥'),
  k('cinderwatch-total', 'Beacon Week', 'cinderwatch', 'Cinderwatch', 'easy', 'total', 6, 'Finish 6 battles (win or lose)', 'battle', 'battles', '🏰'),
  k('cozy-daily', 'Island Day', 'cozy', 'Cozy Island', 'easy', 'days', 1, 'Finish 1 island visit (any result)', 'visit', 'visits', '🏝️'),
  k('cozy-total', 'Island Week', 'cozy', 'Cozy Island', 'easy', 'total', 5, 'Finish 5 island visits (any result)', 'visit', 'visits', '🎣'),
  k('citty-daily', 'Night Walk', 'citty', 'Citty', 'easy', 'days', 1, 'Finish 1 adventure (any result)', 'adventure', 'adventures', '🐈'),
  k('citty-total', 'Lantern Week', 'citty', 'Citty', 'easy', 'total', 5, 'Finish 5 adventures (any result)', 'adventure', 'adventures', '🏮'),
  k('snack-daily', 'Snack Day', 'snack', 'Snack Hole', 'easy', 'days', 1, 'Finish 1 snack stack (any result)', 'snack stack', 'snack stacks', '🕳️'),
  k('snack-total', 'Snack Week', 'snack', 'Snack Hole', 'easy', 'total', 5, 'Finish 5 snack stacks (any result)', 'snack stack', 'snack stacks', '🍩'),
  k('spout-daily', 'Spout Day', 'spout', 'Spout Town', 'easy', 'days', 1, 'Finish 1 brick cart (any result)', 'brick cart', 'brick carts', '🧱'),
  k('spout-total', 'Spout Week', 'spout', 'Spout Town', 'easy', 'total', 5, 'Finish 5 brick carts (any result)', 'brick cart', 'brick carts', '🏗️'),
  k('menagerie-daily', 'Zoo Day', 'menagerie', 'Menagerie', 'easy', 'days', 1, 'Finish 1 zoo crate (any result)', 'zoo crate', 'zoo crates', '📦'),
  k('menagerie-total', 'Zoo Week', 'menagerie', 'Menagerie', 'easy', 'total', 5, 'Finish 5 zoo crates (any result)', 'zoo crate', 'zoo crates', '🦒'),
  k('klepto-daily', 'Heist Day', 'klepto', 'KleptoKitty', 'easy', 'days', 1, 'Finish 1 heist (any result)', 'heist', 'heists', '🐈'),
  k('klepto-total', 'Heist Week', 'klepto', 'KleptoKitty', 'easy', 'total', 5, 'Finish 5 heists (any result)', 'heist', 'heists', '💎'),
  k('boat-daily', 'Sail Day', 'boat', 'Paper Boat', 'easy', 'days', 1, 'Finish 1 voyage (any result)', 'voyage', 'voyages', '⛵'),
  k('boat-total', 'Sail Week', 'boat', 'Paper Boat', 'easy', 'total', 5, 'Finish 5 voyages (any result)', 'voyage', 'voyages', '🏮'),
  k('salvage-daily', 'Dive Day', 'salvage', 'Deep Salvage', 'easy', 'days', 1, 'Finish 1 trip (any result)', 'trip', 'trips', '🤿'),
  k('salvage-total', 'Dive Week', 'salvage', 'Deep Salvage', 'easy', 'total', 5, 'Finish 5 trips (any result)', 'trip', 'trips', '🪙'),
  k('merry-daily', 'Walkies Day', 'merry', 'Merry’s Big Escape', 'easy', 'days', 1, 'Finish 1 maths walk (any result)', 'walk', 'walks', '🐾'),
  k('merry-total', 'Walkies Week', 'merry', 'Merry’s Big Escape', 'easy', 'total', 5, 'Finish 5 maths walks (any result)', 'walk', 'walks', '🦴'),
  k('blocky-daily', 'Block Buster Day', 'blocky', 'Blocky Survivors', 'easy', 'days', 1, 'Finish 1 power set (any result)', 'power set', 'power sets', '🟦'),
  k('blocky-total', 'Block Buster Week', 'blocky', 'Blocky Survivors', 'easy', 'total', 5, 'Finish 5 power sets (any result)', 'power set', 'power sets', '🧱'),
  k('hearthlight-daily', 'Cove Morning', 'hearthlight', 'Hearthlight', 'easy', 'days', 1, 'Light 1 lantern (8 maths moments)', 'lantern', 'lanterns', '🏮'),
  k('hearthlight-total', 'Lantern Week', 'hearthlight', 'Hearthlight', 'easy', 'total', 5, 'Light 5 lanterns (8 maths moments each)', 'lantern', 'lanterns', '🕯️'),
  k('reel-daily', 'Daily Catch', 'reel', 'Reel Bay', 'easy', 'days', 1, 'Finish 1 fishing trip', 'trip', 'trips', '🎣'),
  k('reel-total', 'Big Haul', 'reel', 'Reel Bay', 'easy', 'total', 8, 'Finish 8 fishing trips', 'trip', 'trips', '🐟'),
  k('hollow-daily', 'Daily Harvest', 'hollow', 'Harvest Hollow', 'easy', 'days', 10, 'Get 10 right answers', 'right answer', 'right answers', '🌾'),
  k('hollow-total', 'Busy Farmer', 'hollow', 'Harvest Hollow', 'easy', 'total', 15, 'Fill 15 orders', 'order', 'orders', '🧺'),
  k('tinytown-daily', 'Daily Bricks', 'tinytown', 'Tiny Town', 'easy', 'days', 1, 'Finish 1 brick cart', 'cart', 'carts', '🧱'),
  k('tinytown-total', 'Town Builder', 'tinytown', 'Tiny Town', 'easy', 'total', 8, 'Finish 8 brick carts', 'cart', 'carts', '🏘️'),
  k('squirm-daily', 'Wiggle Day', 'squirm', 'Squirm', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🐛'),
  k('squirm-total', 'Wiggle Week', 'squirm', 'Squirm', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🌱'),
  k('pulsegrid-daily', 'Daily Beat', 'pulsegrid', 'Pulse Grid', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🥁'),
  k('pulsegrid-total', 'Groove Week', 'pulsegrid', 'Pulse Grid', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🎵'),
  k('catduck-daily', 'Pinball Day', 'catduck', 'CatDuck Pinball', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🐱'),
  k('whisker-daily', 'Cheese Day', 'whisker', 'Whisker Trap', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🐭'),
  k('whisker-total', 'Cheese Week', 'whisker', 'Whisker Trap', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🧀'),
  k('catduck-total', 'Pinball Week', 'catduck', 'CatDuck Pinball', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🦆'),
  k('cranky-daily', 'Coop Day', 'cranky', 'Cranky Coop', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🐔'),
  k('cranky-total', 'Coop Week', 'cranky', 'Cranky Coop', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🥚'),
  k('safari-daily', 'Safari Day', 'safari', 'Snap Safari', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🧩'),
  k('safari-total', 'Safari Week', 'safari', 'Snap Safari', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🦒'),
  k('snowdrift-daily', 'Snow Day', 'snowdrift', 'Snowdrift Valley', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🐧'),
  k('snowdrift-total', 'Snow Week', 'snowdrift', 'Snowdrift Valley', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '❄️'),
  k('match-daily', 'Music Day', 'match', 'Musical Match Saga', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🎵'),
  k('match-total', 'Music Week', 'match', 'Musical Match Saga', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🎻'),
  k('halfpipe-daily', 'Skate Day', 'halfpipe', 'Skateboard Halfpipe', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🛹'),
  k('halfpipe-total', 'Skate Week', 'halfpipe', 'Skateboard Halfpipe', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🛴'),
  k('quimble-daily', 'Hat Day', 'quimble', 'Quimbleshaw', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🎩'),
  k('quimble-total', 'Hat Week', 'quimble', 'Quimbleshaw', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '👑'),
  k('hockey-daily', 'Hockey Day', 'hockey', 'Atelier Air Hockey', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🏒'),
  k('hockey-total', 'Hockey Week', 'hockey', 'Atelier Air Hockey', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🥅'),
  k('fruit-daily', 'Fruit Day', 'fruit', 'Fruit Slice Party', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🍉'),
  k('fruit-total', 'Fruit Week', 'fruit', 'Fruit Slice Party', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🍍'),
  k('golf-daily', 'Tee Time', 'golf', 'Mini Golf', 'easy', 'days', 1, 'Play 1 round (any score)', 'round', 'rounds', '⛳'),
  k('golf-total', 'Golf Week', 'golf', 'Mini Golf', 'easy', 'total', 5, 'Play 5 rounds (any score)', 'round', 'rounds', '🏌️'),
  k('attic-daily', 'Attic Day', 'attic', 'Magic Attic', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🔍'),
  k('attic-total', 'Attic Week', 'attic', 'Magic Attic', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🗝️'),
  k('rails-daily', 'Station Day', 'rails', 'Rail Builder', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'set', 'sets', '🚉'),
  k('rails-total', 'Station Week', 'rails', 'Rail Builder', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'set', 'sets', '🚆'),
  k('claw-daily', 'Arcade Day', 'claw', 'Claw Machine', 'easy', 'days', 1, 'Finish 1 coin crate (any result)', 'coin crate', 'coin crates', '🧸'),
  k('claw-total', 'Arcade Week', 'claw', 'Claw Machine', 'easy', 'total', 5, 'Finish 5 coin crates (any result)', 'coin crate', 'coin crates', '🕹️'),
  k('moon-daily', 'Touchdown Day', 'moon', 'Moon Touchdown', 'easy', 'days', 1, 'Finish 1 mission (any result)', 'mission', 'missions', '🚀'),
  k('moon-total', 'Moon Week', 'moon', 'Moon Touchdown', 'easy', 'total', 5, 'Finish 5 missions (any result)', 'mission', 'missions', '🌙'),
  k('rugby-daily', 'Kicking Day', 'rugby', 'Rugby Goal Kick', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🏉'),
  k('rugby-total', 'Goal Kick Week', 'rugby', 'Rugby Goal Kick', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🥅'),
  k('discdogs-daily', 'Frisbee Day', 'discdogs', 'Disc Dogs', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🥏'),
  k('discdogs-total', 'Disc Dogs Week', 'discdogs', 'Disc Dogs', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🐕'),
  k('hotair-daily', 'Balloon Day', 'hotair', 'Hot Air', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🎈'),
  k('hotair-total', 'Balloon Week', 'hotair', 'Hot Air', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🌬️'),
  k('parkour-daily', 'Parkour Day', 'parkour', 'Parkour Universe', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '👟'),
  k('parkour-total', 'Parkour Week', 'parkour', 'Parkour Universe', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🚀'),
  k('kaiju-daily', 'Stomp Day', 'kaiju', 'Kaiju Dokan', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🦖'),
  k('kaiju-total', 'Stomp Week', 'kaiju', 'Kaiju Dokan', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '💥'),
  k('skyway-daily', 'Truck Day', 'skyway', 'Monster Skyway', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🛻'),
  k('skyway-total', 'Truck Week', 'skyway', 'Monster Skyway', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🏁'),
  k('magicstar-daily', 'Star Day', 'magicstar', 'Magic Star Adventure', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🌟'),
  k('magicstar-total', 'Star Week', 'magicstar', 'Magic Star Adventure', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '⭐'),
  k('bashers-daily', 'Bash Day', 'bashers', 'Sky Bashers', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🥊'),
  k('bashers-total', 'Bash Week', 'bashers', 'Sky Bashers', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🦸'),
  k('derby-daily', 'Derby Day', 'derby', 'Demolition Derby', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🚗'),
  k('derby-total', 'Derby Week', 'derby', 'Demolition Derby', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🏁'),
  k('clay-daily', 'Clay March Day', 'clay', 'Clay Brigade', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🪖'),
  k('clay-total', 'Clay March Week', 'clay', 'Clay Brigade', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🎖️'),
  k('skybreak-daily', 'Sky Patrol Day', 'skybreak', 'Skybreak Protocol', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '✈️'),
  k('skybreak-total', 'Sky Patrol Week', 'skybreak', 'Skybreak Protocol', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🛩️'),
  k('mist-daily', 'Marble Day', 'mist', 'Marble Mist', 'easy', 'days', 3, 'Finish 3 marble races (any place)', 'race', 'races', '🔮'),
  k('mist-total', 'Marble Week', 'mist', 'Marble Mist', 'easy', 'total', 12, 'Finish 12 marble races (any place)', 'race', 'races', '🌫️'),
  k('pingpong-daily', 'Ping Pong Day', 'pingpong', 'Hyper Ping Pong', 'easy', 'days', 2, 'Finish 2 matches (win or lose)', 'match', 'matches', '🏓'),
  k('pingpong-total', 'Ping Pong Week', 'pingpong', 'Hyper Ping Pong', 'easy', 'total', 12, 'Finish 12 matches (win or lose)', 'match', 'matches', '🏆'),
  k('skijump-daily', 'Ski Jump Day', 'skijump', 'Extreme Ski Jumping', 'easy', 'days', 2, 'Finish 2 goes (cleared or not)', 'go', 'goes', '⛷️'),
  k('skijump-total', 'Ski Jump Week', 'skijump', 'Extreme Ski Jumping', 'easy', 'total', 12, 'Finish 12 goes (cleared or not)', 'go', 'goes', '🏔️'),
  k('blob-daily', 'Down We Go', 'blob', 'Blob Knight', 'easy', 'days', 1, 'Finish 1 floor', 'floor', 'floors', '🪜'),
  k('blob-total', 'Gloom Busters', 'blob', 'Blob Knight', 'easy', 'total', 10, 'Finish 10 floors', 'floor', 'floors', '🫧'),
  k('hyperforge-daily', 'Hyper Day', 'hyperforge', 'Hyperforge', 'easy', 'days', 2, 'Finish 2 races (any place)', 'race', 'races', '🛸'),
  k('hyperforge-total', 'Hyper Week', 'hyperforge', 'Hyperforge', 'easy', 'total', 12, 'Finish 12 races (any place)', 'race', 'races', '➰'),
  k('pelico-daily', 'Pelican Day', 'pelico', 'Pelico Mania', 'easy', 'days', 2, 'Finish 2 goes (any result)', 'go', 'goes', '🚲'),
  k('pelico-total', 'Pelican Week', 'pelico', 'Pelico Mania', 'easy', 'total', 12, 'Finish 12 goes (any result)', 'go', 'goes', '🐟'),
  k('waveriders-daily', 'Wave Rider Day', 'waveriders', 'Wave Riders', 'easy', 'days', 2, 'Finish 2 races (any place)', 'race', 'races', '🚤'),
  k('waveriders-total', 'Wave Rider Week', 'waveriders', 'Wave Riders', 'easy', 'total', 12, 'Finish 12 races (any place)', 'race', 'races', '🌊'),
  k('overdrive-daily', 'Riot Day', 'overdrive', 'Overdrive Riot', 'easy', 'days', 2, 'Finish 2 races (any place)', 'race', 'races', '🏁'),
  k('overdrive-total', 'Riot Week', 'overdrive', 'Overdrive Riot', 'easy', 'total', 12, 'Finish 12 races (any place)', 'race', 'races', '🚀'),
  k('pizza-daily', 'Pizza Day', 'pizza', 'Block City Pizza Dash', 'easy', 'days', 2, 'Finish 2 drives (win or lose)', 'drive', 'drives', '🍕'),
  k('pizza-total', 'Pizza Week', 'pizza', 'Block City Pizza Dash', 'easy', 'total', 12, 'Finish 12 drives (win or lose)', 'drive', 'drives', '🛵'),
  k('roadster-daily', 'Stunt Day', 'roadster', 'Roadster Flip', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🏎️'),
  k('roadster-total', 'Stunt Week', 'roadster', 'Roadster Flip', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🤸'),
  k('wobble-daily', 'Wobble Day', 'wobble', 'Wobble Rush', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🏁'),
  k('wobble-total', 'Wobble Week', 'wobble', 'Wobble Rush', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '⚡'),
  k('tanks-daily', 'Tank Day', 'tanks', 'Battle Tank Arena', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🪖'),
  k('tanks-total', 'Tank Week', 'tanks', 'Battle Tank Arena', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🏆'),
  k('wand-daily', 'Duel Day', 'wand', 'Wand Duel', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '🪄'),
  k('wand-total', 'Duel Week', 'wand', 'Wand Duel', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '🏆'),
  k('doodle-daily', 'Doodle Day', 'doodle', 'Doodle Drive', 'easy', 'days', 3, 'Reach the flag 3 times (any time)', 'finish', 'finishes', '🏁'),
  k('doodle-total', 'Doodle Week', 'doodle', 'Doodle Drive', 'easy', 'total', 10, 'Reach the flag 10 times (any time)', 'finish', 'finishes', '🚩'),
  k('hivebound-daily', 'Hive Day', 'hivebound', 'Hivebound', 'easy', 'days', 5, 'Fly a pouch home 5 times', 'pouch', 'pouches', '🍯'),
  k('hivebound-total', 'Hive Week', 'hivebound', 'Hivebound', 'easy', 'total', 20, 'Fly a pouch home 20 times', 'pouch', 'pouches', '🐝'),
  k('crayon-daily', 'Tinker Day', 'crayon', 'Crayon Contraptions', 'easy', 'days', 3, 'Solve 3 levels (any stars)', 'finish', 'finishes', '⚙️'),
  k('crayon-total', 'Tinker Week', 'crayon', 'Crayon Contraptions', 'easy', 'total', 10, 'Solve 10 levels (any stars)', 'finish', 'finishes', '🔗'),
  k('plane-daily', 'Flying Day', 'plane', 'Paper Plane', 'easy', 'days', 1, 'Finish 1 maths set (any result)', 'maths set', 'maths sets', '✈️'),
  k('plane-total', 'Flying Week', 'plane', 'Paper Plane', 'easy', 'total', 5, 'Finish 5 maths sets (any result)', 'maths set', 'maths sets', '📒'),
  k('thrill-daily', 'Park Day', 'thrill', 'Thrill Park', 'easy', 'days', 1, 'Finish 1 park grant (any result)', 'park grant', 'park grants', '🎡'),
  k('thrill-total', 'Park Week', 'thrill', 'Thrill Park', 'easy', 'total', 8, 'Finish 8 park grants (any result)', 'park grant', 'park grants', '🎢'),
  k('fluff-daily', 'Rescue Day', 'fluff', 'Fists of Fluff', 'easy', 'days', 1, 'Finish 1 level (any result)', 'level', 'levels', '🧸'),
  k('fluff-total', 'Rescue Week', 'fluff', 'Fists of Fluff', 'easy', 'total', 10, 'Finish 10 levels (replays count)', 'level', 'levels', '🎀'),
  k('slime-daily', 'Gate Day', 'slime', 'Slime Tamer', 'easy', 'days', 1, 'Finish 1 gate floor (any result)', 'gate floor', 'gate floors', '🟢'),
  k('slime-total', 'Gate Week', 'slime', 'Slime Tamer', 'easy', 'total', 8, 'Finish 8 gate floors (old ones count)', 'gate floor', 'gate floors', '💎'),
];

export const QUEST_KINDS: QuestKindInfo[] = [
  ...BEFORE_HUB_FILES,
  ...HUB_GAMES.flatMap((g) => g.quests.map((q) => ({ ...q, card: g.id, game: g.name, group: g.maths }))),
];

export const questKind = (id: string | null | undefined): QuestKindInfo | undefined => QUEST_KINDS.find((q) => q.id === id);

/** A daily quest (lit days count) or a weekly one (a count to reach). */
export const isDaily = (rule: QuestRule) => rule === 'turns' || rule === 'days';
