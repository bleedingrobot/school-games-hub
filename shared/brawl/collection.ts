/**
 * What a pupil has done in Bolt Brawlers (docs/plans/brawl/CONTRACT.md "Garage"): rival records and medals, the bolts to spend,
 * the robot's parts, and which rivals are open (one new rival a day). The server works everything out from replayed fights; the
 * preview uses the same functions. Built like Falcon Flight's collection.ts.
 *
 * The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
 *   rivals."1".."12".{ wins, losses, medal, bestHp (best power left % in a win), firstWinDay (NZ day, or null) }, bolts (to spend),
 *   boltsTotal (every bolt banked), wins (fights won), supersLanded, flawless (rounds won without losing power), bestCombo,
 *   champions (champions beaten: Boiler Bob, Volt Queen, Mega Bolt), guideDone, gear { armour, core, charger, uppercut, spin,
 *   paints, tops, paint, top }, boltsBanked { day, n }. Also kept: fights (every fight saved) and ask (the Garage question in play:
 *   see server.ts).
 *
 * Exports (keep stable):
 *   Progress, RivalRecord, FightSummary, Unlocks, Ask
 *   emptyProgress(), readProgress(raw), publicProgress(p), rivalRecord(p, id), rivalsBeaten(p), golds(p), championsBeaten(p)
 *   rivalOpen(p, n, today, unlimited?, double?), opensTomorrow(p, today, unlimited?, double?), boltsLeftToday(p, today)
 *   addFight(p, fight, today, unlimited?, double?) -> { progress, unlocks }
 *   buyItem(p, id), sellItem(p, id), fitItem(p, { paint?, top? }) -> Progress | GarageRefusal   (garage.ts does the sums)
 *   nextStep(p, today, unlimited?, double?) -> string
 */
import { BOLTS_A_DAY, GOLD_HP_PCT } from './config';
import type { Medal } from './engine';
import { buyPart, emptyGear, fitLook, fixGear, partById, priceOf, sellPart, type GarageRefusal, type GearState } from './garage';
import { turnsToday } from '../unlimited';
import type { Question } from '../maths/skillPack';
import { RIVALS, rivalById } from './rivals';

export interface RivalRecord {
  wins: number;
  losses: number;
  medal: Medal | null;
  /** Most power left (% of max) at the end of a win. */
  bestHp: number;
  /** The NZ day this rival was first beaten (the next rival opens the day after). */
  firstWinDay: string | null;
}

/** A question asked before a Garage purchase (kept so a refresh can't be used to look at the answer: only the server sees `question`). */
export interface Ask {
  item: string;
  question: Question;
  /** When it was asked, ms since 1970 (also makes the answer's `once` key). */
  at: number;
}

export interface Progress {
  rivals: Record<string, RivalRecord>;
  /** Bolts to spend, and every bolt ever banked. */
  bolts: number;
  boltsTotal: number;
  /** Fights won (all rivals, all goes). */
  wins: number;
  supersLanded: number;
  /** Rounds won without losing any power. */
  flawless: number;
  bestCombo: number;
  /** Champions beaten (Boiler Bob, Volt Queen, Mega Bolt): 0 to 3. */
  champions: number;
  guideDone: boolean;
  /** Fights saved (won or lost). */
  fights: number;
  gear: GearState;
  /** Bolts banked from rematches (anything but a first win) on one NZ day (capped at BOLTS_A_DAY). */
  boltsBanked: { day: string; n: number };
  ask?: Ask;
}

export const emptyProgress = (): Progress => ({
  rivals: {}, bolts: 0, boltsTotal: 0, wins: 0, supersLanded: 0, flawless: 0, bestCombo: 0, champions: 0, guideDone: false, fights: 0,
  gear: emptyGear(), boltsBanked: { day: '', n: 0 },
});

/** A saved progress with every field the game now has. */
export function readProgress(raw: Partial<Progress> | null | undefined): Progress {
  const e = emptyProgress();
  if (!raw) return e;
  return { ...e, ...raw, rivals: { ...raw.rivals }, gear: fixGear(raw.gear), boltsBanked: { ...e.boltsBanked, ...raw.boltsBanked } };
}

