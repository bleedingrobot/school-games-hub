/**
 * Unlimited turns today (James, 4 Nov 2026; migration 20261105000200_unlimited_turns.sql): one class switch per game, on
 * the teacher's Today page. For the rest of that New Zealand day, that game's daily turn limit is lifted.
 *
 * The same rule in every game: the normal turns are used first, as on any day. After that each extra turn gives
 * everything in the game as usual, but no hub points (EXTRA_TURN_POINTS), so classes stay fair on points and levels.
 */

/** The games with a switch, and what it lifts (for the teacher's Today page). */
export const UNLIMITED_GAMES = [
  { id: 'dragon-maths', name: 'Dragon Maths', lifts: 'forest and arena fights' },
  { id: 'clan-quest', name: 'Clan Quest', lifts: 'mine fights' },
  { id: 'monsters', name: 'Maths Monsters', lifts: 'battles' },
  { id: 'diamond', name: 'Diamond Drop', lifts: 'new levels' },
  { id: 'trader', name: 'Star Trader', lifts: 'jumps' },
  { id: 'isles', name: 'Sky Isles', lifts: 'turns' },
  { id: 'goblinstorm', name: 'Goblin Storm', lifts: 'runs' },
  { id: 'toonflap', name: 'Toon Flap', lifts: 'level wins and Sky Dashes' },
  { id: 'marble', name: 'Marble Rush', lifts: 'runs' },
  { id: 'circuit', name: 'Circuit Racer', lifts: 'finished roads' },
  { id: 'bonkers', name: 'Smash Quest', lifts: 'adventures' },
  { id: 'neonjump', name: 'Neon Jump', lifts: 'new levels' },
  { id: 'iron', name: 'Iron Thunder', lifts: 'races' },
  { id: 'falcon', name: 'Falcon Flight', lifts: 'new waves' },
  { id: 'boostball', name: 'Boost Ball', lifts: 'matches' },
  { id: 'brawl', name: 'Bolt Brawlers', lifts: 'new rivals' },
  { id: 'deepglow', name: 'Deepglow', lifts: 'new floors' },
  { id: 'tinytown', name: 'Tiny Town', lifts: 'brick carts' },
  { id: 'cinderwatch', name: 'Cinderwatch', lifts: 'new lands' },
  { id: 'snack', name: 'Snack Hole', lifts: 'rounds' },
  { id: 'spout', name: 'Spout Town', lifts: 'rounds' },
  { id: 'thrill', name: 'Thrill Park', lifts: 'park grants' },
  { id: 'fruit', name: 'Fruit Slice Party', lifts: 'new levels' },
  { id: 'match', name: 'Musical Match Saga', lifts: 'new levels' },
  { id: 'doodle', name: 'Doodle Drive', lifts: 'new courses' },
  { id: 'crayon', name: 'Crayon Contraptions', lifts: 'new levels' },
  { id: 'tanks', name: 'Battle Tank Arena', lifts: 'new stages' },
  { id: 'parkour', name: 'Parkour Universe', lifts: 'new levels' },
  { id: 'hockey', name: 'Atelier Air Hockey', lifts: 'new tables' },
  { id: 'moon', name: 'Moon Touchdown', lifts: 'new sites' },
  { id: 'wand', name: 'Wand Duel', lifts: 'new tower floors' },
  { id: 'whisker', name: 'Whisker Trap', lifts: 'new levels' },
  { id: 'cranky', name: 'Cranky Coop', lifts: 'new levels' },
  { id: 'attic', name: 'Magic Attic', lifts: 'new rooms' },
  { id: 'safari', name: 'Snap Safari', lifts: 'new animals' },
  { id: 'discdogs', name: 'Disc Dogs', lifts: 'matches' },
  { id: 'citty', name: 'Citty', lifts: 'adventures' },
  { id: 'golf', name: 'Mini Golf', lifts: 'rounds' },
  { id: 'blocky', name: 'Blocky Survivors', lifts: 'runs' },
  { id: 'clay', name: 'Clay Brigade', lifts: 'marches' },
  { id: 'halfpipe', name: 'Skateboard Halfpipe', lifts: 'sessions' },
  { id: 'hotair', name: 'Hot Air', lifts: 'flights' },
  { id: 'kaiju', name: 'Kaiju Dokan', lifts: 'rampages' },
  { id: 'menagerie', name: 'Menagerie', lifts: 'runs' },
  { id: 'pulsegrid', name: 'Pulse Grid', lifts: 'songs' },
  { id: 'quimble', name: 'Quimbleshaw', lifts: 'rounds' },
  { id: 'roadster', name: 'Roadster Flip', lifts: 'runs' },
  { id: 'rugby', name: 'Rugby Goal Kick', lifts: 'matches' },
  { id: 'wobble', name: 'Wobble Rush', lifts: 'races' },
  { id: 'salvage', name: 'Deep Salvage', lifts: 'dives' },
  { id: 'hearthlight', name: 'Hearthlight', lifts: 'new days' },
  { id: 'hivebound', name: 'Hivebound', lifts: 'new story requests' },
  { id: 'mist', name: 'Marble Mist', lifts: 'new courses' },
  { id: 'fluff', name: 'Fists of Fluff', lifts: 'new levels' },
  { id: 'slime', name: 'Slime Tamer', lifts: 'new floors' },
  { id: 'pingpong', name: 'Hyper Ping Pong', lifts: 'new players' },
  { id: 'skijump', name: 'Extreme Ski Jumping', lifts: 'new hills' },
  { id: 'blob', name: 'Blob Knight', lifts: 'new floors' },
  { id: 'hyperforge', name: 'Hyperforge', lifts: 'new cup races' },
  { id: 'pelico', name: 'Pelico Mania', lifts: 'new stages' },
  { id: 'bite', name: 'Bite', lifts: 'new trays' },
  { id: 'waveriders', name: 'Wave Riders', lifts: 'new races' },
  { id: 'overdrive', name: 'Overdrive Riot', lifts: 'new league races' },
  { id: 'pizza', name: 'Block City Pizza Dash', lifts: 'new shifts' },
] as const;

