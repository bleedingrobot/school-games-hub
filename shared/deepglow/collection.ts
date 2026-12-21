/**
 * What a pupil has done in Deepglow (docs/plans/deepglow/CONTRACT.md "collection.ts", copied from Falcon Flight's): floor
 * records and medals, the gems to spend, the camp and the bag, and which floors are open (one new floor a day). The server works
 * everything out from replayed runs; the preview uses the same functions.
 *
 * The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
 *   floors."1".."24".{ clears, best (pop rate 0..1), medal, bestGems }, gems (to spend), gemsTotal, popped, chests (opened),
 *   epics (found), flawless (clears with no damage), upgrades (bought at the Smith), heroesCleared (heroes that cleared a floor),
 *   guideDone, firstClearDay, camp, bag, gemsBanked { day, n }, runs (saved), ask (the Smith question in play: see server.ts).
 *
 * Exports (keep stable):
 *   Progress, FloorRecord, RunSummary, Unlocks, Ask
 *   emptyProgress(), readProgress(raw), publicProgress(p), floorRecord(p, id), floorsCleared(p), golds(p), bossesBeaten(p) (these
 *   three: floors 1 to 12), deeperCleared(p), deeperGolds(p), deeperOpen(p) (floor 12 cleared: the deeper floors show)
 *   floorOpen(p, n, today, unlimited?, double?) (n 1 to 24: deeper floors 13 to 24 follow floor 12, one a day), opensTomorrow(p, today, unlimited?, double?), gemsLeftToday(p, today)
 *   addRun(p, run, today, unlimited?, double?) -> { progress, unlocks }
 *   buy(p, upgrade) (counts `upgrades`), equip(p, itemId), unequip(p, slot), salvage(p, itemId), salvageAll(p), pickHero(p, hero) -> Progress | CampRefusal
 *   (camp.ts does the sums)
 *   betterItem(p) -> an unequipped bag item better than what is worn (or null), nextStep(p, today, unlimited?, double?) -> string
 */
import { BAG_SIZE, GEMS_A_DAY, REPLAY_SHARE } from './config';
import {
  buyUpgrade, emptyCamp, equipItem, fixCamp, pickHero as campPickHero, priceOf, salvage as campSalvage, salvageAll as campSalvageAll, unequip as campUnequip, upgradeById,
  type CampRefusal, type CampState, type Upgrade,
} from './camp';
import type { Medal } from './engine';
import { ALL_FLOORS, DEEPER, FLOORS, floorById, type FloorDef } from './floors';
import { isHeroId, type HeroId } from './heroes';
import { isItem, itemScore, salvageValue, SLOTS, type Item } from './loot';
import { turnsToday } from '../unlimited';
import type { Question } from '../maths/skillPack';

export interface FloorRecord {
  clears: number;
  /** Best share of the floor's critters popped (0 to 1) in a clear. */
  best: number;
  medal: Medal | null;
  /** Most gems collected in one run. */
  bestGems: number;
  /** The quickest clear (not Gentle), in play steps: questions pause the run. For the leaderboard. */
  bestSteps?: number;
}

/** A question asked before a Smith purchase (only the server sees `question`). */
export interface Ask {
  upgrade: Upgrade;
  question: Question;
  /** When it was asked, ms since 1970 (also makes the answer's `once` key). */
  at: number;
}

export interface Progress {
  floors: Record<string, FloorRecord>;
  gems: number;
  gemsTotal: number;
  popped: number;
  chests: number;
  epics: number;
  flawless: number;
  upgrades: number;
  heroesCleared: HeroId[];
  guideDone: boolean;
  firstClearDay: Record<string, string>;
  camp: CampState;
  bag: Item[];
  gemsBanked: { day: string; n: number };
  runs: number;
  ask?: Ask;
}

export const emptyProgress = (): Progress => ({
  floors: {}, gems: 0, gemsTotal: 0, popped: 0, chests: 0, epics: 0, flawless: 0, upgrades: 0, heroesCleared: [], guideDone: false,
  firstClearDay: {}, camp: emptyCamp(), bag: [], gemsBanked: { day: '', n: 0 }, runs: 0,
});

const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);

