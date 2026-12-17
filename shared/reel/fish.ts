/**
 * Reel Bay's fish: the 22 catches. Ported from Tidewater's FishTable.js (MIT, see TIDEWATER-LICENSE.md): the same fields (kg range,
 * price per kg, fight, stamina, best time, rarity, habitat, length-weight), with New Zealand fish, and prices in coins.
 *
 * Exports (keep stable): FISH, FISH_IDS, FishId, FishDef, Medal, fishCoins(id, grams), fishLengthCm(id, grams) (display only),
 * sizeMedal(id, grams), isGiant(id, grams), sizeShare(id, grams).
 */
import type { Habitat, TimePref } from './config';

export type FishId =
  | 'sprat' | 'spotty' | 'mullet' | 'kahawai' | 'snapper' | 'gurnard' | 'flounder' | 'trevally' | 'kingfish' | 'bluecod' | 'parore'
  | 'moki' | 'wrasse' | 'butterfish' | 'johndory' | 'tarakihi' | 'hapuku' | 'bluenose' | 'conger' | 'octopus' | 'albacore' | 'gumboot';

export interface FishDef {
  name: string;
  /** The te reo Māori name, where the fish has one that is different from its English name. */
  reo?: string;
  /** Lightest and heaviest, in kg. */
  kg: [number, number];
  /** Coins per kg at the fish stand. */
  price: number;
  /** 0..1: how hard it pulls. */
  fight: number;
  /** Seconds of good pressure it takes to tire a typical one. */
  stamina: number;
  time: TimePref;
  /** 0..1: how often it bites compared with the others in the same water. */
  rarity: number;
  habitat: Partial<Record<Habitat, number>>;
  /** Length-weight: weight (g) = a * length (cm) ^ b. */
  lw: [number, number];
}

