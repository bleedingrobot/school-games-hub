/**
 * What a pupil has done in Reel Bay (docs/plans/reel/CONTRACT.md "collection.ts"): coins, the fish log with best sizes and medals,
 * the gear from Tama's tackle shed, and which spots and times are open. The server works everything out from replayed fights;
 * the preview uses the same functions.
 *
 * The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
 *   coins (to spend), coinsTotal, fish (caught, all time), trips, log { fishId: { n, bestG, medal } } (one entry per kind caught),
 *   gear { line, reel, rod, bait, boat, lantern, finder } (levels), night (fish caught at night), gumboot, big (fish of 10 kg or
 *   more), giant (hāpuku or kingfish at 85% of top weight), golds (gold size medals), guideDone, pointTrips { day, n },
 *   lastSpot, lastTime. Also kept: ask (the shop question in play: see server.ts).
 *
 * Exports (keep stable):
 *   Progress, LogEntry, Ask, TripFish, TripAdded, Refusal
 *   emptyProgress(), readProgress(raw), publicProgress(p), spotOpen(p, spot), timeOpen(p, time), speciesCount(p), pointTripsLeft(p, today)
 *   addTrip(p, results, today, time?) -> { progress, newSpecies, records, coins, points }
 *   buyItem(p, item) -> Progress | Refusal, priceOf(p.gear, item) (from gear.ts), nextStep(p) -> string
 */
import type { Question } from '../maths/skillPack';
import { POINT_TRIPS_A_DAY, POINTS, SPOT_IDS, TIMES, spotById, type SpotId, type Time } from './config';
import { FISH, FISH_IDS, fishCoins, isGiant, sizeMedal, type FishId, type Medal } from './fish';
import { emptyGear, fixGear, gearById, gearStats, nextLevel, priceOf, type GearId, type GearState } from './gear';

export interface LogEntry {
  /** How many of this fish have been caught. */
  n: number;
  /** The heaviest, in grams. */
  bestG: number;
  /** The best size medal of this kind. */
  medal: Medal;
}

/** A question asked before a shop purchase (kept so a refresh can't be used to look at the answer: only the server sees `question`). */
export interface Ask {
  item: string;
  question: Question;
  /** When it was asked, ms since 1970 (also makes the answer's `once` key). */
  at: number;
}

export interface Progress {
  coins: number;
  coinsTotal: number;
  fish: number;
  trips: number;
  log: Partial<Record<FishId, LogEntry>>;
  gear: GearState;
  night: number;
  gumboot: number;
  big: number;
  giant: number;
  golds: number;
  guideDone: boolean;
  ask?: Ask;
  pointTrips: { day: string; n: number };
  lastSpot: SpotId;
  lastTime: Time;
}

export type Refusal = { refused: 'unknown' | 'maxed' | 'coins' };

export const emptyProgress = (): Progress => ({
  coins: 0, coinsTotal: 0, fish: 0, trips: 0, log: {}, gear: emptyGear(), night: 0, gumboot: 0, big: 0, giant: 0, golds: 0, guideDone: false,
  pointTrips: { day: '', n: 0 }, lastSpot: 'wharf', lastTime: 'morning',
});

const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
const MEDALS: Medal[] = ['bronze', 'silver', 'gold'];

/** A saved progress with every field the game has (an old or empty save gets the new ones). */
export function readProgress(raw: unknown): Progress {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const p = emptyProgress();
  p.coins = count(r.coins);
  p.coinsTotal = count(r.coinsTotal);
  p.fish = count(r.fish);
  p.trips = count(r.trips);
  p.night = count(r.night);
  p.gumboot = count(r.gumboot);
  p.big = count(r.big);
  p.giant = count(r.giant);
  p.guideDone = r.guideDone === true;
  p.gear = fixGear(r.gear);
  const log = (r.log && typeof r.log === 'object' ? r.log : {}) as Record<string, Record<string, unknown>>;
  for (const id of FISH_IDS) {
    const e = log[id];
    if (!e || typeof e !== 'object') continue;
    const medal = MEDALS.includes(e.medal as Medal) ? (e.medal as Medal) : 'bronze';
    p.log[id] = { n: Math.max(1, count(e.n)), bestG: count(e.bestG), medal };
  }
  p.golds = goldsOf(p);
  const pt = r.pointTrips as Record<string, unknown> | undefined;
  if (pt && typeof pt.day === 'string') p.pointTrips = { day: pt.day, n: count(pt.n) };
  if (spotById(r.lastSpot)) p.lastSpot = r.lastSpot as SpotId;
  if (TIMES.includes(r.lastTime as Time)) p.lastTime = r.lastTime as Time;
  const ask = r.ask as Record<string, unknown> | undefined;
  if (ask && typeof ask.item === 'string' && typeof ask.at === 'number' && ask.question && typeof ask.question === 'object') {
    p.ask = { item: ask.item, question: ask.question as Question, at: ask.at };
  }
  return p;
}

/** What the browser may see: everything but the shop question (it has the answer in it). */
export function publicProgress(p: Progress): Omit<Progress, 'ask'> {
  const { ask: _ask, ...rest } = p;
  return rest;
}

const goldsOf = (p: Progress): number => FISH_IDS.filter((id) => p.log[id]?.medal === 'gold').length;
/** Kinds of fish in the fish log. */
export const speciesCount = (p: Progress): number => FISH_IDS.filter((id) => p.log[id] !== undefined).length;

