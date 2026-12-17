/**
 * Bolt Brawlers' Garage: the parts that build the pupil's robot (docs/BRAWL-PLAN.md section 3) and the pure buy / sell / fit
 * rules. The server works the purchases out; the preview uses the same functions. Built like Falcon Flight's gear.ts.
 *
 * The saved shape (contract): gear = { armour 1..4, core 1..3, charger 1..3, uppercut: boolean, spin: boolean, paints: string[]
 * (owned paint ids, 'orange' always), tops: string[] (owned head tops), paint: id, top: id | null }. The Spark Ball is always
 * owned. Selling gives floor(price / 2) of the top level owned (free levels sell for nothing; the Spark Ball can't be sold); a
 * paint or top that is sold comes off the robot. Fitting a paint or top is free.
 *
 * Exports (keep stable):
 *   Loadout, START_LOADOUT, FULL_LOADOUT, GearState, emptyGear(), fixGear(g), loadoutFrom(gear) -> Loadout
 *   PartKind, Part, PartId, PARTS, PAINTS, TOPS, DEFAULT_PAINT, partById(id), levelOf(gear, id), nextLevel(gear, id),
 *   priceOf(gear, id) -> bolts | null, sellValue(gear, id) -> bolts | null
 *   Garage ({ bolts, gear }), GarageRefusal, buyPart(g, id), sellPart(g, id), fitLook(g, { paint?, top? })
 *   specialsOwned(gear) -> 1..3 (the Spark Ball counts)
 *   RIVAL_PAINTS, rivalPaintId(n), paintColour(id)   Champion mode: a rival's colour, unlocked (free) by its first Champion win
 */
import { RIVALS } from './rivals';

/** What a fight starts with (fixed for the fight). */
export interface Loadout {
  /** Armour plating 1..4 (power 100, 115, 130, 150). */
  armour: number;
  /** Power core 1..3 (damage ×1, ×1.1, ×1.2). */
  core: number;
  /** Super charger 1..3 (Super bar fills ×1, ×1.25, ×1.5). */
  charger: number;
  specials: { uppercut: boolean; spin: boolean };
  /** Looks only. */
  paint: string;
  top: string | null;
}

export const DEFAULT_PAINT = 'orange';
export const START_LOADOUT: Loadout = { armour: 1, core: 1, charger: 1, specials: { uppercut: false, spin: false }, paint: DEFAULT_PAINT, top: null };
/** Everything bought (the tests fight all 12 rivals with it). */
export const FULL_LOADOUT: Loadout = { armour: 4, core: 3, charger: 3, specials: { uppercut: true, spin: true }, paint: 'teal', top: 'crown' };

export type PartKind = 'special' | 'armour' | 'core' | 'charger' | 'paint' | 'top';

export interface Part {
  id: string;
  name: string;
  kind: PartKind;
  /** Bolts for level 1, 2, …; 0 for a free starting level. A one-level part has one price. */
  prices: readonly number[];
  /** What it does, in a pupil's words (the Garage cards). */
  what: string;
  /** A paint's colour (the screens paint the robot with it). */
  colour?: string;
}
export type PartId = string;

/** The 8 paint jobs (80 bolts each); orange is the robot's own colour, always owned. */
export const PAINTS: ReadonlyArray<{ id: string; name: string; colour: string }> = [
  { id: 'teal', name: 'Teal', colour: '#1fb5a8' },
  { id: 'red', name: 'Racing red', colour: '#e0372d' },
  { id: 'blue', name: 'Electric blue', colour: '#2f7de1' },
  { id: 'green', name: 'Lime green', colour: '#62c434' },
  { id: 'purple', name: 'Purple', colour: '#8e44ad' },
  { id: 'pink', name: 'Hot pink', colour: '#ff5ab0' },
  { id: 'gold', name: 'Gold', colour: '#f1c40f' },
  { id: 'chrome', name: 'Chrome', colour: '#c9d1d9' },
];
export const ORANGE = { id: DEFAULT_PAINT, name: 'Orange', colour: '#ff8a1f' } as const;
/** Rival paints ('rival-1'..'rival-12'): each rival's own colour, unlocked by beating its Champion rematch. Never bought or sold. */
const RIVAL_PAINT_NAMES = [
  'Rusty Red', 'Clank Grey', 'Sprocket Green', 'Boiler Red', 'Zappa Yellow', 'Widget Teal', 'Mag-Lev Steel', 'Volt Purple', 'Hydra Green',
  'Toaster Orange', 'Chrome Silver', 'Mega Bolt Navy',
];
export const rivalPaintId = (n: number): string => `rival-${n}`;
export const RIVAL_PAINTS: ReadonlyArray<{ id: string; name: string; colour: string; rival: number }> = RIVALS.map((r, i) => ({
  id: rivalPaintId(r.n), name: RIVAL_PAINT_NAMES[i] ?? r.name, colour: r.look.colour, rival: r.n,
}));
/** Any paint's colour (orange for an unknown id). */
export const paintColour = (id: string): string =>
  (id === DEFAULT_PAINT ? ORANGE : PAINTS.find((p) => p.id === id) ?? RIVAL_PAINTS.find((p) => p.id === id) ?? ORANGE).colour;

