/**
 * Unlimited turns today (James, 4 Nov 2026; migration 20261105000200_unlimited_turns.sql): one class switch per game, on
 * the teacher's Today page. For the rest of that New Zealand day, that game's daily turn limit is lifted.
 *
 * The same rule in every game: the normal turns are used first, as on any day. After that each extra turn gives
 * everything in the game as usual, but no hub points (EXTRA_TURN_POINTS), so classes stay fair on points and levels.
 */

/** A game's id. The games with this switch are listed in shared/unlimitedGames.ts (a test checks every id used with these). */
type UnlimitedGame = string;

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