/** A saved progress with every field the game has (missing or junk fields get their defaults). */
export function readProgress(raw: Partial<Progress> | null | undefined): Progress {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Progress>;
  const e = emptyProgress();
  return {
    ...e,
    ...p,
    floors: p.floors && typeof p.floors === 'object' ? p.floors : {},
    gems: num(p.gems), gemsTotal: num(p.gemsTotal), popped: num(p.popped), chests: num(p.chests), epics: num(p.epics), flawless: num(p.flawless),
    upgrades: num(p.upgrades), runs: num(p.runs), guideDone: p.guideDone === true,
    heroesCleared: Array.isArray(p.heroesCleared) ? p.heroesCleared.filter(isHeroId) : [],
    firstClearDay: p.firstClearDay && typeof p.firstClearDay === 'object' ? p.firstClearDay : {},
    camp: fixCamp(p.camp),
    bag: Array.isArray(p.bag) ? p.bag.filter(isItem) : [],
    gemsBanked: p.gemsBanked && typeof p.gemsBanked.day === 'string' ? { day: p.gemsBanked.day, n: num(p.gemsBanked.n) } : e.gemsBanked,
  };
}

/** The progress as the browser may see it: no kept Smith question (it holds the answer). */
export function publicProgress(p: Progress): Omit<Progress, 'ask'> {
  const { ask: _ask, ...rest } = readProgress(p);
  return rest;
}

const blank = (): FloorRecord => ({ clears: 0, best: 0, medal: null, bestGems: 0 });
export const floorRecord = (p: Progress, id: string): FloorRecord => ({ ...blank(), ...p.floors[id] });
export const floorsCleared = (p: Progress): number => FLOORS.filter((f) => floorRecord(p, f.id).clears > 0).length;
export const golds = (p: Progress): number => FLOORS.filter((f) => floorRecord(p, f.id).medal === 'gold').length;
export const bossesBeaten = (p: Progress): number => FLOORS.filter((f) => f.boss && floorRecord(p, f.id).clears > 0).length;
export const deeperCleared = (p: Progress): number => DEEPER.filter((f) => floorRecord(p, f.id).clears > 0).length;
export const deeperGolds = (p: Progress): number => DEEPER.filter((f) => floorRecord(p, f.id).medal === 'gold').length;
/** The deeper floors show once floor 12 is cleared. */
export const deeperOpen = (p: Progress): boolean => floorRecord(p, FLOORS[FLOORS.length - 1].id).clears > 0;

const newToday = (p: Progress, day: string): number => Object.values(p.firstClearDay).filter((d) => d === day).length;

/**
 * Floor 1 is always open. Floor n opens on an NZ day after the day floor n−1 was first cleared, or straight away on the teacher's
 * "Unlimited today". A floor once cleared stays open. A Double Turns Day (`double`) lets two new floors open today.
 */
export function floorOpen(p: Progress, n: number, today: string, unlimited = false, double = false): boolean {
  const def = ALL_FLOORS.find((f) => f.n === n);
  if (!def) return false;
  if (n === 1 || floorRecord(p, def.id).clears > 0) return true;
  const before = ALL_FLOORS.find((f) => f.n === n - 1)!;
  if (floorRecord(p, before.id).clears === 0) return false;
  const day = p.firstClearDay[before.id];
  return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}

/** Is the next floor waiting for tomorrow (the one before it cleared today)? */
export function opensTomorrow(p: Progress, today: string, unlimited = false, double = false): boolean {
  const next = ALL_FLOORS.find((f) => !floorOpen(p, f.n, today, unlimited, double));
  if (!next) return false;
  const before = ALL_FLOORS.find((f) => f.n === next.n - 1);
  return !!before && floorRecord(p, before.id).clears > 0;
}

/** Gems replays (and fainted runs) can still bank today. */
export const gemsLeftToday = (p: Progress, today: string): number =>
  Math.max(0, GEMS_A_DAY - (p.gemsBanked.day === today ? p.gemsBanked.n : 0));

/** One finished run, as the server sees it after replaying and marking it. */
export interface RunSummary {
  floor: string;
  hero: HeroId;
  maths: boolean;
  gentle: boolean;
  outcome: 'cleared' | 'fainted';
  medal: Medal | null;
  popped: number;
  poppable: number;
  gems: number;
  chestsOpened: number;
  /** Items found in chests (kept even when the hero fainted). */
  loot: Item[];
  /** Potions left at the end (they go back to the camp's stock). */
  potionsLeft: number;
  flawless: boolean;
  /** Play steps the run took. */
  steps?: number;
}