/** The 6 head tops (120 bolts each). */
export const TOPS: ReadonlyArray<{ id: string; name: string }> = [
  { id: 'antenna', name: 'Antenna' },
  { id: 'mohawk', name: 'Mohawk' },
  { id: 'cap', name: 'Cap' },
  { id: 'crown', name: 'Crown' },
  { id: 'horns', name: 'Horns' },
  { id: 'propeller', name: 'Propeller' },
];

/** The Garage (plan section 3). */
export const PARTS: readonly Part[] = [
  { id: 'spark', name: 'Spark Ball', kind: 'special', prices: [0], what: 'Special: throw a ball of sparks.' },
  { id: 'uppercut', name: 'Rocket Uppercut', kind: 'special', prices: [250], what: '↑ + Special: a rising hit that beats jump-ins.' },
  { id: 'spin', name: 'Spin Kick', kind: 'special', prices: [400], what: '↓ + Special: a spinning kick that hits again and again as it moves forward.' },
  { id: 'armour', name: 'Armour plating', kind: 'armour', prices: [0, 150, 400, 800], what: 'More power: 100, 115, 130, then 150.' },
  { id: 'core', name: 'Power core', kind: 'core', prices: [0, 300, 700], what: 'Harder hits: ×1, ×1.1, then ×1.2 damage.' },
  { id: 'charger', name: 'Super charger', kind: 'charger', prices: [0, 250, 600], what: 'The Super bar fills faster: ×1, ×1.25, then ×1.5.' },
  ...PAINTS.map((p): Part => ({ id: `paint-${p.id}`, name: `${p.name} paint`, kind: 'paint', prices: [80], what: 'A new paint job. Looks only.', colour: p.colour })),
  ...TOPS.map((t): Part => ({ id: `top-${t.id}`, name: t.name, kind: 'top', prices: [120], what: 'A new head top. Looks only.' })),
];
export const partById = (id: string): Part | undefined => PARTS.find((p) => p.id === id);

export interface GearState {
  armour: number;
  core: number;
  charger: number;
  uppercut: boolean;
  spin: boolean;
  paints: string[];
  tops: string[];
  paint: string;
  top: string | null;
}
export const emptyGear = (): GearState => ({ armour: 1, core: 1, charger: 1, uppercut: false, spin: false, paints: [DEFAULT_PAINT], tops: [], paint: DEFAULT_PAINT, top: null });

/** A saved gear with every field and sane levels. */
export function fixGear(g: Partial<GearState> | undefined): GearState {
  const e = emptyGear();
  if (!g) return e;
  const level = (v: unknown, max: number) => (typeof v === 'number' && Number.isInteger(v) ? Math.max(1, Math.min(max, v)) : 1);
  const paints = Array.isArray(g.paints) ? g.paints.filter((p) => typeof p === 'string') : [];
  if (!paints.includes(DEFAULT_PAINT)) paints.unshift(DEFAULT_PAINT);
  const tops = Array.isArray(g.tops) ? g.tops.filter((t) => typeof t === 'string') : [];
  return {
    armour: level(g.armour, 4), core: level(g.core, 3), charger: level(g.charger, 3), uppercut: g.uppercut === true, spin: g.spin === true,
    paints, tops, paint: typeof g.paint === 'string' && paints.includes(g.paint) ? g.paint : DEFAULT_PAINT,
    top: typeof g.top === 'string' && tops.includes(g.top) ? g.top : null,
  };
}

/** The fight's loadout from the saved gear. */
export function loadoutFrom(raw: GearState): Loadout {
  const g = fixGear(raw);
  return { armour: g.armour, core: g.core, charger: g.charger, specials: { uppercut: g.uppercut, spin: g.spin }, paint: g.paint, top: g.top };
}

/** Specials owned (the Spark Ball always counts): the "Full Toolkit" count. */
export const specialsOwned = (gear: GearState): number => 1 + (gear.uppercut ? 1 : 0) + (gear.spin ? 1 : 0);

