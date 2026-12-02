/**
 * Iron Thunder's Garage (docs/IRON-PLAN.md, section 12; Stage 8b): looks bought with coins. All 9 cars stay free (they have
 * been since Stage 5), so the Garage sells looks only: paint jobs, decals, wheels, exhaust flames and horns. Anything
 * bought can be worn on any car, and each car keeps its own set. Pure: the server's `buy`/`wear` and the menu share it.
 */
import { CARS } from './config';

export const GARAGE_SLOTS = ['paint', 'decal', 'wheels', 'flames', 'horn'] as const;
export type GarageSlot = (typeof GARAGE_SLOTS)[number];

export interface GarageItem {
  id: string;
  slot: GarageSlot;
  name: string;
  price: number;
  /** paint: [body, trim]; decal: its colour; wheels: the hub colour; flames: [slide, big slide, nitro]; horn: notes in Hz. */
  colours?: readonly string[];
  /** decal: its pattern; horn: its notes. */
  kind?: 'stripe' | 'twin' | 'checks' | 'bolts' | 'stars';
  notes?: readonly number[];
}

export const GARAGE: readonly GarageItem[] = [
  { id: 'paint-lava', slot: 'paint', name: 'Lava Red', price: 60, colours: ['#d6261c', '#ffb000'] },
  { id: 'paint-ice', slot: 'paint', name: 'Ice Blue', price: 60, colours: ['#7fd3ff', '#ffffff'] },
  { id: 'paint-toxic', slot: 'paint', name: 'Toxic Green', price: 90, colours: ['#7cff2b', '#1d1f23'] },
  { id: 'paint-grape', slot: 'paint', name: 'Grape Crush', price: 90, colours: ['#7b2cbf', '#ffd43b'] },
  { id: 'paint-sunset', slot: 'paint', name: 'Sunset Orange', price: 120, colours: ['#ff7a1a', '#2b1055'] },
  { id: 'paint-midnight', slot: 'paint', name: 'Midnight', price: 140, colours: ['#0b1026', '#00e5ff'] },
  { id: 'paint-bubblegum', slot: 'paint', name: 'Bubblegum', price: 160, colours: ['#ff7ac6', '#ffffff'] },
  { id: 'paint-gold', slot: 'paint', name: 'Solid Gold', price: 200, colours: ['#f5c542', '#7a4a00'] },
  { id: 'decal-stripe', slot: 'decal', name: 'Racing Stripe', price: 40, kind: 'stripe', colours: ['#ffffff'] },
  { id: 'decal-twin', slot: 'decal', name: 'Twin Stripes', price: 60, kind: 'twin', colours: ['#ffd43b'] },
  { id: 'decal-checks', slot: 'decal', name: 'Chequered', price: 80, kind: 'checks', colours: ['#ffffff'] },
  { id: 'decal-bolts', slot: 'decal', name: 'Lightning Bolts', price: 100, kind: 'bolts', colours: ['#ffe14d'] },
  { id: 'decal-stars', slot: 'decal', name: 'Star Spangled', price: 120, kind: 'stars', colours: ['#ffffff'] },
  { id: 'wheels-black', slot: 'wheels', name: 'Black Rims', price: 80, colours: ['#2a2d33'] },
  { id: 'wheels-red', slot: 'wheels', name: 'Red Rims', price: 100, colours: ['#e03131'] },
  { id: 'wheels-neon', slot: 'wheels', name: 'Neon Rims', price: 120, colours: ['#39ff14'] },
  { id: 'wheels-gold', slot: 'wheels', name: 'Gold Rims', price: 150, colours: ['#f5c542'] },
  { id: 'flames-green', slot: 'flames', name: 'Green Fire', price: 120, colours: ['#2bff88', '#9dff2b', '#00ffd5'] },
  { id: 'flames-pink', slot: 'flames', name: 'Pink Fire', price: 160, colours: ['#ff5ad1', '#ff2b8a', '#c04bff'] },
  { id: 'flames-ice', slot: 'flames', name: 'Ice Fire', price: 200, colours: ['#bff4ff', '#58d5ff', '#ffffff'] },
  { id: 'flames-rainbow', slot: 'flames', name: 'Rainbow Fire', price: 250, colours: ['#ff3b30', '#ffd43b', '#2f8dff'] },
  { id: 'horn-truck', slot: 'horn', name: 'Truck Horn', price: 50, notes: [110, 138] },
  { id: 'horn-clown', slot: 'horn', name: 'Clown Honk', price: 50, notes: [520, 390] },
  { id: 'horn-tune', slot: 'horn', name: 'Party Tune', price: 50, notes: [523, 659, 784, 1047] },
  { id: 'horn-ship', slot: 'horn', name: 'Ship Horn', price: 50, notes: [73, 73] },
];