export interface Unlocks {
  firstClear: boolean;
  newBest: boolean;
  newGold: boolean;
  newMedal: boolean;
  /** The next floor is open now (Unlimited today), or opens tomorrow. */
  newFloor: boolean;
  floorTomorrow: boolean;
  /** A boss beaten for the first time. */
  bossDown: boolean;
  fainted: boolean;
  /** Gems this run collected, and how many were banked (replays: a quarter, capped a day). */
  gemsEarned: number;
  gemsBanked: number;
  replay: boolean;
  capped: boolean;
  /** Items that didn't fit in the bag (BAG_SIZE) were salvaged straight away: how many, and the gems they gave. */
  salvaged: number;
  salvageGems: number;
}

const RANK: Record<Medal, number> = { bronze: 1, silver: 2, gold: 3 };

/** Adds a finished run on NZ day `today`. Returns a new object; the old one is unchanged. */
export function addRun(before: Progress, run: RunSummary, today: string, unlimited = false, double = false): { progress: Progress; unlocks: Unlocks } {
  const was0 = readProgress(before);
  const was = floorRecord(was0, run.floor);
  const def = floorById(run.floor);
  const cleared = run.outcome === 'cleared';
  const p: Progress = { ...was0, floors: { ...was0.floors }, firstClearDay: { ...was0.firstClearDay }, camp: fixCamp(was0.camp), bag: was0.bag.slice(), heroesCleared: was0.heroesCleared.slice() };
  delete p.ask;
  const firstClear = cleared && was.clears === 0;
  const rate = run.poppable > 0 ? run.popped / run.poppable : 1;
  const medal = cleared && run.medal && (was.medal === null || RANK[run.medal] > RANK[was.medal]) ? run.medal : was.medal;
  const newBest = cleared && rate > was.best;
  if (cleared) {
    p.floors[run.floor] = { clears: was.clears + 1, best: Math.max(was.best, Math.round(rate * 1000) / 1000), medal, bestGems: Math.max(was.bestGems, run.gems) };
    const steps = !run.gentle && run.steps ? Math.min(run.steps, was.bestSteps ?? run.steps) : was.bestSteps;
    if (steps) p.floors[run.floor].bestSteps = steps;
    if (firstClear) p.firstClearDay[run.floor] = today;
    if (!p.heroesCleared.includes(run.hero)) p.heroesCleared.push(run.hero);
  }
  // Gems: a first clear pays in full; a replay of a floor already cleared keeps a quarter; everything that isn't a first clear
  // banks up to GEMS_A_DAY a day.
  const replay = was.clears > 0;
  const kept = replay ? Math.ceil(run.gems * REPLAY_SHARE) : run.gems;
  let banked = kept;
  if (!firstClear) {
    banked = Math.min(kept, gemsLeftToday(was0, today));
    const had = was0.gemsBanked.day === today ? was0.gemsBanked.n : 0;
    p.gemsBanked = { day: today, n: had + banked };
  }
  // Loot goes in the bag; over BAG_SIZE the lowest-value new items are salvaged straight away.
  const fresh = run.loot.filter((i) => isItem(i) && !p.bag.some((b) => b.id === i.id));
  const room = Math.max(0, BAG_SIZE - p.bag.length);
  const order = fresh.map((item, i) => ({ item, i })).sort((a, b) => salvageValue(b.item) - salvageValue(a.item) || itemScore(b.item) - itemScore(a.item) || a.i - b.i);
  const keep = new Set(order.slice(0, room).map((o) => o.i));
  let salvaged = 0;
  let salvageGems = 0;
  fresh.forEach((item, i) => {
    if (keep.has(i)) p.bag.push(item);
    else {
      salvaged++;
      salvageGems += salvageValue(item);
    }
  });
  p.gems = was0.gems + banked + salvageGems;
  p.gemsTotal = was0.gemsTotal + banked + salvageGems;
  p.popped = was0.popped + run.popped;
  p.chests = was0.chests + run.chestsOpened;
  p.epics = was0.epics + fresh.filter((i) => i.rarity === 'epic').length;
  p.runs = was0.runs + 1;
  p.guideDone = true;
  p.camp.potions = Math.max(0, Math.min(3, Math.floor(run.potionsLeft)));
  if (cleared && run.flawless) p.flawless = was0.flawless + 1;
  const n = def?.n ?? 0;
  const nextOpenNow = cleared && n > 0 && n < ALL_FLOORS.length && floorOpen(p, n + 1, today, unlimited, double);
  const wasOpen = n > 0 && n < ALL_FLOORS.length && floorOpen(was0, n + 1, today, unlimited, double);
  return {
    progress: p,
    unlocks: {
      firstClear, newBest,
      newGold: cleared && run.medal === 'gold' && was.medal !== 'gold',
      newMedal: cleared && medal !== was.medal,
      newFloor: nextOpenNow && !wasOpen,
      floorTomorrow: firstClear && n < ALL_FLOORS.length && !nextOpenNow,
      bossDown: firstClear && !!def?.boss,
      fainted: !cleared,
      gemsEarned: run.gems, gemsBanked: banked, replay, capped: banked < kept, salvaged, salvageGems,
    },
  };
}

