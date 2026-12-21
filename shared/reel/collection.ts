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
import {
  CHEST_REWARD, MAP_PIECES, MOANA_REWARD, NOTES, SET_PEARLS, SETS, TANK_SIZE, VARIANT_IDS, VARIANTS, moanaAsk, moanaMatches, pickNote,
  setDone, type MoanaAsk, type Variant,
} from './extras';
import { FISH, FISH_IDS, RECYCLE_COINS, fishCoins, isGiant, kindOf, sizeMedal, type FishId, type Medal } from './fish';
import { DECO_IDS, LOOK_IDS, emptyGear, fixGear, gearById, gearStats, nextLevel, priceOf, type GearId, type GearState } from './gear';
import { emptyTeam, readTeam, type Team } from './team';

export interface LogEntry {
  /** How many of this fish have been caught. */
  n: number;
  /** The heaviest, in grams. */
  bestG: number;
  /** The best size medal of this kind. */
  medal: Medal;
  /** Special looks caught of this kind (shiny, albino, shells...). */
  v?: Variant[];
}

/** How the Rock Pools were opened ('' still shut): 10 kinds in the catch book, the tide map bottle, or reef boots. */
export type PoolsKey = '' | 'log' | 'bottle' | 'boots';
/** Kinds in the catch book that open the Rock Pools. */
export const POOLS_KINDS = 10;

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
  // The expansion (docs/plans/reel-expansion/PLAN.md). Field names are read by the database's achievement counts.
  pearls: number;
  /** Notes found in bottles (extras.ts NOTES ids), oldest first. */
  notes: string[];
  /** Map pieces held (0-4); 4 puts the treasure chest on the next trip. */
  mapPieces: number;
  chests: number;
  /** Sea serpent sightings. */
  serpent: number;
  /** Bits of trash recycled. */
  trash: number;
  shinies: number;
  /** Rare looks caught (albino, colours, monsters, golden shells), not counting shinies. */
  rareLooks: number;
  /** Times Marina gave a pearl. */
  mermaid: number;
  /** Legend kinds landed. */
  legends: number;
  /** Collection sets finished (rewards given). */
  sets: string[];
  pools: PoolsKey;
  /** The home aquarium: up to TANK_SIZE kinds from the catch book and the decorations put in. */
  tank: { fish: FishId[]; deco: GearId[] };
  /** The boat look in use ('' plain). */
  look: GearId | '';
  /** Aunty Moana's request: the day, how many brought, whether it is done. */
  moana: { day: string; n: number; done: boolean };
  /** The crab pot is in the water since this NZ day ('' not set). */
  pot: string;
  /** Crab races today and wins all time. */
  races: { day: string; n: number; wins: number };
  /** The crab team: training, hats, cups and the race waiting to be run (team.ts). */
  team: Team;
}

export type Refusal = { refused: 'unknown' | 'maxed' | 'coins' | 'pearls' };

