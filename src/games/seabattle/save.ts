/**
 * What Sea Battle keeps for a pupil (docs/SEABATTLE-PLAN.md), in the shared two-player save (`stash`). It decides only which
 * captains are open, looks and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { BALLS, CAPTAINS, CAPTAINS_OPEN, CREWS, MOST_HELP, NEW_CAPTAINS_A_DAY, PAINTS, VOYAGE_FLEET, type Look } from '../../../shared/seabattle/config';
import type { DuoBackend } from '../../duo/backend';

export interface SeaSave {
  /** Stars for each captain: 1 beat them, 2 with two boats afloat, 4 quickly. */
  stars: Record<string, number>;
  losses: Record<string, number>;
  /** New captains beaten on an NZ day, past the first few. */
  day: { date: string; n: number };
  look: { paint: number; crew: number; ball: number };
  /** For the boards: boats sunk ever, most hits in a row, longest voyage, captains beaten. */
  sunk: number;
  streak: number;
  voyage: number;
  beaten: number;
  /** A voyage to go on with. */
  leg: { leg: number; boats: number[] } | null;
  guided: boolean;
}

export const freshSave = (): SeaSave => ({ stars: {}, losses: {}, day: { date: '', n: 0 }, look: { paint: 0, crew: 0, ball: 0 }, sunk: 0, streak: 0, voyage: 0, beaten: 0, leg: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < CAPTAINS.length).map(([k, n]) => [k, num(n, high)]));
const beatenIn = (stars: Record<string, number>) => Object.values(stars).filter((s) => s & 1).length;

export function readSave(raw: unknown): SeaSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const stars = nums(r.stars, 7);
  const boats = Array.isArray(r.leg?.boats) ? r.leg.boats.filter((n: number) => VOYAGE_FLEET.includes(n)).slice(0, VOYAGE_FLEET.length) : [];
  return {
    stars, losses: nums(r.losses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) },
    look: { paint: num(r.look?.paint, PAINTS.length - 1), crew: num(r.look?.crew, CREWS.length - 1), ball: num(r.look?.ball, BALLS.length - 1) },
    sunk: num(r.sunk), streak: num(r.streak, 100), voyage: num(r.voyage, 999), beaten: beatenIn(stars),
    leg: boats.length && num(r.leg?.leg) > 1 ? { leg: num(r.leg.leg, 999), boats } : null, guided: r.guided === true,
  };
}

/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: SeaSave, kept: SeaSave): SeaSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return {
    ...mine, stars, losses: { ...kept.losses, ...mine.losses }, day, sunk: Math.max(mine.sunk, kept.sunk), streak: Math.max(mine.streak, kept.streak),
    voyage: Math.max(mine.voyage, kept.voyage), beaten: beatenIn(stars), guided: mine.guided || kept.guided,
  };
}

export interface Today { date: string; unlimited: boolean; double: boolean }

export const beat = (s: SeaSave, captain: number) => !!((s.stars[captain] ?? 0) & 1);
export const nextCaptain = (s: SeaSave) => { const n = CAPTAINS.findIndex((_, i) => !beat(s, i)); return n < 0 ? null : n; };
/** New captains still to be had today (null: no limit). */
export function newToday(s: SeaSave, today: Today): number | null {
  if (today.unlimited) return null;
  const all = NEW_CAPTAINS_A_DAY * (today.double ? 2 : 1);
  return Math.max(0, all - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'beaten' | 'open' | 'tomorrow' | 'later';
export function openCaptain(s: SeaSave, captain: number, today: Today): Open {
  if (beat(s, captain)) return 'beaten';
  if (captain !== nextCaptain(s)) return 'later';
  return captain < CAPTAINS_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}
export const owns = (s: SeaSave, look: Look) => look.win === undefined || beat(s, look.win);

/** The look a captain gives when beaten, if it gives one. */
export function prizeOf(captain: number): { kind: 'paint' | 'crew' | 'ball'; index: number; name: string } | null {
  for (const [kind, list] of [['paint', PAINTS], ['crew', CREWS], ['ball', BALLS]] as const) {
    const index = (list as readonly Look[]).findIndex((l) => l.win === captain);
    if (index >= 0) return { kind, index, name: list[index].name };
  }
  return null;
}

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: SeaSave, private changed: (s: SeaSave) => void) {}

  put(change: (s: SeaSave) => SeaSave) {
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