/** The level a part is at now (one-level parts: 1 owned, 0 not). */
export function levelOf(gear: GearState, id: string): number {
  const part = partById(id);
  if (!part) return 0;
  switch (part.kind) {
    case 'armour': return gear.armour;
    case 'core': return gear.core;
    case 'charger': return gear.charger;
    case 'special': return id === 'spark' ? 1 : (id === 'uppercut' ? gear.uppercut : gear.spin) ? 1 : 0;
    case 'paint': return gear.paints.includes(id.slice(6)) ? 1 : 0;
    case 'top': return gear.tops.includes(id.slice(4)) ? 1 : 0;
  }
}
/** The level a purchase would bring (null: already at its top). */
export function nextLevel(gear: GearState, id: string): number | null {
  const part = partById(id);
  if (!part) return null;
  const now = levelOf(gear, id);
  return now < part.prices.length ? now + 1 : null;
}
/** The bolts the next level costs (null: nothing left to buy there). */
export function priceOf(gear: GearState, id: string): number | null {
  const part = partById(id);
  const next = nextLevel(gear, id);
  return part && next !== null ? part.prices[next - 1] : null;
}
/** What selling gives back: half the price of the top level owned (null: nothing to sell, or a free level). */
export function sellValue(gear: GearState, id: string): number | null {
  const part = partById(id);
  if (!part) return null;
  const now = levelOf(gear, id);
  if (now <= 0 || part.prices[now - 1] === 0) return null;
  return Math.floor(part.prices[now - 1] / 2);
}

/** Anything with bolts to spend and gear (Progress is one). */
export interface Garage {
  bolts: number;
  gear: GearState;
}
export type GarageRefusal = { refused: 'unknown' | 'maxed' | 'bolts' | 'nothing' | 'not-owned' };

const copyGear = (g: GearState): GearState => {
  const f = fixGear(g);
  return { ...f, paints: [...f.paints], tops: [...f.tops] };
};

/** Buys the next level of a part. A new paint or top is put on straight away. */
export function buyPart<G extends Garage>(h: G, id: string): G | GarageRefusal {
  const part = partById(id);
  if (!part) return { refused: 'unknown' };
  const price = priceOf(fixGear(h.gear), id);
  if (price === null) return { refused: 'maxed' };
  if (h.bolts < price) return { refused: 'bolts' };
  const g = copyGear(h.gear);
  if (part.kind === 'armour') g.armour++;
  else if (part.kind === 'core') g.core++;
  else if (part.kind === 'charger') g.charger++;
  else if (id === 'uppercut') g.uppercut = true;
  else if (id === 'spin') g.spin = true;
  else if (part.kind === 'paint') {
    g.paints.push(id.slice(6));
    g.paint = id.slice(6);
  } else if (part.kind === 'top') {
    g.tops.push(id.slice(4));
    g.top = id.slice(4);
  }
  return { ...h, bolts: h.bolts - price, gear: g };
}

/** Sells the top level of a part for half its price. A paint or top sold comes off the robot. */
export function sellPart<G extends Garage>(h: G, id: string): G | GarageRefusal {
  const part = partById(id);
  if (!part) return { refused: 'unknown' };
  const value = sellValue(fixGear(h.gear), id);
  if (value === null) return { refused: 'nothing' };
  const g = copyGear(h.gear);
  if (part.kind === 'armour') g.armour--;
  else if (part.kind === 'core') g.core--;
  else if (part.kind === 'charger') g.charger--;
  else if (id === 'uppercut') g.uppercut = false;
  else if (id === 'spin') g.spin = false;
  else if (part.kind === 'paint') {
    const paint = id.slice(6);
    g.paints = g.paints.filter((p) => p !== paint);
    if (g.paint === paint) g.paint = DEFAULT_PAINT;
  } else if (part.kind === 'top') {
    const top = id.slice(4);
    g.tops = g.tops.filter((t) => t !== top);
    if (g.top === top) g.top = null;
  }
  return { ...h, bolts: h.bolts + value, gear: g };
}

/** Puts on an owned paint (an id from PAINTS or 'orange') and/or an owned top (or null for none). Free. */
export function fitLook<G extends Garage>(h: G, look: { paint?: string; top?: string | null }): G | GarageRefusal {
  const g = copyGear(h.gear);
  if (look.paint !== undefined) {
    if (look.paint !== DEFAULT_PAINT && !PAINTS.some((p) => p.id === look.paint) && !RIVAL_PAINTS.some((p) => p.id === look.paint)) return { refused: 'unknown' };
    if (!g.paints.includes(look.paint)) return { refused: 'not-owned' };
    g.paint = look.paint;
  }
  if (look.top !== undefined) {
    if (look.top !== null && !TOPS.some((t) => t.id === look.top)) return { refused: 'unknown' };
    if (look.top !== null && !g.tops.includes(look.top)) return { refused: 'not-owned' };
    g.top = look.top;
  }
  return { ...h, gear: g };
}
