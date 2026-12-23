/**
 * What Rumblewild keeps for a pupil (docs/RUMBLE-PLAN.md), in the shared two-player save (`stash`). It decides only which rivals
 * are open, cards and boards; everything that counts is the server's. Two devices' saves are joined, best of each.
 */
import { CARDS, cardNumber, CREWS, type CrewId } from '../../../shared/rumble/cards';
import { DECK_COPIES, goodDeck, HEARTS, MOST_HELP, NEW_RIVALS_A_DAY, RIVALS, RIVALS_OPEN, starterDeck, TREASURE_MOST } from '../../../shared/rumble/config';
import { readTreasures } from '../../../shared/rumble/duo';
import type { DuoBackend } from '../../duo/backend';

/** A Wild Run to go on with. */
export interface Run { leg: number; hearts: number; most: number; treasures: Record<string, number>; crew: CrewId }

export interface RumbleSave {
  /** Stars for each rival: 1 beat them, 2 with hearts to spare, 4 quickly. */
  stars: Record<string, number>;
  losses: Record<string, number>;
  /** New rivals beaten on an NZ day, past the first few. */
  day: { date: string; n: number };
  crew: CrewId;
  /** The pupil's own cards for a crew; none: the ready-made ones. */
  decks: Record<string, number[]>;
  /** For the boards: rivals beaten, most beaten in one Wild Run, biggest bonk on a champion. */
  beaten: number;
  best: number;
  bonk: number;
  run: Run | null;
  guided: boolean;
}

export const freshSave = (): RumbleSave => ({ stars: {}, losses: {}, day: { date: '', n: 0 }, crew: 0, decks: {}, beaten: 0, best: 0, bonk: 0, run: null, guided: false });

const num = (v: unknown, high = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(high, Math.floor(v))) : 0);
const nums = (v: unknown, high: number) => Object.fromEntries(Object.entries((v && typeof v === 'object' ? v : {}) as object).filter(([k]) => /^\d+$/.test(k) && Number(k) < RIVALS.length).map(([k, n]) => [k, num(n, high)]));
const beatenIn = (stars: Record<string, number>) => Object.values(stars).filter((s) => s & 1).length;

export function readSave(raw: unknown): RumbleSave {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const stars = nums(r.stars, 7);
  const most = Math.max(HEARTS, num(r.run?.most, HEARTS + 3 * TREASURE_MOST));
  const save: RumbleSave = {
    stars, losses: nums(r.losses, MOST_HELP), day: { date: typeof r.day?.date === 'string' ? r.day.date : '', n: num(r.day?.n) },
    crew: num(r.crew, CREWS.length - 1) as CrewId, decks: Object.fromEntries(CREWS.flatMap((_, i) => (goodDeck(r.decks?.[i], i as CrewId) ? [[i, r.decks[i]]] : []))),
    beaten: beatenIn(stars), best: num(r.best, 999), bonk: num(r.bonk, 100),
    run: num(r.run?.leg) > 1 && num(r.run?.hearts) > 0 ? { leg: num(r.run.leg, 999), hearts: Math.min(most, num(r.run.hearts)), most, treasures: readTreasures(r.run.treasures), crew: num(r.run.crew, CREWS.length - 1) as CrewId } : null,
    guided: r.guided === true,
  };
  if (!hasCrew(save, save.crew)) save.crew = 0;
  return save;
}

/** Two devices' saves as one: nothing won is ever lost. */
export function joinSaves(mine: RumbleSave, kept: RumbleSave): RumbleSave {
  const stars = { ...kept.stars };
  for (const [k, s] of Object.entries(mine.stars)) stars[k] = (stars[k] ?? 0) | s;
  const day = mine.day.date === kept.day.date ? { date: mine.day.date, n: Math.max(mine.day.n, kept.day.n) } : mine.day.date > kept.day.date ? mine.day : kept.day;
  return {
    ...mine, stars, losses: { ...kept.losses, ...mine.losses }, day, decks: { ...kept.decks, ...mine.decks }, beaten: beatenIn(stars),
    best: Math.max(mine.best, kept.best), bonk: Math.max(mine.bonk, kept.bonk), guided: mine.guided || kept.guided,
  };
}

export interface Today { date: string; unlimited: boolean; double: boolean }

export const beat = (s: RumbleSave, rival: number) => !!((s.stars[rival] ?? 0) & 1);
export const nextRival = (s: RumbleSave) => { const n = RIVALS.findIndex((_, i) => !beat(s, i)); return n < 0 ? null : n; };
/** New rivals still to be had today (null: no limit). */
export function newToday(s: RumbleSave, today: Today): number | null {
  if (today.unlimited) return null;
  return Math.max(0, NEW_RIVALS_A_DAY * (today.double ? 2 : 1) - (s.day.date === today.date ? s.day.n : 0));
}
export type Open = 'beaten' | 'open' | 'tomorrow' | 'later';
export function openRival(s: RumbleSave, rival: number, today: Today): Open {
  if (beat(s, rival)) return 'beaten';
  if (rival !== nextRival(s)) return 'later';
  return rival < RIVALS_OPEN || newToday(s, today) !== 0 ? 'open' : 'tomorrow';
}

/** Which rival wins a card or a crew (-1: nobody, it comes with the crew). */
const CARD_FROM = CARDS.map((c) => RIVALS.findIndex((r) => 'card' in r.prize && r.prize.card === c.id));
const CREW_FROM = CREWS.map((_, i) => RIVALS.findIndex((r) => 'crew' in r.prize && r.prize.crew === i));
export const crewFrom = (crew: number) => CREW_FROM[crew];
export const cardFrom = (card: number) => { const c = CARDS[card]; return c.basic && c.crew !== null ? CREW_FROM[c.crew] : CARD_FROM[card]; };
export function hasCrew(s: RumbleSave, crew: number) { return CREW_FROM[crew] < 0 || beat(s, CREW_FROM[crew]); }
export const owns = (s: RumbleSave, card: number) => {
  const c = CARDS[card];
  return !c.token && (c.basic ? c.crew === null || hasCrew(s, c.crew) : beat(s, CARD_FROM[card]));
};
export const cardsOwned = (s: RumbleSave) => CARDS.filter((_, i) => owns(s, i)).length;
export const deckOf = (s: RumbleSave, crew: CrewId): number[] => s.decks[crew] ?? starterDeck(crew);

/** The plainest cards first: what makes room for a newly won one. */
const PLAIN = ['mouse', 'snail', 'pup', 'llama', 'newt', 'goat', 'rhino'].map(cardNumber);
/** The deck with two of a new card in, in place of the plainest ones. */
export function withCard(deck: readonly number[], card: number): number[] {
  const next = [...deck];
  while (next.filter((n) => n === card).length < DECK_COPIES) {
    const out = PLAIN.find((n) => n !== card && next.includes(n)) ?? next.find((n) => n !== card);
    if (out === undefined) break;
    next.splice(next.indexOf(out), 1, card);
  }
  return next;
}

/** Keeps the save on the server, one save at a time, joining with another device's when they clash. */
export class Keeper {
  private busy = false;
  private again = false;
  constructor(private backend: DuoBackend, private version: number, public save: RumbleSave, private changed: (s: RumbleSave) => void) {}

  put(change: (s: RumbleSave) => RumbleSave) {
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
