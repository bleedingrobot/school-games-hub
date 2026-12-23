/**
 * What Cuttle Cove keeps for a pupil (docs/CUTTLE-PLAN.md), in the shared two-player save (`stash`). It decides only which
 * rivals are open, looks and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { BACKS, MOST_AIR, MOST_HELP, MOST_PEARLS, NEW_RIVALS_A_DAY, RIVALS, RIVALS_OPEN, TABLES, type Look } from '../../../shared/cuttle/config';
import type { DuoBackend } from '../../duo/backend';

export interface MyLook { back: number; table: number }
export interface CuttleSave {
  /** Stars for each rival: 1 beat them, 2 with their points kept low, 4 quickly. */
  stars: Record<string, number>;
  losses: Record<string, number>;
  /** New rivals beaten on an NZ day, past the first few. */
  day: { date: string; n: number };
  look: MyLook;
  /** For the boards: rivals beaten, stars won, deepest dive, fewest turns in a win (0: none yet). */
  beaten: number;
  total: number;
  deep: number;
  quick: number;
  /** A dive to go on with. */
  dive: { dive: number; air: number; pearls: number } | null;
  guided: boolean;
}

export const freshSave = (): CuttleSave => ({ stars: {}, losses: {}, day: { date: '', n: 0 }, look: { back: 0, table: 0 }, beaten: 0, total: 0, deep: 0, quick: 0, dive: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < RIVALS.length).map(([k, n]) => [k, num(n, high)]));
const beatenIn = (stars: Record<string, number>) => Object.values(stars).filter((s) => s & 1).length;
export const starCount = (s: number) => [1, 2, 4].filter((b) => s & b).length;
const starsIn = (stars: Record<string, number>) => Object.values(stars).reduce((n, x) => n + starCount(x), 0);
/** The fewer turns of two (0: no win yet). */
export const quicker = (a: number, b: number) => (a && b ? Math.min(a, b) : a || b);

export function readSave(raw: unknown): CuttleSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const stars = nums(r.stars, 7);
  const air = num(r.dive?.air, MOST_AIR);
  return {
    stars, losses: nums(r.losses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) },
    look: { back: num(r.look?.back, BACKS.length - 1), table: num(r.look?.table, TABLES.length - 1) },
    beaten: beatenIn(stars), total: starsIn(stars), deep: num(r.deep, 999), quick: num(r.quick, 99),
    dive: air && num(r.dive?.dive) > 0 ? { dive: num(r.dive.dive, 999), air, pearls: num(r.dive.pearls, MOST_PEARLS) } : null, guided: r.guided === true,
  };
}

/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: CuttleSave, kept: CuttleSave): CuttleSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return {
    ...mine, stars, losses: { ...kept.losses, ...mine.losses }, day, deep: Math.max(mine.deep, kept.deep), quick: quicker(mine.quick, kept.quick),
    beaten: beatenIn(stars), total: starsIn(stars), guided: mine.guided || kept.guided,
  };
}

export interface Today { date: string; unlimited: boolean; double: boolean }

export const beat = (s: CuttleSave, rival: number) => !!((s.stars[rival] ?? 0) & 1);
export const nextRival = (s: CuttleSave) => { const n = RIVALS.findIndex((_, i) => !beat(s, i)); return n < 0 ? null : n; };
/** New rivals still to be had today (null: no limit). */
export function newToday(s: CuttleSave, today: Today): number | null {
  if (today.unlimited) return null;
  const all = NEW_RIVALS_A_DAY * (today.double ? 2 : 1);
  return Math.max(0, all - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'beaten' | 'open' | 'tomorrow' | 'later';
export function openRival(s: CuttleSave, rival: number, today: Today): Open {
  if (beat(s, rival)) return 'beaten';
  if (rival !== nextRival(s)) return 'later';
  return rival < RIVALS_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}
export const owns = (s: CuttleSave, look: Look) => s.total >= (look.stars ?? 0);
export const LOOKS: readonly Look[] = [...BACKS, ...TABLES];

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: CuttleSave, private changed: (s: CuttleSave) => void) {}

  put(change: (s: CuttleSave) => CuttleSave) {
    this.save = change(this.save);
    this.save = { ...this.save, beaten: beatenIn(this.save.stars), total: starsIn(this.save.stars) };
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