/** The progress as the browser may see it: no kept Garage question (it holds the answer). */
export function publicProgress(p: Progress): Omit<Progress, 'ask'> {
  const { ask: _ask, ...rest } = readProgress(p);
  return rest;
}

const blank = (): RivalRecord => ({ wins: 0, losses: 0, medal: null, bestHp: 0, firstWinDay: null });
export const rivalRecord = (p: Progress, id: string): RivalRecord => ({ ...blank(), ...p.rivals[id] });
export const rivalsBeaten = (p: Progress): number => RIVALS.filter((r) => rivalRecord(p, r.id).wins > 0).length;
export const golds = (p: Progress): number => RIVALS.filter((r) => rivalRecord(p, r.id).medal === 'gold').length;
export const championsBeaten = (p: Progress): number => RIVALS.filter((r) => r.champion && rivalRecord(p, r.id).wins > 0).length;

/** New rivals first beaten on NZ day `day`. */
const newToday = (p: Progress, day: string): number => RIVALS.filter((r) => rivalRecord(p, r.id).firstWinDay === day).length;

/**
 * Rival 1 is always open. Rival n opens on an NZ day after the day rival n−1 was first beaten, or straight away on the teacher's
 * "Unlimited today". A rival once beaten stays open. A Century Chest Double Turns Day (`double`) lets two new rivals open today.
 * (Falcon Flight's waveOpen.)
 */
export function rivalOpen(p: Progress, n: number, today: string, unlimited = false, double = false): boolean {
  const def = RIVALS.find((r) => r.n === n);
  if (!def) return false;
  if (n === 1 || rivalRecord(p, def.id).wins > 0) return true;
  const before = RIVALS.find((r) => r.n === n - 1)!;
  const rec = rivalRecord(p, before.id);
  if (rec.wins === 0) return false;
  const day = rec.firstWinDay;
  return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}

/** Is the next rival waiting for tomorrow (beat the one before it today)? */
export function opensTomorrow(p: Progress, today: string, unlimited = false, double = false): boolean {
  const next = RIVALS.find((r) => !rivalOpen(p, r.n, today, unlimited, double));
  if (!next) return false;
  const before = RIVALS.find((r) => r.n === next.n - 1);
  return !!before && rivalRecord(p, before.id).wins > 0;
}

/** Bolts rematches can still bank today. */
export const boltsLeftToday = (p: Progress, today: string): number => Math.max(0, BOLTS_A_DAY - (p.boltsBanked.day === today ? p.boltsBanked.n : 0));

/** One finished fight, as the server sees it after replaying and marking it. */
export interface FightSummary {
  rival: string;
  gentle: boolean;
  maths: boolean;
  outcome: 'won' | 'lost';
  medal: Medal | null;
  /** Power left at the end (% of max), bolts earned, hits landed, best combo, Supers landed, rounds won without losing power. */
  hpLeftPct: number;
  bolts: number;
  hits: number;
  bestCombo: number;
  supersLanded: number;
  flawlessRounds: number;
}

export interface Unlocks {
  firstWin: boolean;
  newGold: boolean;
  /** A better medal than before. */
  newMedal: boolean;
  /** The next rival is open now (Unlimited today or a Double Turns Day), or opens tomorrow. */
  newRival: boolean;
  rivalTomorrow: boolean;
  /** A champion beaten for the first time. */
  championDown: boolean;
  lost: boolean;
  /** Bolts this fight earned, and how many were banked (rematches: capped a day). */
  boltsEarned: number;
  boltsBanked: number;
  /** Today's rematch bolts ran out (BOLTS_A_DAY). */
  capped: boolean;
}

const RANK: Record<Medal, number> = { bronze: 1, silver: 2, gold: 3 };

