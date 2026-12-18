/**
 * Tama's tackle shed. Ported from Tidewater's Gear.js (MIT, see TIDEWATER-LICENSE.md): every item is a track of levels, level 0 is
 * what you start with, a level's cost is its price, and the game reads only `gearStats`. Reel Bay's tracks (docs/REEL-PLAN.md
 * section 2): line, reel, rod, bait box, boat, lantern, fish finder.
 *
 * Exports (keep stable): GEAR, GEAR_IDS, GearId, GearState, GearItem, GearLevel, emptyGear(), fixGear(raw), gearById(id),
 * gearStats(g), fightStats(g), nextLevel(g, item), priceOf(g, item), pearlsOf(g, item), shelfOf(id), LOOK_IDS, DECO_IDS, Shelf,
 * GearRefusal.
 */
import { FIGHT } from './config';
import type { FightStats } from './fight';

export type GearId =
  | 'line' | 'reel' | 'rod' | 'bait' | 'boat' | 'lantern' | 'finder'
  // Baits and lures (owned once, picked before a trip; the ids match BaitId)
  | 'squid' | 'pilchard' | 'spinner' | 'glow' | 'bread'
  // Rock pools
  | 'boots' | 'pot'
  // Home aquarium decorations
  | 'decoWeed' | 'decoShells' | 'decoCastle' | 'decoChest' | 'decoDiver' | 'decoPearl'
  // Boat looks
  | 'lookRed' | 'lookStripes' | 'lookShark' | 'lookRainbow' | 'lookGold';

/** Where an item sits in Tama's shed. */
export type Shelf = 'tackle' | 'bait' | 'pools' | 'tank' | 'look';

export interface GearLevel {
  /** The price of this level in coins (0 for the one you start with). */
  cost: number;
  /** Pearls it also costs (from Marina, sets, chests and Aunty Moana). */
  pearls?: number;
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
  /** Default 'tackle'. */
  shelf?: Shelf;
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
  squid: { id: 'squid', name: 'Squid strips', shelf: 'bait', what: 'Big fish love it. Pick it before a trip.', levels: [{ cost: 0, label: 'No squid strips' }, { cost: 80, label: 'Squid strips' }] },
  pilchard: { id: 'pilchard', name: 'Pilchards', shelf: 'bait', what: 'Sharks and kingfish smell them a long way off.', levels: [{ cost: 0, label: 'No pilchards' }, { cost: 120, label: 'Pilchards' }] },
  spinner: { id: 'spinner', name: 'Shiny spinner', shelf: 'bait', what: 'Fast fish chase a spinning lure.', levels: [{ cost: 0, label: 'No spinner' }, { cost: 150, label: 'Shiny spinner' }] },
  glow: { id: 'glow', name: 'Glow lure', shelf: 'bait', what: 'Glows in the dark for night fish and squid.', levels: [{ cost: 0, label: 'No glow lure' }, { cost: 200, label: 'Glow lure' }] },
  bread: { id: 'bread', name: 'Bread', shelf: 'bait', what: 'Small fish love it, and you snag less junk.', levels: [{ cost: 0, label: 'No bread' }, { cost: 40, label: 'Bread' }] },
  boots: { id: 'boots', name: 'Reef boots and net', shelf: 'pools', what: 'Walk out over the rocks at low tide: opens the Rock Pools.', levels: [{ cost: 0, label: 'No reef boots' }, { cost: 300, label: 'Reef boots and net' }] },
  pot: { id: 'pot', name: 'Crab pot', shelf: 'pools', what: 'Drop it in on a Rock Pools trip and pull it up the next day full of crabs.', levels: [{ cost: 0, label: 'No crab pot' }, { cost: 250, label: 'Crab pot' }] },
  decoWeed: { id: 'decoWeed', name: 'Kelp', shelf: 'tank', what: 'Waving kelp for your aquarium.', levels: [{ cost: 0, label: 'No kelp' }, { cost: 60, label: 'Kelp' }] },
  decoShells: { id: 'decoShells', name: 'Shell pile', shelf: 'tank', what: 'Pretty shells for the aquarium floor.', levels: [{ cost: 0, label: 'No shells' }, { cost: 80, label: 'Shell pile' }] },
  decoCastle: { id: 'decoCastle', name: 'Sand castle', shelf: 'tank', what: 'A castle for your fish to swim through.', levels: [{ cost: 0, label: 'No castle' }, { cost: 120, label: 'Sand castle' }] },
  decoChest: { id: 'decoChest', name: 'Bubbling chest', shelf: 'tank', what: 'A little treasure chest that blows bubbles.', levels: [{ cost: 0, label: 'No chest' }, { cost: 150, label: 'Bubbling chest' }] },
  decoDiver: { id: 'decoDiver', name: 'Diver', shelf: 'tank', what: 'A tiny diver in an old brass helmet.', levels: [{ cost: 0, label: 'No diver' }, { cost: 200, label: 'Diver' }] },
  decoPearl: { id: 'decoPearl', name: 'Giant pearl shell', shelf: 'tank', what: 'A shining clam with a pearl inside.', levels: [{ cost: 0, label: 'No pearl shell' }, { cost: 0, pearls: 3, label: 'Giant pearl shell' }] },
  lookRed: { id: 'lookRed', name: 'Red paint', shelf: 'look', what: 'Paint your boat bright red.', levels: [{ cost: 0, label: 'No red paint' }, { cost: 100, label: 'Red paint' }] },
  lookStripes: { id: 'lookStripes', name: 'Racing stripes', shelf: 'look', what: 'Blue and white racing stripes.', levels: [{ cost: 0, label: 'No stripes' }, { cost: 150, label: 'Racing stripes' }] },
  lookShark: { id: 'lookShark', name: 'Shark teeth', shelf: 'look', what: 'Scary shark teeth on the front.', levels: [{ cost: 0, label: 'No shark teeth' }, { cost: 0, pearls: 3, label: 'Shark teeth' }] },
  lookRainbow: { id: 'lookRainbow', name: 'Rainbow paint', shelf: 'look', what: 'Every colour at once.', levels: [{ cost: 0, label: 'No rainbow paint' }, { cost: 0, pearls: 5, label: 'Rainbow paint' }] },
  lookGold: { id: 'lookGold', name: 'Gold paint', shelf: 'look', what: 'Shining gold, fit for a legend.', levels: [{ cost: 0, label: 'No gold paint' }, { cost: 0, pearls: 8, label: 'Gold paint' }] },
};

export const GEAR_IDS = Object.keys(GEAR) as GearId[];
export const gearById = (id: unknown): GearItem | undefined => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(GEAR, id) ? GEAR[id as GearId] : undefined);

/** The level you own of each item (0 = what you start with). */
export type GearState = Record<GearId, number>;
export const emptyGear = (): GearState => Object.fromEntries(GEAR_IDS.map((id) => [id, 0])) as GearState;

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

/** The pearls the next level also costs (0 when none). */
export function pearlsOf(g: GearState, item: GearId): number {
  return nextLevel(g, item)?.pearls ?? 0;
}

export const shelfOf = (id: GearId): Shelf => GEAR[id].shelf ?? 'tackle';
export const LOOK_IDS = GEAR_IDS.filter((id) => shelfOf(id) === 'look');
export const DECO_IDS = GEAR_IDS.filter((id) => shelfOf(id) === 'tank');

export type GearRefusal = { refused: 'unknown' | 'maxed' | 'coins' };