export type UnlimitedGame = (typeof UNLIMITED_GAMES)[number]['id'];

/** Today's date in New Zealand, 'YYYY-MM-DD'. */
export const nzToday = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/**
 * Is this game's switch on today? `days` is the settings row's `unlimited_days` ({ game id: NZ date }). Anything that
 * isn't today's date (missing, an old day, junk) is off.
 */
export function isUnlimitedFor(days: unknown, game: UnlimitedGame, now: Date = new Date()): boolean {
  if (!days || typeof days !== 'object') return false;
  return (days as Record<string, unknown>)[game] === nzToday(now);
}

/**
 * A Century Chest Double Turns Day (James, 3 Dec 2026): twice the normal daily allowance in that game, not unlimited.
 * `days` is the settings row's `double_days` ({ game id: NZ date }, filled in by settings_of). An unlimited day beats it.
 */
export function isDoubleFor(days: unknown, game: UnlimitedGame, now: Date = new Date()): boolean {
  if (!days || typeof days !== 'object') return false;
  return (days as Record<string, unknown>)[game] === nzToday(now);
}

/** The allowance to use today: twice `normal` on a Double Turns Day. */
export const turnsToday = (normal: number, double: boolean): number => (double ? normal * 2 : normal);

/**
 * One game's turn switches today, read the same way in every game: Unlimited today beats a Double Turns Day, and a
 * teacher (where the game lets teachers play freely) counts as unlimited. `row` is the settings_of row.
 */
export interface TurnDay {
  unlimited: boolean;
  double: boolean;
}

export function turnDay(
  row: { unlimited_days?: unknown; double_days?: unknown } | null | undefined,
  game: UnlimitedGame,
  opts: { teacher?: boolean; now?: Date } = {},
): TurnDay {
  const unlimited = opts.teacher === true || isUnlimitedFor(row?.unlimited_days, game, opts.now);
  return { unlimited, double: !unlimited && isDoubleFor(row?.double_days, game, opts.now) };
}

/** Turns left today out of `normal` a day, after `used`: null on an unlimited day. */
export const turnsLeft = (normal: number, used: number, day: TurnDay): number | null =>
  day.unlimited ? null : Math.max(0, turnsToday(normal, day.double) - used);

/** Hub points for a turn taken past the normal daily limit. */
export const EXTRA_TURN_POINTS = 0;

/** What pupils see where the turns-left count would be. */
export const UNLIMITED_LABEL = 'Unlimited today';