/** Adds a finished fight on NZ day `today`. Returns a new object; the old one is unchanged. */
export function addFight(before: Progress, fight: FightSummary, today: string, unlimited = false, double = false): { progress: Progress; unlocks: Unlocks } {
  const was = readProgress(before);
  const rec = rivalRecord(was, fight.rival);
  const def = rivalById(fight.rival);
  const won = fight.outcome === 'won';
  const p: Progress = { ...was, rivals: { ...was.rivals }, gear: fixGear(was.gear), boltsBanked: { ...was.boltsBanked } };
  delete p.ask;
  const firstWin = won && rec.wins === 0;
  const medal = won && fight.medal && (rec.medal === null || RANK[fight.medal] > RANK[rec.medal]) ? fight.medal : rec.medal;
  p.rivals[fight.rival] = won
    ? { wins: rec.wins + 1, losses: rec.losses, medal, bestHp: Math.max(rec.bestHp, fight.hpLeftPct), firstWinDay: rec.firstWinDay ?? today }
    : { ...rec, losses: rec.losses + 1 };
  // Bolts: a first win always pays in full; anything else banks up to BOLTS_A_DAY a day.
  let banked = fight.bolts;
  if (!firstWin) {
    banked = Math.min(fight.bolts, boltsLeftToday(was, today));
    const had = was.boltsBanked.day === today ? was.boltsBanked.n : 0;
    p.boltsBanked = { day: today, n: had + banked };
  }
  p.bolts = was.bolts + banked;
  p.boltsTotal = was.boltsTotal + banked;
  if (won) p.wins = was.wins + 1;
  p.supersLanded = was.supersLanded + fight.supersLanded;
  p.flawless = was.flawless + fight.flawlessRounds;
  p.bestCombo = Math.max(was.bestCombo, fight.bestCombo);
  p.champions = championsBeaten(p);
  p.fights = was.fights + 1;
  p.guideDone = true;
  const n = def?.n ?? 0;
  const nextOpenNow = won && n > 0 && n < RIVALS.length && rivalOpen(p, n + 1, today, unlimited, double);
  const wasOpen = n > 0 && n < RIVALS.length && rivalOpen(was, n + 1, today, unlimited, double);
  return {
    progress: p,
    unlocks: {
      firstWin,
      newGold: won && fight.medal === 'gold' && rec.medal !== 'gold',
      newMedal: won && medal !== rec.medal,
      newRival: nextOpenNow && !wasOpen,
      rivalTomorrow: firstWin && n < RIVALS.length && !nextOpenNow,
      championDown: firstWin && !!def?.champion,
      lost: !won,
      boltsEarned: fight.bolts,
      boltsBanked: banked,
      capped: banked < fight.bolts,
    },
  };
}

// ---- the Garage ----------------------------------------------------------------------------------------------------------------

export const buyItem = (p: Progress, id: string): Progress | GarageRefusal => buyPart(p, id);
export const sellItem = (p: Progress, id: string): Progress | GarageRefusal => sellPart(p, id);
export const fitItem = (p: Progress, look: { paint?: string; top?: string | null }): Progress | GarageRefusal => fitLook(p, look);

/** The next part worth buying that the bolts already cover, as a pupil's sentence (null: nothing yet). */
function affordable(p: Progress): string | null {
  for (const id of ['uppercut', 'armour', 'core', 'charger', 'spin']) {
    const price = priceOf(p.gear, id);
    const part = partById(id);
    if (price === null || !part || p.bolts < price) continue;
    return `Buy ${part.name} for ${price} bolts`;
  }
  return null;
}

/** The ladder's next-step line: one action, in a pupil's words. */
export function nextStep(raw: Progress, today: string, unlimited = false, double = false): string {
  const p = readProgress(raw);
  const open = RIVALS.find((r) => rivalOpen(p, r.n, today, unlimited, double) && rivalRecord(p, r.id).wins === 0);
  if (open && open.n === 1) return `Fight rival 1: ${open.name}`;
  const buy = affordable(p);
  if (buy) return buy;
  if (open) return `Fight rival ${open.n}: ${open.name}`;
  const notGold = RIVALS.find((r) => rivalRecord(p, r.id).wins > 0 && rivalRecord(p, r.id).medal !== 'gold');
  if (opensTomorrow(p, today, unlimited, double)) {
    return notGold ? `A new rival opens tomorrow. ${goldHint(notGold.name)}` : 'A new rival opens tomorrow. Fight again for more bolts!';
  }
  if (notGold) return goldHint(notGold.name);
  return 'Gold on every rival! You are the Tower Legend.';
}

const goldHint = (name: string): string => `Gold on ${name} needs a 2-0 win with ${GOLD_HP_PCT === 50 ? 'half' : `${GOLD_HP_PCT}%`} your power left.`;