export function spotOpen(p: Progress, spot: SpotId): boolean {
  const s = spotById(spot);
  if (!s) return false;
  if (s.needs === null) return true;
  if (s.needs === 'firstTrip') return p.trips >= 1;
  if (s.needs === 'dinghy') return p.gear.boat >= 1;
  return p.gear.boat >= 2;
}

export function timeOpen(p: Progress, time: Time): boolean {
  return TIMES.includes(time) && (time !== 'night' || p.gear.lantern > 0);
}

export const pointTripsLeft = (p: Progress, today: string): number => Math.max(0, POINT_TRIPS_A_DAY - (p.pointTrips.day === today ? p.pointTrips.n : 0));

/** One cast's result as the trip finishes. Only 'caught' fish count. */
export interface TripFish {
  fish: FishId;
  grams: number;
  outcome: 'caught' | 'snapped' | 'escaped' | 'missed';
}

export interface TripAdded {
  progress: Progress;
  newSpecies: FishId[];
  /** Kinds that beat their own best weight (not counting a first catch). */
  records: FishId[];
  /** Coins from selling the bin. */
  coins: number;
  /** Hub points (the day's first POINT_TRIPS_A_DAY trips only). */
  points: number;
}

/** Saves a finished trip: the caught fish go in the fish log, the bin is sold, the trip counts. */
export function addTrip(p: Progress, results: TripFish[], today: string, time: Time = 'day'): TripAdded {
  const log: Progress['log'] = { ...p.log };
  const newSpecies: FishId[] = [];
  const records: FishId[] = [];
  let coins = 0;
  let caught = 0;
  let gumboot = 0;
  let big = 0;
  let giant = 0;
  for (const r of results) {
    if (r.outcome !== 'caught') continue;
    caught++;
    coins += fishCoins(r.fish, r.grams);
    if (r.fish === 'gumboot') gumboot++;
    if (r.grams >= 10_000) big++;
    if (isGiant(r.fish, r.grams)) giant++;
    const had = log[r.fish];
    const medal = sizeMedal(r.fish, r.grams);
    if (!had) {
      newSpecies.push(r.fish);
      log[r.fish] = { n: 1, bestG: r.grams, medal };
    } else {
      const better = r.grams > had.bestG;
      if (better && !records.includes(r.fish) && !newSpecies.includes(r.fish)) records.push(r.fish);
      log[r.fish] = { n: had.n + 1, bestG: Math.max(had.bestG, r.grams), medal: MEDALS.indexOf(medal) > MEDALS.indexOf(had.medal) ? medal : had.medal };
    }
  }
  const n = p.pointTrips.day === today ? p.pointTrips.n : 0;
  const pays = n < POINT_TRIPS_A_DAY;
  const progress: Progress = {
    ...p, coins: p.coins + coins, coinsTotal: p.coinsTotal + coins, fish: p.fish + caught, trips: p.trips + 1, log,
    night: p.night + (time === 'night' ? caught : 0), gumboot: p.gumboot + gumboot, big: p.big + big, giant: p.giant + giant,
    pointTrips: { day: today, n: n + 1 },
  };
  progress.golds = goldsOf(progress);
  return { progress, newSpecies, records, coins, points: pays ? POINTS.trip + newSpecies.length * POINTS.newSpecies : 0 };
}

/** Buys the next level of an item (the price is taken from the coins). */
export function buyItem(p: Progress, item: string): Progress | Refusal {
  const it = gearById(item);
  if (!it) return { refused: 'unknown' };
  const next = nextLevel(p.gear, it.id);
  if (!next) return { refused: 'maxed' };
  if (p.coins < next.cost) return { refused: 'coins' };
  return { ...p, coins: p.coins - next.cost, gear: { ...p.gear, [it.id]: next.index } };
}

export { priceOf };

const next = (p: Progress, id: GearId) => nextLevel(p.gear, id);

/** One sentence, one action: what to do next. */
export function nextStep(p: Progress): string {
  if (p.trips === 0) return 'Go fishing at the Wharf';
  const boat = next(p, 'boat');
  if (boat && p.coins >= boat.cost) return `Buy the ${boat.label} for ${boat.cost} coins to fish the ${p.gear.boat === 0 ? 'Harbour' : 'Deep'}`;
  const line = next(p, 'line');
  if (line && p.coins >= line.cost && gearStats(p.gear).lineKg < 20) return `Buy ${line.label.replace(/ line$/, '')} line for ${line.cost} coins so bigger fish can’t snap it`;
  if (p.trips === 1) return 'Try the Rocks: different fish live there';
  if (p.gear.lantern > 0 && p.log.conger === undefined) return 'Fish at night with the lantern to find the conger eel';
  if (speciesCount(p) >= FISH_IDS.length) return 'Your fish log is full! Go for gold size medals';
  if (boat) return `Catch fish to earn ${boat.cost - p.coins > 0 ? boat.cost - p.coins : boat.cost} more coins for the ${boat.label}`;
  if (p.gear.lantern === 0 && p.coins >= 150) return 'Buy the lantern for 150 coins to fish at night';
  const missing = FISH_IDS.filter((id) => p.log[id] === undefined && id !== 'gumboot');
  if (missing.length > 0) return `Find the ${FISH[missing[0]].name.toLowerCase()} to fill your fish log`;
  return 'Fish the Deep for a giant hāpuku';
}

export { SPOT_IDS };