// ---- camp (camp.ts does the sums; these count upgrades) ----------------------------------------------------------------------

export function buy(p: Progress, id: string): Progress | CampRefusal {
  const next = buyUpgrade(readProgress(p), id);
  return 'refused' in next ? next : { ...next, upgrades: next.upgrades + 1 };
}
export const equip = (p: Progress, itemId: string): Progress | CampRefusal => equipItem(readProgress(p), itemId);
export const unequip = (p: Progress, slot: string): Progress | CampRefusal => campUnequip(readProgress(p), slot);
export const salvage = (p: Progress, itemId: string): Progress | CampRefusal => campSalvage(readProgress(p), itemId);
export const salvageAll = (p: Progress): Progress | CampRefusal => campSalvageAll(readProgress(p));
export const pickHero = (p: Progress, hero: string): Progress | CampRefusal => campPickHero(readProgress(p), hero);

/** An item in the bag that is better than what is worn in its slot (the best such), or null. */
export function betterItem(p: Progress): Item | null {
  const camp = fixCamp(p.camp);
  let best: Item | null = null;
  let gain = 0;
  for (const slot of SLOTS) {
    const worn = p.bag.find((i) => i.id === camp.equipped[slot]);
    const base = worn ? itemScore(worn) : 0;
    for (const i of p.bag) {
      if (i.slot !== slot || i.id === worn?.id) continue;
      const g = itemScore(i) - base;
      if (g > gain) {
        gain = g;
        best = i;
      }
    }
  }
  return best;
}

/** The next upgrade the gems already cover, as a pupil's sentence (null: nothing yet). Potions only when out of them. */
function affordable(p: Progress): string | null {
  const camp = fixCamp(p.camp);
  const order: Upgrade[] = ['power', 'health', 'lantern', 'potion'];
  for (const id of order) {
    const price = priceOf(camp, id);
    if (price === null || p.gems < price || (id === 'potion' && camp.potions > 0)) continue;
    const def = upgradeById(id)!;
    return id === 'potion' ? `Buy a potion for ${price} gems` : `Buy ${def.name} level ${camp[id] + 1} for ${price} gems`;
  }
  return null;
}

/** The map's and camp's next-step line: one action, in a pupil's words. */
export function nextStep(raw: Progress, today: string, unlimited = false, double = false): string {
  const p = readProgress(raw);
  const open = ALL_FLOORS.find((f) => floorOpen(p, f.n, today, unlimited, double) && floorRecord(p, f.id).clears === 0);
  if (open && open.n === 1) return `Go down to floor 1: ${open.name}`;
  const item = betterItem(p);
  if (item) return `Equip your new ${item.name}`;
  const buyLine = affordable(p);
  if (buyLine) return buyLine;
  if (open) return goDownLine(open);
  // Golds on floors 1 to 12 first, then on the deeper floors.
  const notGold = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears > 0 && floorRecord(p, f.id).medal !== 'gold');
  if (opensTomorrow(p, today, unlimited, double)) {
    return notGold ? `A new floor opens tomorrow. ${goldHint(p, notGold.id)}` : 'A new floor opens tomorrow. Play again for more gems!';
  }
  if (notGold) return goldHint(p, notGold.id);
  return deeperGolds(p) === DEEPER.length ? 'Gold on every deeper floor too! You are a true Deep Delver.' : 'Gold on every floor! You beat the Ember Golem.';
}

/** "Go down to floor 3: Mushroom Hollow", or "Go deeper: Deeper 3, Mushroom Hollow". */
export const goDownLine = (def: FloorDef): string =>
  def.base !== undefined ? `Go deeper: Deeper ${def.base}, ${def.name.replace(/^Deeper: /, '')}` : `Go down to floor ${def.n}: ${def.name}`;

function goldHint(p: Progress, id: string): string {
  const def = floorById(id)!;
  const name = def.base !== undefined ? `Deeper ${def.base}` : def.name;
  return floorRecord(p, id).best < 0.85 ? `Gold on ${name} needs 85% of the Gloomlings popped (not in Gentle mode).` : `Gold on ${name} needs half your health left (not in Gentle mode).`;
}

