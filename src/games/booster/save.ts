/**
 * What Booster Draft keeps for a pupil (docs/BOOSTER-PLAN.md), in the shared two-player save (`stash`). It decides only which
 * tables are open, stickers, wrappers and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { CARDS } from '../../../shared/booster/cards';
import { MOST_HELP, NEW_A_DAY, TOUR, TOUR_OPEN, WRAPPERS } from '../../../shared/booster/config';
import type { Parade } from '../../../shared/booster/parade';
import type { Table } from '../../../shared/booster/table';
import type { DuoBackend } from '../../duo/backend';

export interface BoosterSave {
  /** Stars for each Tour table: 1 top half, 2 second or better, 4 first. */
  stars: Record<string, number>;
  misses: Record<string, number>;
  /** New tables cleared on an NZ day, past the first few. */
  day: { date: string; n: number };
  wrapper: number;
  /** Creatures kept at least once, and those grown to level 3. */
  got: number[];
  gold: number[];
  /** For the boards. */
  beaten: number;
  far: number;
  stickers: number;
  /** A Tour table and a Parade to go on with. */
  going: { stop: number; table: Table } | null;
  parade: Parade | null;
  guided: boolean;
}
export const freshSave = (): BoosterSave => ({ stars: {}, misses: {}, day: { date: '', n: 0 }, wrapper: 0, got: [], gold: [], beaten: 0, far: 0, stickers: 0, going: null, parade: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < TOUR.length).map(([k, n]) => [k, num(n, high)]));
const list = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < CARDS.length))].sort((a, b) => a - b) : []);
const tidy = (s: BoosterSave): BoosterSave => ({ ...s, beaten: Object.values(s.stars).filter((x) => x & 1).length, stickers: s.got.length + s.gold.length });

export function readSave(raw: unknown): BoosterSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const going = r.going && Array.isArray(r.going.table?.seats) && r.going.table.seats.length > 1 && num(r.going.stop) < TOUR.length ? { stop: num(r.going.stop), table: r.going.table as Table } : null;
  const parade = r.parade && Array.isArray(r.parade.line) && num(r.parade.hearts) > 0 && num(r.parade.at) > 0 ? (r.parade as Parade) : null;
  return tidy({
    stars: nums(r.stars, 7), misses: nums(r.misses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) }, wrapper: num(r.wrapper, WRAPPERS.length - 1),
    got: list(r.got), gold: list(r.gold), beaten: 0, far: num(r.far, 999), stickers: 0, going, parade, guided: r.guided === true,
  });
}
/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: BoosterSave, kept: BoosterSave): BoosterSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return tidy({ ...mine, stars, misses: { ...kept.misses, ...mine.misses }, day, got: list([...mine.got, ...kept.got]), gold: list([...mine.gold, ...kept.gold]), far: Math.max(mine.far, kept.far), guided: mine.guided || kept.guided });
}

export interface Today { date: string; unlimited: boolean; double: boolean }
export const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
export const allStars = (s: BoosterSave) => Object.values(s.stars).reduce((n, x) => n + starCount(x), 0);
export const cleared = (s: BoosterSave, stop: number) => !!((s.stars[stop] ?? 0) & 1);
export const nextStop = (s: BoosterSave) => { const n = TOUR.findIndex((_, i) => !cleared(s, i)); return n < 0 ? null : n; };
/** New tables still to be had today (null: no limit). */
export function newToday(s: BoosterSave, today: Today): number | null {
  if (today.unlimited) return null;
  return Math.max(0, NEW_A_DAY * (today.double ? 2 : 1) - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'cleared' | 'open' | 'tomorrow' | 'later';
export function openStop(s: BoosterSave, stop: number, today: Today): Open {
  if (cleared(s, stop)) return 'cleared';
  if (stop !== nextStop(s)) return 'later';
  return stop < TOUR_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}
/** The stars a place wins: 1 top half, 2 second or better, 4 first. */
export const starsFor = (place: number, seats: number) => (place <= seats / 2 ? 1 | (place <= 2 ? 2 : 0) | (place === 1 ? 4 : 0) : 0);
/** Stickers from a game: everything kept, and gold for a creature at level 3. */
export const withStickers = (s: BoosterSave, seen: readonly number[], gold: readonly number[]): BoosterSave => ({ ...s, got: list([...s.got, ...seen]), gold: list([...s.gold, ...gold]) });

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: BoosterSave, private changed: (s: BoosterSave) => void) {}

  put(change: (s: BoosterSave) => BoosterSave) {
    this.save = tidy(change(this.save));
    this.changed(this.save);
    void this.send();
  }
  private async send() {
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      for (let tries = 0; tries < 4; tries++) {
        this.again = false;
        try {
          const r = await this.backend.save(this.version, this.save as unknown as Record<string, unknown>);
          this.version = r.version;
          if (!r.ok) {
            this.save = joinSaves(this.save, readSave(r.stash));
            this.changed(this.save);
          } else if (!this.again) return;
          else tries = 0;
        } catch {
          await new Promise((ok) => setTimeout(ok, 1500 * (tries + 1)));
        }
      }
    } finally {
      this.busy = false;
    }
  }
}
