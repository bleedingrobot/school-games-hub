/**
 * What Tower Tussle keeps for a pupil (docs/TUSSLE-PLAN.md), in the shared two-player save (`stash`). It decides only which
 * rivals are open, cards, looks and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { BRICKS, CLIMB_MEND, CLIMB_MOST, FLAGS, MOST_HELP, NEW_RIVALS_A_DAY, RIVALS, RIVALS_OPEN, ROOFS, type Look } from '../../../shared/tussle/config';
import type { DuoBackend } from '../../duo/backend';

export interface TowerLook { bricks: number; roof: number; flag: number }
export interface TussleSave {
  /** Stars for each rival: 1 beat them, 2 with a wall still up, 4 quickly. */
  stars: Record<string, number>;
  losses: Record<string, number>;
  /** New rivals beaten on an NZ day, past the first few. */
  day: { date: string; n: number };
  look: TowerLook;
  /** For the boards: most blocks knocked off in one round, highest floor climbed, rivals beaten. */
  bump: number;
  climb: number;
  beaten: number;
  /** A climb to go on with. */
  floor: { floor: number; tower: number } | null;
  guided: boolean;
}

export const freshSave = (): TussleSave => ({ stars: {}, losses: {}, day: { date: '', n: 0 }, look: { bricks: 0, roof: 0, flag: 0 }, bump: 0, climb: 0, beaten: 0, floor: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < RIVALS.length).map(([k, n]) => [k, num(n, high)]));
const beatenIn = (stars: Record<string, number>) => Object.values(stars).filter((s) => s & 1).length;

export function readSave(raw: unknown): TussleSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const stars = nums(r.stars, 7);
  const tower = num(r.floor?.tower, CLIMB_MOST + CLIMB_MEND);
  return {
    stars, losses: nums(r.losses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) },
    look: { bricks: num(r.look?.bricks, BRICKS.length - 1), roof: num(r.look?.roof, ROOFS.length - 1), flag: num(r.look?.flag, FLAGS.length - 1) },
    bump: num(r.bump, 999), climb: num(r.climb, 999), beaten: beatenIn(stars),
    floor: tower && num(r.floor?.floor) > 1 ? { floor: num(r.floor.floor, 999), tower } : null, guided: r.guided === true,
  };
}

/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: TussleSave, kept: TussleSave): TussleSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return {
    ...mine, stars, losses: { ...kept.losses, ...mine.losses }, day, bump: Math.max(mine.bump, kept.bump), climb: Math.max(mine.climb, kept.climb),
    beaten: beatenIn(stars), guided: mine.guided || kept.guided,
  };
}

export interface Today { date: string; unlimited: boolean; double: boolean }

export const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
export const allStars = (s: TussleSave) => Object.values(s.stars).reduce((n, x) => n + starCount(x), 0);
export const beat = (s: TussleSave, rival: number) => !!((s.stars[rival] ?? 0) & 1);
/** The rivals beaten, whose cards are in the pupil's deck. */
export const wonFrom = (s: TussleSave) => RIVALS.flatMap((_, i) => (beat(s, i) ? [i] : []));
export const nextRival = (s: TussleSave) => { const n = RIVALS.findIndex((_, i) => !beat(s, i)); return n < 0 ? null : n; };
/** New rivals still to be had today (null: no limit). */
export function newToday(s: TussleSave, today: Today): number | null {
  if (today.unlimited) return null;
  const all = NEW_RIVALS_A_DAY * (today.double ? 2 : 1);
  return Math.max(0, all - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'beaten' | 'open' | 'tomorrow' | 'later';
export function openRival(s: TussleSave, rival: number, today: Today): Open {
  if (beat(s, rival)) return 'beaten';
  if (rival !== nextRival(s)) return 'later';
  return rival < RIVALS_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}
export const owns = (s: TussleSave, look: Look) => allStars(s) >= (look.stars ?? 0);
export const LOOKS: readonly Look[] = [...BRICKS, ...ROOFS, ...FLAGS];

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: TussleSave, private changed: (s: TussleSave) => void) {}

  put(change: (s: TussleSave) => TussleSave) {
    this.save = change(this.save);
    this.save = { ...this.save, beaten: beatenIn(this.save.stars) };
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
        } catch {
          await new Promise((ok) => setTimeout(ok, 1500 * (tries + 1)));
        }
      }
    } finally {
      this.busy = false;
    }
  }
}
