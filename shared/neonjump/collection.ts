/**
 * What a pupil has done in Neon Jump (docs/plans/neonjump/CONTRACT.md "Progress and opening"): levels, medals, chips and
 * gears found, bits to spend, Workshop looks, and which levels are open (one new level a day). Looks only: nothing here
 * changes how Bit Bot plays. The server works everything out from replayed runs; the preview uses the same functions.
 *
 * The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
 *   levels."1".."10".{ finishes, medal, chips[3], gear }, stomps, clean, bitsTotal, doorsRight, owned.
 *
 * Exports (keep stable):
 *   Progress, LevelRecord, Wearing, Look, LookSlot, RunSummary, Unlocks
 *   LOOKS, DEFAULT_WEARING
 *   emptyProgress(), levelRecord(p, id), levelsFinished(p), golds(p), chipsFound(p), gearsFound(p)
 *   levelOpen(p, n, today, unlimited?), opensTomorrow(p, today, unlimited?), replayBitsLeft(p, today)
 *   addRun(p, run, today) -> { progress, unlocks }
 *   lookOpen(p, id), buyLook(p, id) -> Progress | WorkshopRefusal, wearLook(p, slot, id) -> Progress | WorkshopRefusal
 *   nextStep(p, today, unlimited?) -> string
 */
import { BITS_A_DAY, DOOR_BITS, STOMP_BITS } from './config';
import type { Medal } from './engine';
import { turnsToday } from '../unlimited';
import { levelById, LEVELS } from './levels';
import { MEDALS } from './medals';

export type LookSlot = 'visor' | 'antenna' | 'trail' | 'shell';

export interface Look {
  id: string;
  slot: LookSlot;
  name: string;
  /** What it looks like (for the stand-in drawing and the art plan). */
  look: string;
  /** Price in bits and golden gears (0: free). */
  bits: number;
  gears: number;
  /** Earned, not bought: every data chip (Glitch Bot) or gold on every level (Gold Bot). */
  rule?: 'all-chips' | 'all-golds';
}

/** The Workshop (plan section 3): 8 visors, 6 antennas, 6 trails, 4 shells, and the two earned bots. */
export const LOOKS: readonly Look[] = [
  { id: 'visor-cyan', slot: 'visor', name: 'Cyan visor', look: 'the classic glowing cyan visor', bits: 0, gears: 0 },
  { id: 'visor-magenta', slot: 'visor', name: 'Magenta visor', look: 'a hot pink glowing visor', bits: 150, gears: 0 },
  { id: 'visor-lime', slot: 'visor', name: 'Lime visor', look: 'a bright lime green visor', bits: 200, gears: 0 },
  { id: 'visor-red', slot: 'visor', name: 'Red visor', look: 'a red racing visor', bits: 250, gears: 0 },
  { id: 'visor-white', slot: 'visor', name: 'White visor', look: 'a white starlight visor', bits: 300, gears: 0 },
  { id: 'visor-gold', slot: 'visor', name: 'Gold visor', look: 'a shiny gold visor', bits: 350, gears: 0 },
  { id: 'visor-violet', slot: 'visor', name: 'Violet visor', look: 'a deep violet visor', bits: 400, gears: 0 },
  { id: 'visor-rainbow', slot: 'visor', name: 'Rainbow visor', look: 'a visor that cycles through rainbow colours', bits: 500, gears: 1 },
  { id: 'antenna-spark', slot: 'antenna', name: 'Spark antenna', look: 'a thin antenna with a spark on top', bits: 250, gears: 0 },
  { id: 'antenna-dish', slot: 'antenna', name: 'Dish antenna', look: 'a tiny satellite dish', bits: 300, gears: 0 },
  { id: 'antenna-heart', slot: 'antenna', name: 'Heart antenna', look: 'an antenna with a glowing heart', bits: 350, gears: 0 },
  { id: 'antenna-bolt', slot: 'antenna', name: 'Bolt antenna', look: 'a zig-zag lightning bolt', bits: 400, gears: 0 },
  { id: 'antenna-star', slot: 'antenna', name: 'Star antenna', look: 'a spinning neon star', bits: 300, gears: 1 },
  { id: 'antenna-crown', slot: 'antenna', name: 'Crown', look: 'a little glowing crown', bits: 500, gears: 2 },
  { id: 'trail-line', slot: 'trail', name: 'Light line', look: 'a cyan light line behind Bit Bot', bits: 300, gears: 0 },
  { id: 'trail-pixels', slot: 'trail', name: 'Pixel trail', look: 'square pixels that fade away', bits: 400, gears: 0 },
  { id: 'trail-sparks', slot: 'trail', name: 'Spark trail', look: 'orange sparks', bits: 450, gears: 0 },
  { id: 'trail-rainbow', slot: 'trail', name: 'Rainbow trail', look: 'a rainbow ribbon', bits: 600, gears: 0 },
  { id: 'trail-flames', slot: 'trail', name: 'Neon flames', look: 'blue neon flames', bits: 500, gears: 1 },
  { id: 'trail-code', slot: 'trail', name: 'Code trail', look: 'falling green code', bits: 600, gears: 2 },
  { id: 'shell-classic', slot: 'shell', name: 'Classic Bit Bot', look: 'the classic dark shell with cyan edges', bits: 0, gears: 0 },
  { id: 'shell-chrome', slot: 'shell', name: 'Chrome shell', look: 'a mirror-shiny chrome shell', bits: 500, gears: 0 },
  { id: 'shell-carbon', slot: 'shell', name: 'Carbon shell', look: 'a black carbon shell with magenta edges', bits: 600, gears: 0 },
  { id: 'shell-neon', slot: 'shell', name: 'Neon shell', look: 'a see-through shell full of neon light', bits: 800, gears: 3 },
  { id: 'shell-glitch', slot: 'shell', name: 'Glitch Bot', look: 'a purple glitchy robot that flickers', bits: 0, gears: 0, rule: 'all-chips' },
  { id: 'shell-gold', slot: 'shell', name: 'Gold Bot', look: 'a solid gold robot', bits: 0, gears: 0, rule: 'all-golds' },
];

