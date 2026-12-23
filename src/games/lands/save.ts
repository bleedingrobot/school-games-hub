/**
 * What Five Lands keeps for a pupil (docs/LANDS-PLAN.md), in the shared two-player save (`stash`). It decides only which wizards
 * and cards are open, the deck and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { CARDS, goodDeck, MOST_HEARTS, MOST_HELP, NEW_WIZARDS_A_DAY, readyDeck, WIZARDS, WIZARDS_OPEN } from '../../../shared/lands/config';
import type { Pick } from '../../../shared/lands/duo';
import type { DuoBackend } from '../../duo/backend';

export interface LandsSave {
  /** Stars for each wizard: 1 beat them, 2 with plenty of hearts, 4 quickly. */
  stars: Record<string, number>;
  losses: Record<string, number>;
  /** New wizards beaten on an NZ day, past the first few. */
  day: { date: string; n: number };
  /** The two lands in use, and the decks the pupil has changed by hand, by their lands ("0-1"). */
  lands: [number, number];
  decks: Record<string, number[]>;
  /** For the boards: highest tower floor climbed, most hearts left in a win, wizards beaten. */
  floor: number;
  proud: number;
  beaten: number;
  /** A tower climb to go on with. */
  climb: { floor: number; hearts: number } | null;
  guided: boolean;
}

export const freshSave = (): LandsSave => ({ stars: {}, losses: {}, day: { date: '', n: 0 }, lands: [0, 1], decks: {}, floor: 0, proud: 0, beaten: 0, climb: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < WIZARDS.length).map(([k, n]) => [k, num(n, high)]));
const beatenIn = (stars: Record<string, number>) => Object.values(stars).filter((s) => s & 1).length;
export const deckKey = (lands: readonly number[]) => [...lands].sort((a, b) => a - b).join('-');

export function readSave(raw: unknown): LandsSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const stars = nums(r.stars, 7);
  const lands = Array.isArray(r.lands) && r.lands.length === 2 && r.lands[0] !== r.lands[1] && r.lands.every((l: unknown) => Number.isInteger(l) && (l as number) >= 0 && (l as number) < 5) ? r.lands as [number, number] : [0, 1] as [number, number];
  const decks: Record<string, number[]> = {};
  for (const [k, cards] of Object.entries((r.decks && typeof r.decks === 'object' ? r.decks : {}) as object)) if (/^[0-4]-[0-4]$/.test(k) && Array.isArray(cards) && goodDeck(k.split('-').map(Number), cards)) decks[k] = cards;
  return {
    stars, losses: nums(r.losses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) }, lands, decks,
    floor: num(r.floor, 999), proud: num(r.proud, MOST_HEARTS), beaten: beatenIn(stars),
    climb: num(r.climb?.floor) > 1 && num(r.climb?.hearts) > 0 ? { floor: num(r.climb.floor, 999), hearts: num(r.climb.hearts, MOST_HEARTS) } : null, guided: r.guided === true,
  };
}

/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: LandsSave, kept: LandsSave): LandsSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return {
    ...mine, stars, losses: { ...kept.losses, ...mine.losses }, day, decks: { ...kept.decks, ...mine.decks }, floor: Math.max(mine.floor, kept.floor),
    proud: Math.max(mine.proud, kept.proud), beaten: beatenIn(stars), guided: mine.guided || kept.guided,
  };
}

export interface Today { date: string; unlimited: boolean; double: boolean }

export const beat = (s: LandsSave, wizard: number) => !!((s.stars[wizard] ?? 0) & 1);
export const nextWizard = (s: LandsSave) => { const n = WIZARDS.findIndex((_, i) => !beat(s, i)); return n < 0 ? null : n; };
/** New wizards still to beat today (null: as many as you like). */
export function newToday(s: LandsSave, today: Today): number | null {
  if (today.unlimited) return null;
  const all = NEW_WIZARDS_A_DAY * (today.double ? 2 : 1);
  return Math.max(0, all - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'beaten' | 'open' | 'tomorrow' | 'later';
export function openWizard(s: LandsSave, wizard: number, today: Today): Open {
  if (beat(s, wizard)) return 'beaten';
  if (wizard !== nextWizard(s)) return 'later';
  return wizard < WIZARDS_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}

export const owns = (s: LandsSave, card: number) => CARDS[card].win === undefined || beat(s, CARDS[card].win as number);
/** The card a wizard gives when first beaten. */
export const prizeOf = (wizard: number) => CARDS.findIndex((k) => k.win === wizard);
/** The deck in use: the pupil's own for these lands, or one made for them from the cards they have. */
export function deckOf(s: LandsSave, lands: [number, number] = s.lands): Pick {
  const own = s.decks[deckKey(lands)];
  return { lands, cards: own && own.every((n) => owns(s, n)) ? own : readyDeck(lands[0], lands[1], (n) => owns(s, n)) };
}

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: LandsSave, private changed: (s: LandsSave) => void) {}

  put(change: (s: LandsSave) => LandsSave) {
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
