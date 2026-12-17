/**
 * Falcon Flight's gear: what the plane fights with (docs/FALCON-PLAN.md section 3) and the Hangar's pure buy / sell / fit
 * rules. The numbers that change how the plane shoots live here (gun levels, special weapons, wingmates); the engine reads
 * them. The server works the purchases out; the preview uses the same functions.
 *
 * Exports (keep stable):
 *   Loadout, SpecialKind, START_LOADOUT, GearState, emptyGear(), loadoutFrom(gear) -> Loadout, shieldMax(level)
 *   GUN_LEVELS (index 1..5: interval steps, damage, barrel offsets), SPECIALS (per weapon: numbers by level 1..3)
 *   GEAR (items with prices), GearItem, GearId, gearById(id), nextLevel(gear, id), priceOf(gear, id) -> stars | null,
 *   sellValue(gear, id) -> stars | null
 *   Hangar ({ stars, gear }), HangarRefusal, buyGear(h, id) -> h | refusal, sellGear(h, id), fitSpecial(h, special|null)
 *   ownedWeapons(gear) -> number (specials owned, plus guns level 4)
 *
 * The saved shape (contract): gear = { guns 1..4, shield 1..4, wingmates 0..2, owned: { spread, homing, laser: 0..3 },
 * fitted: special | null, bombs 0..3 }. One special is fitted at a time; owned ones swap for free; selling gives half back
 * (floor(price / 2)) for the top level of that item; bombs are bought one at a time (up to 3 in stock) and used up.
 */
import { SHIELD_BY_LEVEL } from './config';

export type SpecialKind = 'spread' | 'homing' | 'laser';

/** What a flight starts with (fixed for the flight). */
export interface Loadout {
  /** Twin guns level 1 to 4. */
  guns: number;
  special: SpecialKind | null;
  /** 0 when there is no special, else 1 to 3. */
  specialLevel: number;
  /** Shield plating level 1 to 4. */
  shield: number;
  /** Bombs in stock (0 to 3). */
  bombs: number;
  wingmates: number;
}

export const START_LOADOUT: Loadout = { guns: 1, special: null, specialLevel: 0, shield: 1, bombs: 0, wingmates: 0 };

export const shieldMax = (level: number): number => SHIELD_BY_LEVEL[Math.max(1, Math.min(SHIELD_BY_LEVEL.length, level)) - 1];

/** Twin guns by level (5 is the crate power-up on top of level 4): steps between volleys, damage a bullet, barrel x offsets. */
export const GUN_LEVELS: ReadonlyArray<{ interval: number; damage: number; barrels: readonly number[] }> = [
  { interval: 12, damage: 1, barrels: [-0.2, 0.2] }, // index 0 unused
  { interval: 12, damage: 1, barrels: [-0.2, 0.2] },
  { interval: 10, damage: 1, barrels: [-0.2, 0.2] },
  { interval: 10, damage: 1, barrels: [-0.3, 0, 0.3] },
  { interval: 8, damage: 1, barrels: [-0.3, 0, 0.3] },
  { interval: 8, damage: 1, barrels: [-0.42, -0.14, 0.14, 0.42] },
];

/**
 * Special weapons, numbers by level 1 to 3 (index 0 is level 1).
 *   spread: `shots` bullets in a fan, `step` DIRS indices apart, a volley every `interval` steps, `damage` each.
 *   homing: `sparks` curved shots a volley, every `interval`, `damage` each.
 *   laser:  a beam `length` units long, `width` wide (half), ticking `damage` to everything in it every `interval` steps.
 */
export const SPECIALS = {
  spread: { interval: 24, damage: 1, shots: [3, 5, 7], step: 2 },
  homing: { interval: 30, damage: 1, sparks: [1, 2, 3] },
  laser: { interval: 6, damage: [1, 2, 3], length: [4, 6, 8], width: 0.3 },
} as const;

/** Wingmates: little drones beside the plane (x offset ±WING_OFFSET) that fire with you. */
export const WING_DAMAGE = 1;

export type GearId = 'guns' | 'spread' | 'homing' | 'laser' | 'shield' | 'bomb' | 'wing';
export interface GearItem {
  id: GearId;
  name: string;
  slot: 'front' | 'special' | 'shield' | 'stock' | 'wing';
  /** Price in stars of level 1, 2, …; the first is 0 for the free starting levels. */
  prices: readonly number[];
  /** What it does, in a pupil's words (for the Hangar cards). */
  what: string;
}

/** The Hangar (plan section 3). */
export const GEAR: readonly GearItem[] = [
  { id: 'guns', name: 'Twin guns', slot: 'front', prices: [0, 150, 400, 900], what: 'The main guns. More and faster bullets each level.' },
  { id: 'spread', name: 'Spread shot', slot: 'special', prices: [300, 700, 1200], what: 'Fans of 3, 5, then 7 shots.' },
  { id: 'homing', name: 'Homing sparks', slot: 'special', prices: [400, 900, 1500], what: 'Small shots that curve to the nearest enemy.' },
  { id: 'laser', name: 'Sun laser', slot: 'special', prices: [600, 1200, 2000], what: 'A short beam that goes through everything.' },
  { id: 'shield', name: 'Shield plating', slot: 'shield', prices: [0, 200, 500, 1000], what: 'A stronger shield: 100, 130, 160, then 200.' },
  { id: 'bomb', name: 'Bomb', slot: 'stock', prices: [120], what: 'Clears every enemy shot and hits everything on screen. Used up. Hold up to 3.' },
  { id: 'wing', name: 'Wingmates', slot: 'wing', prices: [500, 1000], what: 'Little helper drones that fire with you.' },
];
export const gearById = (id: string): GearItem | undefined => GEAR.find((g) => g.id === id);