export interface Wearing {
  visor: string;
  antenna: string | null;
  trail: string | null;
  shell: string;
}
export const DEFAULT_WEARING: Wearing = { visor: 'visor-cyan', antenna: null, trail: null, shell: 'shell-classic' };
const FREE = LOOKS.filter((l) => l.bits === 0 && l.gears === 0 && !l.rule).map((l) => l.id);

export interface LevelRecord {
  finishes: number;
  /** Best time with maths on, and with maths off (seconds). */
  best: number | null;
  bestPlain: number | null;
  medal: Medal | null;
  /** Data chips found (ever), and the golden gear. */
  chips: boolean[];
  gear: boolean;
  /** Most bits picked up in one run. */
  bestBits: number;
}

export interface Progress {
  levels: Record<string, LevelRecord>;
  /** Bits to spend. */
  bits: number;
  /** All bits ever banked. */
  bitsTotal: number;
  /** Golden gears to spend (one for each gear found). */
  gears: number;
  owned: string[];
  wearing: Wearing;
  stomps: number;
  /** Finishes with no bumps. */
  clean: number;
  doorsRight: number;
  stationsRight: number;
  guideDone: boolean;
  /** The NZ day each level was first finished (one new level opens the day after). */
  firstFinishDay: Record<string, string>;
  /** Bits banked from replays on one NZ day (capped at BITS_A_DAY). */
  replayBits?: { day: string; bits: number };
}

export const emptyProgress = (): Progress => ({
  levels: {}, bits: 0, bitsTotal: 0, gears: 0, owned: [...FREE], wearing: { ...DEFAULT_WEARING }, stomps: 0, clean: 0,
  doorsRight: 0, stationsRight: 0, guideDone: false, firstFinishDay: {},
});

const blank = (): LevelRecord => ({ finishes: 0, best: null, bestPlain: null, medal: null, chips: [false, false, false], gear: false, bestBits: 0 });
export const levelRecord = (p: Progress, id: string): LevelRecord => ({ ...blank(), ...p.levels[id] });
export const levelsFinished = (p: Progress): number => LEVELS.filter((l) => levelRecord(p, l.id).finishes > 0).length;
export const golds = (p: Progress): number => LEVELS.filter((l) => levelRecord(p, l.id).medal === 'gold').length;
export const chipsFound = (p: Progress): number => LEVELS.reduce((n, l) => n + levelRecord(p, l.id).chips.filter(Boolean).length, 0);
export const gearsFound = (p: Progress): number => LEVELS.filter((l) => levelRecord(p, l.id).gear).length;

/**
 * Level 1 is always open. Level n opens on an NZ day after the day level n−1 was first finished, or straight away on the
 * teacher's "Unlimited today". A level once finished stays open.
 */
/** New levels first finished on NZ day `today`. */
const newToday = (p: Progress): (day: string) => number => (day) => Object.values(p.firstFinishDay).filter((d) => d === day).length;

