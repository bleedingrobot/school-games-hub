/**
 * What bites, how big, and the plan of a whole trip. Ported from Tidewater's Bites.js (MIT, see TIDEWATER-LICENSE.md): the same
 * weighted pick (water match x rarity x time of day) and the same small-skewed weights, with plain numbers instead of its smooth
 * curves and `Math.pow`, so the server and every browser plan the same trip from the trip's seed.
 *
 * Exports (keep stable): Bite, TripExtra, pickFish(spot, time, rng, extra?), rollGrams(id, rng), planTrip(seed, spot, time, casts,
 * firstTrip, extra?), chances(spot, time, extra?).
 *
 * The extras (docs/plans/reel-expansion/PLAN.md): the bait (legends only bite on theirs), the day's weather, the season, the tide
 * (high water: bigger fish at the Wharf and Beach), the class's Clean Bay boost (rare ones twice as likely) and a forced first
 * catch (the tide map bottle, the treasure chest). Special looks come from a second generator, so the fish and sizes of a seed are
 * the same as before the extras.
 */
import { ACTIVITY, FIRST_TRIP, isPoolSpot, spotById, timeIndex, type SpotId, type Time } from './config';
import { baitLikes, monsterGrams, rollVariant, seasonOn, weatherFor, weatherLikes, type Tide, type Variant, type Weather } from './extras';
import { FISH, FISH_IDS, kindOf, type BaitId, type FishId } from './fish';
import { hashSeed, makeRng } from './rng';

export interface Bite {
  fish: FishId;
  /** Integer grams. */
  grams: number;
  /** Steps (1/30 s) the float bobs before the bite: only for show. */
  waitSteps: number;
  /** Seeds the fight's surges. */
  fightSeed: number;
  /** A special look: shiny, albino, a colour, a monster, a hermit crab's shell, a Santa hat, glowing. */
  v?: Variant;
}

export interface TripExtra {
  /** The NZ day (YYYY-MM-DD): weather and season. */
  day?: string;
  bait?: BaitId;
  /** Worked out from day and time when not given. */
  weather?: Weather;
  tide?: Tide;
  /** The class's Clean Bay meter is full today. */
  boost?: boolean;
  /** The first cast's catch, whatever the water (tide map bottle, treasure chest). */
  force?: FishId;
}

/** How likely each kind of fish is to bite here and now (before they are added up to 1). */
function weights(spot: SpotId, time: Time, extra: TripExtra = {}): number[] {
  const water = spotById(spot)?.habitat;
  const ti = timeIndex(time);
  const bait = extra.bait ?? 'plain';
  const weather = extra.weather ?? (extra.day ? weatherFor(extra.day, time) : 'sun');
  const season = extra.day ? seasonOn(extra.day) : null;
  return FISH_IDS.map((id) => {
    const f = FISH[id];
    if (f.forced) return 0;
    if (f.season && f.season !== season) return 0;
    let hw = 0;
    if (water) for (const k of Object.keys(f.habitat) as (keyof typeof water)[]) hw += (f.habitat[k] ?? 0) * water[k];
    if (hw <= 0) return 0;
    const rare = extra.boost && (f.rarity < 0.3 || kindOf(id) === 'legend') ? 2 : 1;
    return hw * f.rarity * ACTIVITY[f.time][ti] * baitLikes(bait, id) * weatherLikes(weather, id) * rare;
  });
}

/** The kind of fish that bites (a weighted pick). */
export function pickFish(spot: SpotId, time: Time, rng: () => number, extra: TripExtra = {}): FishId {
  const w = weights(spot, time, extra);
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
export function planTrip(seed: string, spot: SpotId, time: Time, casts: number, firstTrip: boolean, extra: TripExtra = {}): Bite[] {
  const rng = makeRng(hashSeed(seed));
  const looks = makeRng(hashSeed(`${seed}:looks`));
  const ctx = { season: extra.day ? seasonOn(extra.day) : null, time, boost: extra.boost === true };
  const highWater = extra.tide === 'high' && (spot === 'wharf' || spot === 'beach');
  const pool = isPoolSpot(spot);
  const bites: Bite[] = [];
  for (let i = 0; i < casts; i++) {
    let fish: FishId;
    let grams: number;
    if (firstTrip) {
      fish = FIRST_TRIP.fish[Math.floor(rng() * FIRST_TRIP.fish.length)];
      const [a, b] = FISH[fish].kg;
      grams = Math.round((a + (b - a) * 0.3 * rng()) * 1000);
    } else {
      fish = pickFish(spot, time, rng, extra);
      grams = rollGrams(fish, rng);
      if (i === 0 && extra.force) {
        fish = extra.force;
        grams = rollGrams(fish, rng);
      }
    }
    const waitSteps = pool ? 0 : 60 + Math.floor(rng() * 121);
    const fightSeed = 1 + Math.floor(rng() * 4294967294);
    const v = firstTrip ? undefined : rollVariant(looks, fish, ctx);
    if (v === 'monster') grams = monsterGrams(fish, looks);
    else if (highWater && kindOf(fish) === 'fish') grams = Math.round(grams * 1.15);
    bites.push(v ? { fish, grams, waitSteps, fightSeed, v } : { fish, grams, waitSteps, fightSeed });
  }
  return bites;
}

/** The fish finder's list: each kind of fish biting here and now with its share (adding up to 1), biggest first. */
export function chances(spot: SpotId, time: Time, extra: TripExtra = {}): { fish: FishId; share: number }[] {
  const w = weights(spot, time, extra);
  let total = 0;
  for (const x of w) total += x;
  if (total <= 0) return [];
  return FISH_IDS.map((fish, i) => ({ fish, share: w[i] / total }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}
