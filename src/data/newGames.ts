import { HUB_GAMES } from '../../shared/hubGames';
import { nzDay } from '../factscheck/terms';

/**
 * Brand-new games that wear a "New" tag on the home page, and that searching "new" finds (James, 21 Dec 2026). Each game
 * has the NZ day its tag starts; the tag goes by itself NEW_FOR_DAYS later. A new game's day is
 * `newFrom` in its hub file (shared/<id>/hub.ts); the ids written here are from before hub files. A game that is not on the site yet (switched off, or still being built) simply shows no tag until it is.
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

/** How many days a game keeps its "New" tag. */
export const NEW_FOR_DAYS = 21;

/** Whether a game still wears its "New" tag on the NZ day of `now`. */
export function isNewGame(id: string, now: Date = new Date()): boolean {
  const from = NEW_GAMES[id];
  if (!from) return false;
  const today = nzDay(now);
  const until = new Date(Date.parse(`${from}T00:00:00Z`) + NEW_FOR_DAYS * 86_400_000).toISOString().slice(0, 10);
  return today >= from && today < until;
}
