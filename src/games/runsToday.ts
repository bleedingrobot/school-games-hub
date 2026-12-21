/**
 * Runs a pupil has started today in an endless run game (Blocky Survivors, Hot Air, Kaiju Dokan, Roadster Flip): the daily
 * turn limit (James, 21 Dec 2026, "a few weeks out of each game"). The game page keeps the count inside the game's own save
 * (a localStorage key beside the game's, so the pupil's save carries it from device to device) as "YYYY-MM-DD:count", dated
 * with the NZ day the server sent. A new day starts again at 0. The server sends the allowance (or null on an Unlimited
 * today day).
 */

/** The key the count is kept under: the game's own key prefix (e.g. "kaiju.") plus "runs". */
export const runsKey = (prefix: string): string => `${prefix}runs`;

/** Runs started on `today` (0 if the kept count is from another day, missing or unreadable). */
export function readRuns(storage: Storage, prefix: string, today: string): number {
  try {
    const [day, n] = (storage.getItem(runsKey(prefix)) ?? '').split(':');
    const count = Number(n);
    return day === today && Number.isInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

/** One more run started today; returns the new count. */
export function countRun(storage: Storage, prefix: string, today: string): number {
  const next = readRuns(storage, prefix, today) + 1;
  try {
    storage.setItem(runsKey(prefix), `${today}:${next}`);
  } catch {
    /* storage blocked: the game still plays */
  }
  return next;
}

/** "7 of 10 runs left today" (the unit is plural: runs, flights, rampages). */
export const runsLeftLine = (used: number, allowed: number, unit: string): string =>
  `${Math.max(0, allowed - used)} of ${allowed} ${unit} left today`;

/** The come-back-tomorrow note when today's runs are used up. */
export const runsDoneLine = (allowed: number, unit: string): string =>
  `🌙 That’s ${allowed} ${unit} today! Come back tomorrow for ${allowed} more.`;
