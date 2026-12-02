/**
 * Who is ahead of whom (docs/IRON-PLAN.md, sections 2 and 3): places for the results and the weapon odds. Kept apart from
 * physics.ts so items.ts can use it without the two files importing each other.
 */
import { arenaAhead } from './arena';
import type { Car, World } from './physics';
import type { Track } from './track';

/** How far round the race a car is (for places): laps done × lap length + distance into this lap. */
export function progressOf(c: Car, T: Track): number {
  // Just behind the line without this lap's checkpoints (the grid, or reversing over it): still the lap before.
  const behind = c.cps === 0 && c.s > T.length * 0.75;
  return c.lap * T.length + (behind ? c.s - T.length : c.s);
}

/** Is car a ahead of car b? Finished cars by when they finished, then by how far round; ties go to the lower number. */
export function isAhead(w: World, a: number, b: number): boolean {
  // An arena game: by its scores (arena.ts).
  if (w.arena) return arenaAhead(w, a, b);
  const A = w.cars[a];
  const B = w.cars[b];
  // An Eliminator: anyone still in is ahead of anyone out; of two knocked out, the one that lasted longer.
  if (A.out || B.out) {
    if (!B.out) return false;
    if (!A.out) return true;
    return A.finished > B.finished || (A.finished === B.finished && a < b);
  }
  if (A.finished >= 0 || B.finished >= 0) {
    if (A.finished < 0) return false;
    if (B.finished < 0) return true;
    return A.finished < B.finished || (A.finished === B.finished && a < b);
  }
  const pa = progressOf(A, w.track);
  const pb = progressOf(B, w.track);
  return pa > pb || (pa === pb && a < b);
}

/** Car numbers from first to last. */
export function placings(w: World): number[] {
  return w.cars.map((_, k) => k).sort((a, b) => (a === b ? 0 : isAhead(w, a, b) ? -1 : 1));
}

/** Car k's place, 1 = first. */
export function placeOf(w: World, k: number): number {
  let place = 1;
  for (let j = 0; j < w.cars.length; j++) if (j !== k && isAhead(w, j, k)) place++;
  return place;
}