export interface GearState {
  guns: number;
  shield: number;
  wingmates: number;
  owned: { spread: number; homing: number; laser: number };
  fitted: SpecialKind | null;
  bombs: number;
}
export const emptyGear = (): GearState => ({ guns: 1, shield: 1, wingmates: 0, owned: { spread: 0, homing: 0, laser: 0 }, fitted: null, bombs: 0 });

/** The flight's loadout from the saved gear. */
export function loadoutFrom(gear: GearState): Loadout {
  const fitted = gear.fitted && gear.owned[gear.fitted] > 0 ? gear.fitted : null;
  return {
    guns: gear.guns, special: fitted, specialLevel: fitted ? gear.owned[fitted] : 0, shield: gear.shield,
    bombs: gear.bombs, wingmates: gear.wingmates,
  };
}

/** The level an item is at now (bombs: how many in stock). */
export function levelOf(gear: GearState, id: GearId): number {
  switch (id) {
    case 'guns': return gear.guns;
    case 'shield': return gear.shield;
    case 'wing': return gear.wingmates;
    case 'bomb': return gear.bombs;
    default: return gear.owned[id];
  }
}
/** The level a purchase would bring (null: it is already at its top). */
export function nextLevel(gear: GearState, id: GearId): number | null {
  const item = gearById(id);
  if (!item) return null;
  const now = levelOf(gear, id);
  if (id === 'bomb') return now < 3 ? now + 1 : null;
  return now < item.prices.length ? now + 1 : null;
}
/** The stars the next level costs (null: nothing left to buy there). */
export function priceOf(gear: GearState, id: GearId): number | null {
  const item = gearById(id);
  const next = nextLevel(gear, id);
  if (!item || next === null) return null;
  return id === 'bomb' ? item.prices[0] : item.prices[next - 1];
}
/** What selling gives back (half the price of the top level; null: nothing to sell). */
export function sellValue(gear: GearState, id: GearId): number | null {
  const item = gearById(id);
  if (!item) return null;
  const now = levelOf(gear, id);
  if (id === 'bomb') return now > 0 ? Math.floor(item.prices[0] / 2) : null;
  // The free starting level of guns and shield can't be sold.
  if (now <= (id === 'guns' || id === 'shield' ? 1 : 0)) return null;
  return Math.floor(item.prices[now - 1] / 2);
}

/** Anything with stars to spend and gear (Progress is one). */
export interface Hangar {
  stars: number;
  gear: GearState;
}
export type HangarRefusal = { refused: 'unknown' | 'maxed' | 'stars' | 'nothing' | 'not-owned' };

const withGear = <H extends Hangar>(h: H, gear: GearState, stars: number): H => ({ ...h, stars, gear });
const copyGear = (g: GearState): GearState => ({ ...g, owned: { ...g.owned } });

/** Buys the next level of an item (a bomb is one more in stock). A new special is fitted when nothing is. */
export function buyGear<H extends Hangar>(h: H, id: string): H | HangarRefusal {
  const item = gearById(id);
  if (!item) return { refused: 'unknown' };
  const gid = item.id;
  const price = priceOf(h.gear, gid);
  if (price === null) return { refused: 'maxed' };
  if (h.stars < price) return { refused: 'stars' };
  const g = copyGear(h.gear);
  if (gid === 'guns') g.guns += 1;
  else if (gid === 'shield') g.shield += 1;
  else if (gid === 'wing') g.wingmates += 1;
  else if (gid === 'bomb') g.bombs += 1;
  else {
    g.owned[gid] += 1;
    if (!g.fitted) g.fitted = gid;
  }
  return withGear(h, g, h.stars - price);
}

/** Sells the top level of an item for half its price. A special sold down to nothing is taken off. */
export function sellGear<H extends Hangar>(h: H, id: string): H | HangarRefusal {
  const item = gearById(id);
  if (!item) return { refused: 'unknown' };
  const gid = item.id;
  const value = sellValue(h.gear, gid);
  if (value === null) return { refused: 'nothing' };
  const g = copyGear(h.gear);
  if (gid === 'guns') g.guns -= 1;
  else if (gid === 'shield') g.shield -= 1;
  else if (gid === 'wing') g.wingmates -= 1;
  else if (gid === 'bomb') g.bombs -= 1;
  else {
    g.owned[gid] -= 1;
    if (g.owned[gid] === 0 && g.fitted === gid) g.fitted = (['spread', 'homing', 'laser'] as const).find((k) => g.owned[k] > 0) ?? null;
  }
  return withGear(h, g, h.stars + value);
}

/** Fits an owned special (free), or null to fly with none. */
export function fitSpecial<H extends Hangar>(h: H, special: string | null): H | HangarRefusal {
  if (special !== null && special !== 'spread' && special !== 'homing' && special !== 'laser') return { refused: 'unknown' };
  if (special !== null && h.gear.owned[special] === 0) return { refused: 'not-owned' };
  const g = copyGear(h.gear);
  g.fitted = special;
  return withGear(h, g, h.stars);
}

/** Weapons owned: the three specials plus the top Twin guns (the "Fully Loaded" count: 4 means every weapon). */
export const ownedWeapons = (gear: GearState): number =>
  (gear.owned.spread > 0 ? 1 : 0) + (gear.owned.homing > 0 ? 1 : 0) + (gear.owned.laser > 0 ? 1 : 0) + (gear.guns >= 4 ? 1 : 0);