/** A Century Chest Double Turns Day (`double`) lets two new levels open today instead of one. */
export function levelOpen(p: Progress, n: number, today: string, unlimited = false, double = false): boolean {
  const def = LEVELS.find((l) => l.n === n);
  if (!def) return false;
  if (n === 1 || levelRecord(p, def.id).finishes > 0) return true;
  const before = LEVELS.find((l) => l.n === n - 1)!;
  if (levelRecord(p, before.id).finishes === 0) return false;
  const day = p.firstFinishDay[before.id];
  return unlimited || !day || day < today || newToday(p)(today) < turnsToday(1, double);
}

/** Is the next level waiting for tomorrow (finished the one before it today)? */
export function opensTomorrow(p: Progress, today: string, unlimited = false, double = false): boolean {
  const next = LEVELS.find((l) => !levelOpen(p, l.n, today, unlimited, double));
  if (!next) return false;
  const before = LEVELS.find((l) => l.n === next.n - 1);
  return !!before && levelRecord(p, before.id).finishes > 0;
}

/** Bits replays can still bank today. */
export const replayBitsLeft = (p: Progress, today: string): number =>
  Math.max(0, BITS_A_DAY - (p.replayBits?.day === today ? p.replayBits.bits : 0));

/** One finished run, as the server sees it after replaying and marking it. */
export interface RunSummary {
  level: string;
  maths: boolean;
  gentle: boolean;
  seconds: number;
  medal: Medal;
  bumps: number;
  stationsRight: number;
  doorsRight: number;
  /** Bits picked up, drones stomped, chips and gear touched in this run. */
  bitsGot: number;
  stomps: number;
  chips: boolean[];
  gear: boolean;
}

export interface Unlocks {
  firstFinish: boolean;
  newBest: boolean;
  newGold: boolean;
  /** A better medal than before. */
  newMedal: boolean;
  /** The next level is open now (Unlimited today), or opens tomorrow. */
  newLevel: boolean;
  levelTomorrow: boolean;
  /** Chips found for the first time (0 to 3), and the gear. */
  newChips: number;
  newGear: boolean;
  /** Bits this run earned (picked up + stomps + right doors), and how many were banked (replays: capped a day). */
  bitsEarned: number;
  bitsBanked: number;
  capped: boolean;
  /** Earned looks (Glitch Bot, Gold Bot) that just opened. */
  looks: string[];
}

const RANK: Record<Medal, number> = { bronze: 1, silver: 2, gold: 3 };

/** Earned looks a pupil has a right to. */
function earnedLooks(p: Progress): string[] {
  return LOOKS.filter((l) => (l.rule === 'all-chips' && chipsFound(p) >= LEVELS.length * 3) || (l.rule === 'all-golds' && golds(p) === LEVELS.length)).map((l) => l.id);
}

/** Adds a finished run on NZ day `today`. Returns a new object; the old one is unchanged. */
export function addRun(before: Progress, run: RunSummary, today: string, unlimited = false, double = false): { progress: Progress; unlocks: Unlocks } {
  const was = levelRecord(before, run.level);
  const def = levelById(run.level);
  const p: Progress = { ...before, levels: { ...before.levels }, owned: [...before.owned], firstFinishDay: { ...before.firstFinishDay } };
  const best = run.maths ? was.best : was.bestPlain;
  const newBest = best === null || run.seconds < best;
  const medal = was.medal === null || RANK[run.medal] > RANK[was.medal] ? run.medal : was.medal;
  const chips = [0, 1, 2].map((k) => was.chips[k] || !!run.chips[k]);
  const newChips = chips.filter(Boolean).length - was.chips.filter(Boolean).length;
  const newGear = run.gear && !was.gear;
  p.levels[run.level] = {
    finishes: was.finishes + 1,
    best: run.maths && newBest ? run.seconds : was.best,
    bestPlain: !run.maths && newBest ? run.seconds : was.bestPlain,
    medal,
    chips,
    gear: was.gear || run.gear,
    bestBits: Math.max(was.bestBits, run.bitsGot),
  };
  const firstFinish = was.finishes === 0;
  if (firstFinish) p.firstFinishDay[run.level] = today;
  // Bits: first finishes always pay in full; replays bank up to BITS_A_DAY a day.
  const bitsEarned = run.bitsGot + run.stomps * STOMP_BITS + run.doorsRight * DOOR_BITS;
  let bitsBanked = bitsEarned;
  if (!firstFinish) {
    bitsBanked = Math.min(bitsEarned, replayBitsLeft(before, today));
    const had = before.replayBits?.day === today ? before.replayBits.bits : 0;
    p.replayBits = { day: today, bits: had + bitsBanked };
  }
  p.bits = before.bits + bitsBanked;
  p.bitsTotal = before.bitsTotal + bitsBanked;
  if (newGear) p.gears = before.gears + 1;
  p.stomps = before.stomps + run.stomps;
  p.doorsRight = before.doorsRight + run.doorsRight;
  p.stationsRight = before.stationsRight + run.stationsRight;
  if (run.bumps === 0) p.clean = before.clean + 1;
  const looks = earnedLooks(p).filter((id) => !p.owned.includes(id));
  p.owned.push(...looks);
  const n = def?.n ?? 0;
  const nextOpenNow = n > 0 && n < LEVELS.length && levelOpen(p, n + 1, today, unlimited, double);
  const wasOpen = n > 0 && n < LEVELS.length && levelOpen(before, n + 1, today, unlimited, double);
  return {
    progress: p,
    unlocks: {
      firstFinish,
      newBest,
      newGold: run.medal === 'gold' && was.medal !== 'gold',
      newMedal: medal !== was.medal,
      newLevel: nextOpenNow && !wasOpen,
      levelTomorrow: firstFinish && n < LEVELS.length && !nextOpenNow,
      newChips,
      newGear,
      bitsEarned,
      bitsBanked,
      capped: bitsBanked < bitsEarned,
      looks,
    },
  };
}