export const garageItem = (id: unknown): GarageItem | undefined => GARAGE.find((g) => g.id === id);

/** What a pupil owns and what each car wears (`iron_progress.garage`). */
export interface GarageState {
  owned: string[];
  wear: Record<string, Partial<Record<GarageSlot, string>>>;
}

export const emptyGarage = (): GarageState => ({ owned: [], wear: {} });

/** A saved garage as the server keeps it, tidied: only real items, worn only if owned, only real cars. */
export function readGarage(raw: unknown): GarageState {
  const g = (raw && typeof raw === 'object' ? raw : {}) as { owned?: unknown; wear?: unknown };
  const owned = Array.isArray(g.owned) ? [...new Set(g.owned.filter((id): id is string => !!garageItem(id)))] : [];
  const wear: GarageState['wear'] = {};
  if (g.wear && typeof g.wear === 'object') {
    for (const [car, set] of Object.entries(g.wear as Record<string, unknown>)) {
      if (!CARS.some((c) => c.id === car) || !set || typeof set !== 'object') continue;
      const keep: Partial<Record<GarageSlot, string>> = {};
      for (const slot of GARAGE_SLOTS) {
        const id = (set as Record<string, unknown>)[slot];
        const item = garageItem(id);
        if (item && item.slot === slot && owned.includes(item.id)) keep[slot] = item.id;
      }
      if (Object.keys(keep).length) wear[car] = keep;
    }
  }
  return { owned, wear };
}

/** Buying: the new garage and coins, or why not. */
export function buyItem(g: GarageState, coins: number, id: unknown): { garage: GarageState; coins: number } | 'unknown' | 'owned' | 'coins' {
  const item = garageItem(id);
  if (!item) return 'unknown';
  if (g.owned.includes(item.id)) return 'owned';
  if (coins < item.price) return 'coins';
  return { garage: { owned: [...g.owned, item.id], wear: g.wear }, coins: coins - item.price };
}

/** Wearing (or taking off, with item null) a slot on one car. Null if that can't be worn. */
export function wearItem(g: GarageState, car: unknown, slot: unknown, id: unknown): GarageState | null {
  if (!CARS.some((c) => c.id === car) || !(GARAGE_SLOTS as readonly unknown[]).includes(slot)) return null;
  const s = slot as GarageSlot;
  const set = { ...(g.wear[car as string] ?? {}) };
  if (id === null) delete set[s];
  else {
    const item = garageItem(id);
    if (!item || item.slot !== s || !g.owned.includes(item.id)) return null;
    set[s] = item.id;
  }
  const wear = { ...g.wear };
  if (Object.keys(set).length) wear[car as string] = set;
  else delete wear[car as string];
  return { owned: g.owned, wear };
}

/** How one car looks with what it wears (the renderer draws it; nothing here changes how it drives). */
export interface CarLook {
  paint?: readonly string[];
  decal?: { kind: NonNullable<GarageItem['kind']>; colour: string };
  hub?: string;
  flames?: readonly string[];
  horn?: readonly number[];
}

export function lookOf(g: GarageState | null | undefined, car: string): CarLook {
  const set = g?.wear[car] ?? {};
  const get = (slot: GarageSlot) => garageItem(set[slot]);
  const d = get('decal');
  return {
    paint: get('paint')?.colours,
    decal: d?.kind && d.colours ? { kind: d.kind, colour: d.colours[0] } : undefined,
    hub: get('wheels')?.colours?.[0],
    flames: get('flames')?.colours,
    horn: get('horn')?.notes,
  };
}

/** What one car wears, as item ids (sent to the other racers in a live race, who rebuild the look with lookOfWorn). */
export const wornOn = (g: GarageState | null | undefined, car: string): string[] => Object.values(g?.wear[car] ?? {}).filter((id): id is string => !!id);

/** How a car looks from worn item ids sent over the wire: only real items, one a slot. Nothing to fear from a bad list. */
export function lookOfWorn(ids: unknown): CarLook | undefined {
  if (!Array.isArray(ids) || !ids.length) return undefined;
  const wear: Partial<Record<GarageSlot, string>> = {};
  for (const id of ids.slice(0, GARAGE_SLOTS.length)) {
    const item = garageItem(id);
    if (item && !wear[item.slot]) wear[item.slot] = item.id;
  }
  return lookOf({ owned: [], wear: { x: wear } }, 'x');
}

/** Coins for everything in the Garage (section 12's "the Garage outlasts the big goal"). */
export const GARAGE_TOTAL = GARAGE.reduce((n, g) => n + g.price, 0);
