/**
 * The pupil's own Boundshot save (docs/BOUNDSHOT-PLAN.md): stars on the Boom Road, tank and paint chosen, bests, and today's
 * count of new battles. Kept by the shared `duo` server function; it decides looks, unlocks and the game's boards only.
 */
import type { DuoEnd } from '../duo/types';
import { BATTLES, HILL_AFTER, NEW_A_DAY, OPEN_FIRST, PAINTS, TANKS } from './config';

export interface Stash {
  /** Stars by battle number ("0" the first): 1 to 3. */
  stars: Record<string, number>;
  /** New battles won on this NZ day. */
  day: string;
  today: number;
  tank: number;
  paint: number;
  /** For the boards: rivals beaten in one Hill King, the most damage in one volley, stars in all. */
  hill: number;
  hit: number;
  total: number;
  /** Losses in a row to the battle on now. */
  lost: number;
  /** The guide has been seen. */
  seen: boolean;
}

const num = (v: unknown, most: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);

export function readStash(raw: unknown): Stash {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const kept = (r.stars && typeof r.stars === 'object' ? r.stars : {}) as Record<string, unknown>;
  const stars: Record<string, number> = {};
  for (let i = 0; i < BATTLES.length; i++) if (num(kept[i], 3)) stars[i] = num(kept[i], 3);
  const s: Stash = {
    stars, day: typeof r.day === 'string' ? r.day.slice(0, 10) : '', today: num(r.today, 99), tank: num(r.tank, TANKS.length - 1), paint: num(r.paint, PAINTS.length - 1),
    hill: num(r.hill, 999), hit: num(r.hit, 9999), total: Object.values(stars).reduce((a, b) => a + b, 0), seen: r.seen === true, lost: num(r.lost, 99),
  };
  if (TANKS[s.tank].after > won(s)) s.tank = 0;
  if (PAINTS[s.paint].stars > s.total) s.paint = 0;
  return s;
}

/** Battles won so far. */
export const won = (s: Pick<Stash, 'stars'>) => Object.keys(s.stars).length;
export const hillOpen = (s: Pick<Stash, 'stars'>) => won(s) >= HILL_AFTER;

export interface Day { today: string; unlimited: boolean; double: boolean }

/** Whether a battle can be played: `won` ones always, then the next one if today still has a new one. */
export function battleState(s: Stash, battle: number, d: Day): 'won' | 'open' | 'tomorrow' | 'locked' {
  if (s.stars[battle]) return 'won';
  const next = BATTLES.findIndex((_, i) => !s.stars[i]);
  if (battle !== next) return 'locked';
  if (battle < OPEN_FIRST || d.unlimited) return 'open';
  return (s.day === d.today ? s.today : 0) < NEW_A_DAY * (d.double ? 2 : 1) ? 'open' : 'tomorrow';
}

/** Stars for a won battle: winning, half your health left, and winning by its volley. */
export const starsFor = (battle: number, health: number, volleys: number) => 1 + (health >= 50 ? 1 : 0) + (volleys <= BATTLES[battle].by ? 1 : 0);

export interface Gained { stars: number; newStars: number; tank: number | null; paint: number | null; best: 'hill' | 'hit' | null }

/** Puts a finished round into the save. `mode`: the battle, Hill King or a friend's match. */
export function finishRound(s: Stash, mode: { battle: number } | 'hill' | 'friend', end: DuoEnd, seat: 0 | 1, today: string): { stash: Stash; gained: Gained } {
  const next: Stash = { ...s, stars: { ...s.stars } };
  const best = end.best?.[seat] ?? {};
  const add = end.add?.[seat] ?? {};
  const gained: Gained = { stars: 0, newStars: 0, tank: null, paint: null, best: null };
  if ((best.hit ?? 0) > s.hit) {
    next.hit = best.hit;
    if (s.hit) gained.best = 'hit';
  }
  if (mode === 'hill' && (add.rivals ?? 0) > s.hill) {
    next.hill = add.rivals;
    gained.best = 'hill';
  }
  if (typeof mode === 'object' && !s.stars[mode.battle]) next.lost = end.winner === seat ? 0 : s.lost + 1;
  if (typeof mode === 'object' && end.winner === seat) {
    const was = s.stars[mode.battle] ?? 0;
    gained.stars = starsFor(mode.battle, best.health ?? 0, add.volleys ?? 99);
    gained.newStars = Math.max(0, gained.stars - was);
    next.stars[mode.battle] = Math.max(was, gained.stars);
    if (!was && mode.battle >= OPEN_FIRST) {
      next.today = (s.day === today ? s.today : 0) + 1;
      next.day = today;
    }
    next.total = s.total + gained.newStars;
    const tank = TANKS.findIndex((t) => t.after === won(next) && t.after > won(s));
    if (tank > 0) gained.tank = tank;
    const paint = PAINTS.reduce((n, p, i) => (p.stars <= next.total && p.stars > s.total ? i : n), 0);
    if (paint > 0) gained.paint = paint;
  }
  return { stash: next, gained };
}

/** Two saves of one pupil (this device's and one saved elsewhere): the best of both. */
export function mergeStash(mine: Stash, theirs: Stash): Stash {
  const stars: Record<string, number> = { ...theirs.stars };
  for (const [k, n] of Object.entries(mine.stars)) stars[k] = Math.max(n, stars[k] ?? 0);
  const [day, today] = mine.day === theirs.day ? [mine.day, Math.max(mine.today, theirs.today)] : mine.day > theirs.day ? [mine.day, mine.today] : [theirs.day, theirs.today];
  return { ...mine, stars, day, today, hill: Math.max(mine.hill, theirs.hill), hit: Math.max(mine.hit, theirs.hit), seen: mine.seen || theirs.seen, total: Object.values(stars).reduce((a, b) => a + b, 0) };
}