export type WorkshopRefusal = { refused: 'unknown' | 'locked' | 'owned' | 'not-owned' | 'bits' | 'gears' };

/** Can this look be bought or worn at all (an earned one only once earned)? */
export const lookOpen = (p: Progress, id: string): boolean => {
  const look = LOOKS.find((l) => l.id === id);
  return !!look && (!look.rule || earnedLooks(p).includes(id));
};

/** Buys a look. Returns the new progress, or why not. */
export function buyLook(p: Progress, id: string): Progress | WorkshopRefusal {
  const look = LOOKS.find((l) => l.id === id);
  if (!look) return { refused: 'unknown' };
  if (p.owned.includes(id)) return { refused: 'owned' };
  if (!lookOpen(p, id)) return { refused: 'locked' };
  if (p.bits < look.bits) return { refused: 'bits' };
  if (p.gears < look.gears) return { refused: 'gears' };
  return { ...p, bits: p.bits - look.bits, gears: p.gears - look.gears, owned: [...p.owned, id] };
}

/** Wears an owned look (null takes the antenna or trail off; visor and shell go back to the classic ones). */
export function wearLook(p: Progress, slot: LookSlot, id: string | null): Progress | WorkshopRefusal {
  if (id !== null) {
    const look = LOOKS.find((l) => l.id === id);
    if (!look || look.slot !== slot) return { refused: 'unknown' };
    if (!p.owned.includes(id)) return { refused: 'not-owned' };
  }
  const value = id ?? (slot === 'visor' || slot === 'shell' ? DEFAULT_WEARING[slot] : null);
  return { ...p, wearing: { ...p.wearing, [slot]: value } };
}

/** The map's next-step line: one action, in a pupil's words. */
export function nextStep(p: Progress, today: string, unlimited = false, double = false): string {
  const open = LEVELS.find((l) => levelOpen(p, l.n, today, unlimited, double) && levelRecord(p, l.id).finishes === 0);
  if (open) return open.n === 1 ? `Tap ${open.name} to start.` : `Play ${open.name} next (level ${open.n}).`;
  if (opensTomorrow(p, today, unlimited, double)) {
    const chipLevel = LEVELS.find((l) => levelRecord(p, l.id).finishes > 0 && levelRecord(p, l.id).chips.some((c) => !c));
    if (chipLevel) {
      const k = levelRecord(p, chipLevel.id).chips.filter(Boolean).length + 1;
      return `A new level opens tomorrow. Find the ${k === 1 ? '1st' : k === 2 ? '2nd' : '3rd'} chip in ${chipLevel.name}!`;
    }
    return 'A new level opens tomorrow. Try for a better medal today!';
  }
  const notGold = LEVELS.find((l) => levelRecord(p, l.id).finishes > 0 && levelRecord(p, l.id).medal !== 'gold');
  if (notGold) {
    const gold = MEDALS[notGold.id]?.gold;
    return gold ? `Gold on ${notGold.name} needs ${gold} s.` : `Try for gold on ${notGold.name}.`;
  }
  if (chipsFound(p) < LEVELS.length * 3) return 'Find every data chip to build Glitch Bot.';
  return 'Every level done with gold! You beat the Core.';
}
