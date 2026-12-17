/**
 * What bites, how big, and the plan of a whole trip. Ported from Tidewater's Bites.js (MIT, see TIDEWATER-LICENSE.md): the same
 * weighted pick (water match x rarity x time of day) and the same small-skewed weights, with plain numbers instead of its smooth
 * curves and `Math.pow`, so the server and every browser plan the same trip from the trip's seed.
 *
 * Exports (keep stable): Bite, pickFish(spot, time, rng), rollGrams(id, rng), planTrip(seed, spot, time, casts, firstTrip),
 * chances(spot, time).
 */
import { ACTIVITY, FIRST_TRIP, spotById, timeIndex, type SpotId, type Time } from './config';
import { FISH, FISH_IDS, type FishId } from './fish';
import { hashSeed, makeRng } from './rng';

export interface Bite {
  fish: FishId;
  /** Integer grams. */
  grams: number;
  /** Steps (1/30 s) the float bobs before the bite: only for show. */
  waitSteps: number;
  /** Seeds the fight's surges. */
  fightSeed: number;
}

/** How likely each kind of fish is to bite here and now (before they are added up to 1). */
function weights(spot: SpotId, time: Time): number[] {
  const water = spotById(spot)?.habitat;
  const ti = timeIndex(time);
  return FISH_IDS.map((id) => {
    const f = FISH[id];
    let hw = 0;
    if (water) for (const k of Object.keys(f.habitat) as (keyof typeof water)[]) hw += (f.habitat[k] ?? 0) * water[k];
    return hw * f.rarity * ACTIVITY[f.time][ti];
  });
}

/** The kind of fish that bites (a weighted pick). */
export function pickFish(spot: SpotId, time: Time, rng: () => number): FishId {
  const w = weights(spot, time);
  let total = 0;
  for (const x of w) total += x;
  if (total < 1e-4) return 'gumboot';
  let r = rng() * total;
  for (let i = 0; i < w.length; i++) {
    r -= w[i];
    if (r <= 0) return FISH_IDS[i];
  }
  return FISH_IDS[FISH_IDS.length - 1];
}

/** Weight in whole grams: skewed to the small end (most fish are small, trophies are rare). `r^2.2` is `r * r * (0.6 + 0.4 * r)`. */
export function rollGrams(id: FishId, rng: () => number): number {
  const [a, b] = FISH[id].kg;
  const r = rng();
  const t = r * r * (0.6 + 0.4 * r);
  return Math.round((a + (b - a) * t) * 1000);
}

/** Every bite of a trip, one per cast, from the trip's seed. The first trip only has small fish. */
export function planTrip(seed: string, spot: SpotId, time: Time, casts: number, firstTrip: boolean): Bite[] {
  const rng = makeRng(hashSeed(seed));
  const bites: Bite[] = [];
  for (let i = 0; i < casts; i++) {
    let fish: FishId;
    let grams: number;
    if (firstTrip) {
      fish = FIRST_TRIP.fish[Math.floor(rng() * FIRST_TRIP.fish.length)];
      const [a, b] = FISH[fish].kg;
      grams = Math.round((a + (b - a) * 0.3 * rng()) * 1000);
    } else {
      fish = pickFish(spot, time, rng);
      grams = rollGrams(fish, rng);
    }
    const waitSteps = 60 + Math.floor(rng() * 121);
    const fightSeed = 1 + Math.floor(rng() * 4294967294);
    bites.push({ fish, grams, waitSteps, fightSeed });
  }
  return bites;
}

/** The fish finder's list: each kind of fish biting here and now with its share (adding up to 1), biggest first. */
export function chances(spot: SpotId, time: Time): { fish: FishId; share: number }[] {
  const w = weights(spot, time);
  let total = 0;
  for (const x of w) total += x;
  if (total <= 0) return [];
  return FISH_IDS.map((fish, i) => ({ fish, share: w[i] / total }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}