export const emptyProgress = (): Progress => ({
  coins: 0, coinsTotal: 0, fish: 0, trips: 0, log: {}, gear: emptyGear(), night: 0, gumboot: 0, big: 0, giant: 0, golds: 0, guideDone: false,
  pointTrips: { day: '', n: 0 }, lastSpot: 'wharf', lastTime: 'morning',
  pearls: 0, notes: [], mapPieces: 0, chests: 0, serpent: 0, trash: 0, shinies: 0, rareLooks: 0, mermaid: 0, legends: 0, sets: [], pools: '',
  tank: { fish: [], deco: [] }, look: '', moana: { day: '', n: 0, done: false }, pot: '', races: { day: '', n: 0, wins: 0 }, team: emptyTeam(),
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
    const v = Array.isArray(e.v) ? (e.v as unknown[]).filter((x): x is Variant => VARIANT_IDS.includes(x as Variant)) : [];
    p.log[id] = v.length > 0 ? { n: Math.max(1, count(e.n)), bestG: count(e.bestG), medal, v } : { n: Math.max(1, count(e.n)), bestG: count(e.bestG), medal };
  }
  p.pearls = count(r.pearls);
  p.notes = Array.isArray(r.notes) ? (r.notes as unknown[]).filter((x): x is string => typeof x === 'string' && NOTES.some((n) => n.id === x)) : [];
  p.mapPieces = Math.min(4, count(r.mapPieces));
  p.chests = count(r.chests);
  p.serpent = count(r.serpent);
  p.trash = count(r.trash);
  p.shinies = count(r.shinies);
  p.rareLooks = count(r.rareLooks);
  p.mermaid = count(r.mermaid);
  p.legends = FISH_IDS.filter((id) => kindOf(id) === 'legend' && p.log[id] !== undefined).length;
  p.sets = Array.isArray(r.sets) ? (r.sets as unknown[]).filter((x): x is string => SETS.some((t) => t.id === x)) : [];
  p.pools = (['log', 'bottle', 'boots'] as const).find((k) => k === r.pools) ?? '';
  const tank = (r.tank && typeof r.tank === 'object' ? r.tank : {}) as Record<string, unknown>;
  p.tank = {
    fish: Array.isArray(tank.fish) ? (tank.fish as unknown[]).filter((x): x is FishId => FISH_IDS.includes(x as FishId) && p.log[x as FishId] !== undefined).slice(0, TANK_SIZE) : [],
    deco: Array.isArray(tank.deco) ? (tank.deco as unknown[]).filter((x): x is GearId => DECO_IDS.includes(x as GearId) && p.gear[x as GearId] > 0) : [],
  };
  p.look = LOOK_IDS.includes(r.look as GearId) && p.gear[r.look as GearId] > 0 ? (r.look as GearId) : '';
  const mo = r.moana as Record<string, unknown> | undefined;
  if (mo && typeof mo.day === 'string') p.moana = { day: mo.day, n: count(mo.n), done: mo.done === true };
  p.pot = typeof r.pot === 'string' ? r.pot : '';
  const ra = r.races as Record<string, unknown> | undefined;
  if (ra && typeof ra.day === 'string') p.races = { day: ra.day, n: count(ra.n), wins: count(ra.wins) };
  p.team = readTeam(r.team);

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

const goldsOf = (p: Progress): number => FISH_IDS.filter((id) => p.log[id]?.medal === 'gold' && (kindOf(id) === 'fish' || kindOf(id) === 'legend')).length;
/** Kinds of fish in the fish log. */
export const speciesCount = (p: Progress): number => FISH_IDS.filter((id) => p.log[id] !== undefined).length;

export function spotOpen(p: Progress, spot: SpotId): boolean {
  const s = spotById(spot);
  if (!s) return false;
  if (s.needs === null) return true;
  if (s.needs === 'firstTrip') return p.trips >= 1;
  if (s.needs === 'dinghy') return p.gear.boat >= 1;
  if (s.needs === 'pools') return poolsKey(p) !== '';
  return p.gear.boat >= 2;
}

/** How the Rock Pools are open for this pupil ('' not yet): whichever came first. */
export function poolsKey(p: Progress): PoolsKey {
  if (p.pools) return p.pools;
  if (p.notes.includes('tidemap')) return 'bottle';
  if (p.gear.boots > 0) return 'boots';
  if (speciesCount(p) >= POOLS_KINDS) return 'log';
  return '';
}

/** Today's request from Aunty Moana for this pupil. */
export function moanaToday(p: Progress, today: string): MoanaAsk {
  return moanaAsk(today, (need) => (need === 'night' ? p.gear.lantern > 0 : spotOpen(p, need)));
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
  v?: Variant;
}

/** Where and how the trip was (for notes, Aunty Moana, the crab pot and the sea serpent). */
export interface TripWhere {
  seed: string;
  spot: SpotId;
  serpent: boolean;
}

/** The surprises of a trip, for the results screen. */
export interface TripFound {
  /** Notes from bottles, in order (extras.ts NOTES ids). */
  notes: string[];
  /** Sets finished on this trip. */
  sets: string[];
  pearls: number;
  chest: boolean;
  /** Bits of trash recycled (also goes on the class's Clean Bay meter). */
  trash: number;
  recycleCoins: number;
  serpent: boolean;
  /** Aunty Moana's request was finished on this trip. */
  moana: boolean;
  /** The Rock Pools opened on this trip ('' no). */
  pools: PoolsKey;
  /** The crab pot went in the water. */
  potSet: boolean;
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
  found: TripFound;
}

/** Saves a finished trip: the caught fish go in the fish log, the bin is sold, the trip counts. */
export function addTrip(p: Progress, results: TripFish[], today: string, time: Time = 'day', where?: TripWhere): TripAdded {
  const log: Progress['log'] = { ...p.log };
  const newSpecies: FishId[] = [];
  const records: FishId[] = [];
  let coins = 0;
  let caught = 0;
  let gumboot = 0;
  let big = 0;
  let giant = 0;
  const found: TripFound = { notes: [], sets: [], pearls: 0, chest: false, trash: 0, recycleCoins: 0, serpent: where?.serpent === true, moana: false, pools: '', potSet: false };
  const notes = [...p.notes];
  let mapPieces = p.mapPieces;
  let { pearls, chests, shinies, rareLooks, mermaid } = p;
  const ask = moanaToday(p, today);
  const moana = p.moana.day === today ? { ...p.moana } : { day: today, n: 0, done: false };
  const poolsBefore = poolsKey(p);
  results.forEach((r, slot) => {
    if (r.outcome !== 'caught') return;
    const kind = kindOf(r.fish);
    if (kind !== 'special') caught++;
    coins += fishCoins(r.fish, r.grams);
    if (kind === 'trash') {
      found.trash++;
      found.recycleCoins += RECYCLE_COINS;
      coins += RECYCLE_COINS;
    }
    if (r.fish === 'bottle' && where) {
      const note = p.trips >= 4 && !notes.includes('tidemap') && poolsBefore === '' ? 'tidemap' : pickNote(where.seed, slot, notes, mapPieces);
      if (MAP_PIECES.includes(note)) mapPieces = Math.min(4, mapPieces + 1);
      if (!notes.includes(note)) notes.push(note);
      found.notes.push(note);
    }
    if (r.fish === 'chest' && mapPieces >= 4) {
      mapPieces = 0;
      chests++;
      coins += CHEST_REWARD.coins;
      pearls += CHEST_REWARD.pearls;
      found.pearls += CHEST_REWARD.pearls;
      found.chest = true;
    }
    if (r.fish === 'mermaid') {
      mermaid++;
      pearls++;
      found.pearls++;
    }
    if (r.v === 'shiny') shinies++;
    else if (r.v && VARIANTS[r.v].rare) rareLooks++;
    if (where && !moana.done && moanaMatches(ask, r.fish, where.spot, time, r.grams)) moana.n++;
    if (r.fish === 'gumboot') gumboot++;
    if (r.grams >= 10_000) big++;
    if (isGiant(r.fish, r.grams)) giant++;
    const had = log[r.fish];
    const medal = sizeMedal(r.fish, r.grams);
    const looks = r.v && !(had?.v ?? []).includes(r.v) ? [...(had?.v ?? []), r.v] : had?.v;
    if (!had) {
      newSpecies.push(r.fish);
      log[r.fish] = looks ? { n: 1, bestG: r.grams, medal, v: looks } : { n: 1, bestG: r.grams, medal };
    } else {
      const better = r.grams > had.bestG;
      if (better && !records.includes(r.fish) && !newSpecies.includes(r.fish)) records.push(r.fish);
      const entry: LogEntry = { n: had.n + 1, bestG: Math.max(had.bestG, r.grams), medal: MEDALS.indexOf(medal) > MEDALS.indexOf(had.medal) ? medal : had.medal };
      log[r.fish] = looks ? { ...entry, v: looks } : entry;
    }
  });
  if (!moana.done && moana.n >= ask.n) {
    moana.done = true;
    found.moana = true;
    coins += MOANA_REWARD.coins;
    pearls += MOANA_REWARD.pearls;
    found.pearls += MOANA_REWARD.pearls;
  }
  const sets = [...p.sets];
  for (const set of SETS) {
    if (sets.includes(set.id) || !setDone(set, log, shinies)) continue;
    sets.push(set.id);
    found.sets.push(set.id);
    coins += set.coins;
    pearls += SET_PEARLS;
    found.pearls += SET_PEARLS;
  }
  let pot = p.pot;
  if (where?.spot === 'pools' && p.gear.pot > 0 && pot === '') {
    pot = today;
    found.potSet = true;
  }
  const n = p.pointTrips.day === today ? p.pointTrips.n : 0;
  const pays = n < POINT_TRIPS_A_DAY;
  const progress: Progress = {
    ...p, coins: p.coins + coins, coinsTotal: p.coinsTotal + coins, fish: p.fish + caught, trips: p.trips + 1, log,
    night: p.night + (time === 'night' ? caught : 0), gumboot: p.gumboot + gumboot, big: p.big + big, giant: p.giant + giant,
    pointTrips: { day: today, n: n + 1 },
    pearls, notes, mapPieces, chests, shinies, rareLooks, mermaid, sets, moana, pot,
    serpent: p.serpent + (found.serpent ? 1 : 0), trash: p.trash + found.trash,
  };
  progress.golds = goldsOf(progress);
  progress.legends = FISH_IDS.filter((id) => kindOf(id) === 'legend' && log[id] !== undefined).length;
  const poolsNow = poolsKey(progress);
  if (poolsBefore === '' && poolsNow !== '') found.pools = poolsNow;
  progress.pools = poolsNow;
  return { progress, newSpecies, records, coins, points: pays ? POINTS.trip + newSpecies.length * POINTS.newSpecies : 0, found };
}

/** The crab pot pulled up: its crabs go in the catch book and are sold; the pot comes out of the water. */
export function addPot(p: Progress, catches: { fish: FishId; grams: number }[]): { progress: Progress; newSpecies: FishId[]; coins: number } {
  const log: Progress['log'] = { ...p.log };
  const newSpecies: FishId[] = [];
  let coins = 0;
  for (const c of catches) {
    coins += fishCoins(c.fish, c.grams);
    const had = log[c.fish];
    const medal = sizeMedal(c.fish, c.grams);
    if (!had) {
      newSpecies.push(c.fish);
      log[c.fish] = { n: 1, bestG: c.grams, medal };
    } else {
      log[c.fish] = { ...had, n: had.n + 1, bestG: Math.max(had.bestG, c.grams), medal: MEDALS.indexOf(medal) > MEDALS.indexOf(had.medal) ? medal : had.medal };
    }
  }
  const progress: Progress = { ...p, log, pot: '', coins: p.coins + coins, coinsTotal: p.coinsTotal + coins, fish: p.fish + catches.length };
  const sets = [...p.sets];
  for (const set of SETS) {
    if (sets.includes(set.id) || !setDone(set, log, p.shinies)) continue;
    sets.push(set.id);
    progress.coins += set.coins;
    progress.coinsTotal += set.coins;
    progress.pearls += SET_PEARLS;
  }
  progress.sets = sets;
  return { progress, newSpecies, coins };
}

/** Buys the next level of an item (the price is taken from the coins). */
export function buyItem(p: Progress, item: string): Progress | Refusal {
  const it = gearById(item);
  if (!it) return { refused: 'unknown' };
  const next = nextLevel(p.gear, it.id);
  if (!next) return { refused: 'maxed' };
  if (p.coins < next.cost) return { refused: 'coins' };
  if (p.pearls < (next.pearls ?? 0)) return { refused: 'pearls' };
  const bought: Progress = { ...p, coins: p.coins - next.cost, pearls: p.pearls - (next.pearls ?? 0), gear: { ...p.gear, [it.id]: next.index } };
  // A new boat look goes straight on; a new decoration goes straight in the tank; reef boots open the Rock Pools.
  if (LOOK_IDS.includes(it.id)) bought.look = it.id;
  if (DECO_IDS.includes(it.id)) bought.tank = { ...p.tank, deco: [...p.tank.deco, it.id] };
  if (bought.pools === '') bought.pools = poolsKey(bought);
  return bought;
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
  if (p.mapPieces >= 4) return 'You have all 4 map pieces! Go fishing to find the treasure chest';
  if (p.pot !== '') return 'Your crab pot is in the water. Pull it up at the Rock Pools';
  if (p.trips >= 4 && poolsKey(p) === '') return 'Keep fishing: something is floating in the bay…';
  if (poolsKey(p) !== '' && !FISH_IDS.some((id) => kindOf(id) === 'crab' && p.log[id])) return 'The Rock Pools are open! Go and scoop up a crab';
  if (boat) return `Catch fish to earn ${boat.cost - p.coins > 0 ? boat.cost - p.coins : boat.cost} more coins for the ${boat.label}`;
  if (p.gear.lantern === 0 && p.coins >= 150) return 'Buy the lantern for 150 coins to fish at night';
  const missing = FISH_IDS.filter((id) => p.log[id] === undefined && kindOf(id) === 'fish' && FISH[id].habitat && Object.keys(FISH[id].habitat).some((h) => SPOT_HABITAT_OPEN(p, h)));
  if (missing.length > 0) return `Find the ${FISH[missing[0]].name.toLowerCase()} to fill your catch book`;
  if (p.legends < 5) return 'Read the clue board on the wharf and go after a legend';
  return 'Fish the Deep for a giant hāpuku';
}

/** Some open spot has this water. */
function SPOT_HABITAT_OPEN(p: Progress, habitat: string): boolean {
  return SPOT_IDS.some((id) => spotOpen(p, id) && (spotById(id)?.habitat[habitat as keyof NonNullable<ReturnType<typeof spotById>>['habitat']] ?? 0) > 0);
}

export { SPOT_IDS };