export const FISH: Record<FishId, FishDef> = {
  sprat: { name: 'Sprat', kg: [0.02, 0.06], price: 40, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.5, habitat: { shallows: 1, pier: 0.8, bay: 0.2 }, lw: [0.0075, 3.1] },
  spotty: { name: 'Spotty', kg: [0.05, 0.25], price: 30, fight: 0.15, stamina: 2.5, time: 'day', rarity: 0.8, habitat: { pier: 1, reef: 0.8, shallows: 0.5 }, lw: [0.012, 3.05] },
  mullet: { name: 'Yellow-eyed mullet', reo: 'aua', kg: [0.15, 0.9], price: 14, fight: 0.3, stamina: 4, time: 'day', rarity: 0.8, habitat: { shallows: 1, pier: 0.5, bay: 0.2 }, lw: [0.0112, 2.98] },
  kahawai: { name: 'Kahawai', kg: [0.5, 4], price: 9, fight: 0.65, stamina: 9, time: 'dawnDusk', rarity: 0.6, habitat: { pier: 0.6, bay: 0.7, shallows: 0.3 }, lw: [0.0095, 3.05] },
  snapper: { name: 'Snapper', reo: 'tāmure', kg: [0.4, 8], price: 16, fight: 0.5, stamina: 8, time: 'dawnDusk', rarity: 0.8, habitat: { reef: 0.5, bay: 0.8, pier: 0.3 }, lw: [0.0173, 2.98] },
  gurnard: { name: 'Red gurnard', reo: 'kumukumu', kg: [0.3, 2.5], price: 15, fight: 0.3, stamina: 5, time: 'any', rarity: 0.6, habitat: { bay: 0.8, shallows: 0.4 }, lw: [0.009, 3.1] },
  flounder: { name: 'Sand flounder', reo: 'pātiki', kg: [0.2, 1.5], price: 18, fight: 0.25, stamina: 4, time: 'day', rarity: 0.6, habitat: { shallows: 1, bay: 0.3 }, lw: [0.022, 2.95] },
  trevally: { name: 'Trevally', reo: 'araara', kg: [0.4, 5], price: 13, fight: 0.7, stamina: 9, time: 'dawnDusk', rarity: 0.5, habitat: { pier: 0.5, bay: 0.6, reef: 0.2 }, lw: [0.02, 2.93] },
  kingfish: { name: 'Yellowtail kingfish', reo: 'haku', kg: [4, 30], price: 12, fight: 0.9, stamina: 18, time: 'dawnDusk', rarity: 0.4, habitat: { bay: 0.6, deep: 0.6 }, lw: [0.008, 3.05] },
  bluecod: { name: 'Blue cod', reo: 'rāwaru', kg: [0.4, 3.5], price: 20, fight: 0.4, stamina: 6, time: 'day', rarity: 0.5, habitat: { reef: 0.8, deep: 0.2 }, lw: [0.0116, 3.04] },
  parore: { name: 'Parore', kg: [0.3, 2], price: 8, fight: 0.35, stamina: 5, time: 'day', rarity: 0.6, habitat: { pier: 0.7, shallows: 0.4, reef: 0.4 }, lw: [0.0209, 2.95] },
  moki: { name: 'Red moki', kg: [0.5, 4.5], price: 14, fight: 0.55, stamina: 8, time: 'any', rarity: 0.45, habitat: { reef: 1 }, lw: [0.0151, 3.02] },
  wrasse: { name: 'Banded wrasse', reo: 'paketi', kg: [0.1, 0.6], price: 22, fight: 0.25, stamina: 3, time: 'day', rarity: 0.5, habitat: { reef: 0.9, shallows: 0.2 }, lw: [0.0151, 3.07] },
  butterfish: { name: 'Butterfish', reo: 'mararī', kg: [0.2, 1.2], price: 20, fight: 0.3, stamina: 4, time: 'day', rarity: 0.4, habitat: { reef: 0.8 }, lw: [0.0089, 3.1] },
  johndory: { name: 'John dory', reo: 'kuparu', kg: [0.6, 4], price: 22, fight: 0.4, stamina: 7, time: 'dawnDusk', rarity: 0.3, habitat: { bay: 0.6, deep: 0.3, pier: 0.2 }, lw: [0.0263, 2.9] },
  tarakihi: { name: 'Tarakihi', kg: [0.4, 2.5], price: 15, fight: 0.35, stamina: 5, time: 'day', rarity: 0.6, habitat: { bay: 0.6, reef: 0.3, deep: 0.3 }, lw: [0.0155, 3.0] },
  hapuku: { name: 'Hāpuku', kg: [5, 40], price: 14, fight: 0.8, stamina: 20, time: 'any', rarity: 0.35, habitat: { deep: 1 }, lw: [0.0122, 3.0] },
  bluenose: { name: 'Bluenose', kg: [3, 20], price: 13, fight: 0.75, stamina: 16, time: 'any', rarity: 0.35, habitat: { deep: 0.8 }, lw: [0.0124, 3.0] },
  conger: { name: 'Conger eel', reo: 'kōiro', kg: [1.5, 15], price: 8, fight: 0.6, stamina: 12, time: 'night', rarity: 0.5, habitat: { reef: 0.5, pier: 0.3, deep: 0.2 }, lw: [0.0007, 3.1] },
  octopus: { name: 'Octopus', reo: 'wheke', kg: [0.5, 3.5], price: 14, fight: 0.4, stamina: 7, time: 'night', rarity: 0.35, habitat: { reef: 0.6, shallows: 0.2 }, lw: [0.05, 3.0] },
  albacore: { name: 'Albacore tuna', kg: [5, 25], price: 12, fight: 0.95, stamina: 22, time: 'dawnDusk', rarity: 0.3, habitat: { deep: 0.8 }, lw: [0.0145, 3.0] },
  gumboot: { name: 'Old gumboot', kg: [1, 1], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.15, habitat: { shallows: 0.4, pier: 0.4, bay: 0.3, reef: 0.2, deep: 0.1 }, lw: [0.0233, 3.0] },
};

export const FISH_IDS = Object.keys(FISH) as FishId[];

export type Medal = 'bronze' | 'silver' | 'gold';

/** How far up its weight range a catch is, 0 to 1 (a fixed-size catch counts 0). */
export function sizeShare(id: FishId, grams: number): number {
  const [lo, hi] = FISH[id].kg;
  if (hi <= lo) return 0;
  return Math.max(0, Math.min(1, (grams / 1000 - lo) / (hi - lo)));
}

/** Coins at the fish stand: price per kg, a bit more for trophy-sized ones (Tidewater's fishValue). At least 1, except the gumboot. */
export function fishCoins(id: FishId, grams: number): number {
  const f = FISH[id];
  if (f.price <= 0) return 0;
  const t = sizeShare(id, grams);
  return Math.max(1, Math.round(f.price * (grams / 1000) * (1 + (0.25 * Math.max(0, t - 0.7)) / 0.3)));
}

/** Total length in cm from the length-weight relation. For drawing the catch card only (uses Math.pow). */
export function fishLengthCm(id: FishId, grams: number): number {
  const [a, b] = FISH[id].lw;
  return Math.round(Math.pow(Math.max(grams, 1) / a, 1 / b));
}

/** Bronze for any size, silver half way up its range, gold 85% up. */
export function sizeMedal(id: FishId, grams: number): Medal {
  const t = sizeShare(id, grams);
  return t >= 0.85 ? 'gold' : t >= 0.5 ? 'silver' : 'bronze';
}

/** A hāpuku or a kingfish at 85% of its top weight. */
export function isGiant(id: FishId, grams: number): boolean {
  return (id === 'hapuku' || id === 'kingfish') && sizeShare(id, grams) >= 0.85;
}
