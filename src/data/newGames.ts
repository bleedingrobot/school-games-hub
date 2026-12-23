import { HUB_GAMES } from '../../shared/hubGames';
import { nzDay } from '../factscheck/terms';

/**
 * Brand-new games that wear a "New" tag on the home page, and that searching "new" finds (James, 21 Dec 2026). Each game
 * has the NZ day its tag starts; the tag goes by itself NEW_FOR_DAYS later, or sooner once newer games take its
 * place (NEW_AT_ONCE). A new game's day is `newFrom` in its hub file (shared/<id>/hub.ts); the ids written here are from before hub files. A game that is not on the site yet (switched off, or still being built) simply shows no tag until it is.
 */
export const NEW_GAMES: Record<string, string> = {
  ...Object.fromEntries(HUB_GAMES.map((g) => [g.id, g.newFrom])),
  hivebound: '2026-12-22',
  hotair: '2026-12-21',
  parkour: '2026-12-21',
  kaiju: '2026-12-21',
  skyway: '2026-12-22',
  magicstar: '2026-12-22',
  fluff: '2026-12-22',
  slime: '2026-12-22',
  derby: '2026-12-22',
  skybreak: '2026-12-22',
  bashers: '2026-12-22',
  clay: '2026-12-22',
  mist: '2026-12-22',
  pingpong: '2026-12-22',
  skijump: '2026-12-22',
  blob: '2026-12-22',
  hyperforge: '2026-12-22',
  pelico: '2026-12-22',
  waveriders: '2026-12-22',
  overdrive: '2026-12-22',
  pizza: '2026-12-22',
  wobble: '2026-12-21',
  discdogs: '2026-12-21',
  plane: '2026-12-21',
  claw: '2026-12-21',
  safari: '2026-12-21',
  roadster: '2026-12-21',
  tanks: '2026-12-21',
  wand: '2026-12-22',
  // Games that went live 20 to 21 Dec 2026, before the tags began (James: every new game gets one, 22 Dec 2026).
  menagerie: '2026-12-20',
  quimble: '2026-12-20',
  halfpipe: '2026-12-20',
  moon: '2026-12-20',
  fruit: '2026-12-20',
  doodle: '2026-12-20',
  cranky: '2026-12-20',
  crayon: '2026-12-21',
  match: '2026-12-21',
  snowdrift: '2026-12-21',
  rugby: '2026-12-21',
  rails: '2026-12-21',
};

/** The longest a game keeps its "New" tag, in days. */
export const NEW_FOR_DAYS = 21;

/**
 * About how many games are New at once (full review, 23 Dec 2026: 73 of 137 games wore the tag, so it no longer helped). Only the
 * newest ones do; games that went live on the same day keep or lose the tag together.
 */
export const NEW_AT_ONCE = 12;

/** The day the NEW_AT_ONCE-th newest game went live, worked out once a day: games from that day on are New. */
let newest = { today: '', since: '' };
function newestSince(today: string): string {
  if (newest.today !== today) {
    const days = Object.values(NEW_GAMES).filter((d) => d <= today).sort().reverse();
    newest = { today, since: days[NEW_AT_ONCE - 1] ?? '' };
  }
  return newest.since;
}

/** Whether a game still wears its "New" tag on the NZ day of `now`. */
export function isNewGame(id: string, now: Date = new Date()): boolean {
  const from = NEW_GAMES[id];
  if (!from) return false;
  const today = nzDay(now);
  const until = new Date(Date.parse(`${from}T00:00:00Z`) + NEW_FOR_DAYS * 86_400_000).toISOString().slice(0, 10);
  return today >= from && today < until && from >= newestSince(today);
}
