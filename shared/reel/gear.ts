/**
 * Tama's tackle shed. Ported from Tidewater's Gear.js (MIT, see TIDEWATER-LICENSE.md): every item is a track of levels, level 0 is
 * what you start with, a level's cost is its price, and the game reads only `gearStats`. Reel Bay's tracks (docs/REEL-PLAN.md
 * section 2): line, reel, rod, bait box, boat, lantern, fish finder.
 *
 * Exports (keep stable): GEAR, GEAR_IDS, GearId, GearState, GearItem, GearLevel, emptyGear(), fixGear(raw), gearById(id),
 * gearStats(g), fightStats(g), nextLevel(g, item), priceOf(g, item), GearRefusal.
 */
import { FIGHT } from './config';
import type { FightStats } from './fight';

export type GearId = 'line' | 'reel' | 'rod' | 'bait' | 'boat' | 'lantern' | 'finder';

export interface GearLevel {
  /** The price of this level in coins (0 for the one you start with). */
  cost: number;
  label: string;
  lineKg?: number;
  reelSpeed?: number;
  band?: [number, number];
  casts?: number;
}

export interface GearItem {
  id: GearId;
  name: string;
  /** One sentence for the shop card. */
  what: string;
  levels: GearLevel[];
}

export const GEAR: Record<GearId, GearItem> = {
  line: { id: 'line', name: 'Fishing line', what: 'Stronger line holds bigger fish.', levels: [
    { cost: 0, label: '5 kg line', lineKg: 5 },
    { cost: 60, label: '10 kg line', lineKg: 10 },
    { cost: 200, label: '20 kg line', lineKg: 20 },
    { cost: 500, label: '40 kg line', lineKg: 40 },
  ] },
  reel: { id: 'reel', name: 'Reel', what: 'A faster reel winds the fish in sooner.', levels: [
    { cost: 0, label: 'Old reel', reelSpeed: 1.1 },
    { cost: 90, label: 'Smooth reel', reelSpeed: 1.6 },
    { cost: 320, label: 'Fast reel', reelSpeed: 2.2 },
  ] },
  rod: { id: 'rod', name: 'Rod', what: 'A better rod makes the green band wider.', levels: [
    { cost: 0, label: 'Hand-me-down rod', band: [0.3, 0.85] },
    { cost: 80, label: 'Fibreglass rod', band: [0.25, 0.88] },
    { cost: 280, label: 'Carbon rod', band: [0.2, 0.92] },
  ] },
  bait: { id: 'bait', name: 'Bait box', what: 'A bigger bait box means more casts on each trip.', levels: [
    { cost: 0, label: '6 casts', casts: 6 },
    { cost: 120, label: '8 casts', casts: 8 },
    { cost: 400, label: '10 casts', casts: 10 },
  ] },
  boat: { id: 'boat', name: 'Boat', what: 'The dinghy opens the Harbour. The launch opens the Deep.', levels: [
    { cost: 0, label: 'No boat' },
    { cost: 250, label: 'Dinghy' },
    { cost: 800, label: 'Launch' },
  ] },
  lantern: { id: 'lantern', name: 'Lantern', what: 'Fish at night, when the conger eels come out.', levels: [{ cost: 0, label: 'No lantern' }, { cost: 150, label: 'Lantern' }] },
  finder: { id: 'finder', name: 'Fish finder', what: 'Shows which fish are biting right here.', levels: [{ cost: 0, label: 'No fish finder' }, { cost: 200, label: 'Fish finder' }] },
};

export const GEAR_IDS = Object.keys(GEAR) as GearId[];
export const gearById = (id: unknown): GearItem | undefined => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(GEAR, id) ? GEAR[id as GearId] : undefined);

/** The level you own of each item (0 = what you start with). */
export type GearState = Record<GearId, number>;
export const emptyGear = (): GearState => ({ line: 0, reel: 0, rod: 0, bait: 0, boat: 0, lantern: 0, finder: 0 });

/** A saved gear object with every item and every level in range. */
export function fixGear(raw: unknown): GearState {
  const g = emptyGear();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  for (const id of GEAR_IDS) {
    const n = r[id];
    if (typeof n === 'number' && Number.isInteger(n)) g[id] = Math.max(0, Math.min(GEAR[id].levels.length - 1, n));
  }
  return g;
}

export interface GearStats {
  lineKg: number;
  reelSpeed: number;
  band: [number, number];
  casts: number;
  /** 0 none, 1 dinghy, 2 launch. */
  boat: number;
  lantern: boolean;
  finder: boolean;
}

export function gearStats(g: GearState): GearStats {
  const at = (id: GearId): GearLevel => GEAR[id].levels[Math.max(0, Math.min(GEAR[id].levels.length - 1, g[id] | 0))];
  const band = at('rod').band ?? FIGHT.band;
  return {
    lineKg: at('line').lineKg ?? 5, reelSpeed: at('reel').reelSpeed ?? 1.1, band: [band[0], band[1]], casts: at('bait').casts ?? 6,
    boat: g.boat | 0, lantern: g.lantern > 0, finder: g.finder > 0,
  };
}

/** What the fight needs. */
export function fightStats(g: GearState): FightStats {
  const s = gearStats(g);
  return { lineKg: s.lineKg, reelSpeed: s.reelSpeed, band: s.band };
}

/** The next level of an item (its index, price and label), or null when you have the best. */
export function nextLevel(g: GearState, item: GearId): (GearLevel & { index: number }) | null {
  const levels = GEAR[item].levels;
  const i = (g[item] | 0) + 1;
  return i < levels.length ? { index: i, ...levels[i] } : null;
}

/** The price of the next level, or null when you have the best. */
export function priceOf(g: GearState, item: GearId): number | null {
  return nextLevel(g, item)?.cost ?? null;
}

export type GearRefusal = { refused: 'unknown' | 'maxed' | 'coins' };
