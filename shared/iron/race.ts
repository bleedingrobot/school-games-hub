/**
 * A race: the grid, places and finishing (docs/IRON-PLAN.md, sections 2 and 6), and the setups for each mode: Quick Race
 * (Medium computer cars), a Grand Prix race (cups.ts), Time Trial (you alone, no crates), Eliminator (the last car out at
 * 30 s, then every 20 s, then every 10 s) and Chief's guided first go (3 Easy cars that wait for you). Every setup is made
 * by the server from its seed and kept, so the replay is the same race.
 */
import { newSalvage } from './salvage';
import { seeded } from '../seededRandom';
import { isArenaMode, newArena, type ArenaMode } from './arena';
import { makeBrain, type Brain } from './bot';
import { CARS, COUNTDOWN_STEPS, DEFAULT_LAPS, STEPS_PER_SECOND, type BotLevel } from './config';
import { CUP_YOU, cupTrack, levelShare, TIERS, type CupDef, type Twist } from './cups';
import { freshItems, type Arm } from './items';
import { newCar, type World } from './physics';
import { placings } from './places';
import { buildTrack, type Track, type TrackDef } from './track';
import { CANYON } from './tracks/canyon';
import { DOCKS } from './tracks/docks';
import { FOUNDRY } from './tracks/foundry';
import { SCRAPYARD } from './tracks/scrapyard';
import { TEST_YARD } from './tracks/testYard';

/** Every track (the Test Yard is kept for tests and old saves; pupils pick from RACE_TRACKS). */
export const TRACKS: readonly TrackDef[] = [SCRAPYARD, FOUNDRY, CANYON, DOCKS, TEST_YARD];
/** The four tracks a pupil can pick, in picker order. */
export const RACE_TRACKS = ['scrapyard', 'foundry', 'canyon', 'docks'] as const;
export type RaceTrackId = (typeof RACE_TRACKS)[number];
export const pickableTrack = (id: unknown): id is RaceTrackId => typeof id === 'string' && (RACE_TRACKS as readonly string[]).includes(id);

export const knownTrack = (id: string): boolean => TRACKS.some((d) => d.id === id);

const built = new Map<string, Track>();
/** A track's physics shape, built once (the Furnace Cup's twist adds a boost pad every few control points). */
export function trackById(id: string, twist?: Twist): Track {
  const def = TRACKS.find((d) => d.id === id) ?? TEST_YARD;
  const key = twist === 'pads' ? `${def.id}:pads` : def.id;
  let t = built.get(key);
  if (!t) {
    t = buildTrack(twist === 'pads' ? withExtraPads(def) : def);
    built.set(key, t);
  }
  return t;
}
function withExtraPads(def: TrackDef): TrackDef {
  const extra = def.points.map((_, cp) => cp).filter((cp) => cp % 3 === 2).map((cp) => ({ cp, at: 4, lat: 0, length: 8, half: 3 }));
  return { ...def, pads: [...(def.pads ?? []), ...extra] };
}

export type RaceMode = 'quick' | 'cup' | 'trial' | 'elim' | 'guide' | 'live' | 'salvage' | ArenaMode;

export interface RaceCar {
  carId: string;
  /** A computer car drives at this share of top speed. Missing = a person drives it. */
  bot?: number;
  /** A computer car's level (config.ts BOT_LEVELS; Medium if missing). */
  lvl?: BotLevel;
  /** A live race: which racer drives it (their join slot, 0 to 3; live.ts). */
  racer?: number;
}

export interface RaceSetup {
  track: string;
  laps?: number;
  seed: number;
  /** In grid order: the first starts on pole. */
  cars: readonly RaceCar[];
  /** Per car: when each crate's weapon lands and how its question went (people only; items.ts). */
  arms?: readonly (readonly Arm[])[];
  /** Missing = a Quick Race. */
  mode?: RaceMode;
  twist?: Twist;
  /** A Grand Prix race: which cup, tier (0 Bronze, 1 Silver, 2 Gold) and race (0 to 3). */
  cup?: { id: string; tier: number; race: number };
}

export interface Race {
  setup: RaceSetup;
  world: World;
  /** A brain for each computer car (null for people). */
  brains: (Brain | null)[];
}

/** The grid: two columns, 7 m a row, behind the start line. */
export function newRace(setup: RaceSetup): Race {
  const T = trackById(setup.track, setup.twist);
  const mode = setup.mode ?? 'quick';
  const rand = seeded(setup.seed);
  const cars = setup.cars.map((rc, k) => {
    const back = 9 + Math.floor(k / 2) * 7 + (k % 2) * 2.5;
    let i = T.n - 1;
    for (let m = T.len[i]; m < back; m += T.len[i]) i = (i - 1 + T.n) % T.n;
    const car = newCar(rc.carId, T, i, k % 2 === 0 ? -3 : 3);
    car.bot = rc.bot !== undefined;
    return car;
  });
  const world: World = {
    track: T, step: 0, laps: mode === 'elim' || mode === 'salvage' || isArenaMode(mode) ? 99 : setup.laps ?? DEFAULT_LAPS, cars, cans: T.cans.map(() => 0),
    ...freshItems(T, setup.seed),
    arms: setup.cars.map((_, k) => (setup.arms?.[k] ?? []).map((a) => ({ ...a }))),
  };
  // Time Trial: no crates (so no maths). Chief's go: a little nitro to try. Rain: less grip. Eliminator: knock-outs.
  if (mode === 'trial') world.crates = world.crates.map(() => Number.MAX_SAFE_INTEGER);
  if (mode === 'guide') {
    world.guide = true;
    for (const c of cars) if (!c.bot) c.nitro = 6;
  }
  if (setup.twist === 'rain') world.wet = true;
  if (mode === 'elim') world.elim = 0;
  // An arena game (arena.ts): 3 minutes, scores instead of laps, the arena weapon odds.
  if (isArenaMode(mode)) world.arena = newArena(mode, world);
  // Salvage Hunt (salvage.ts): 12 gold bolts and a clock.
  if (mode === 'salvage') world.salvage = newSalvage(world, setup.seed);
  return { setup, world, brains: setup.cars.map((rc) => (rc.bot === undefined ? null : makeBrain(rand, rc.bot, rc.lvl ?? 'medium'))) };
}

export { placings };

/** 7 computer cars at a level round you (in the middle of the pack, car 4), picked by the seed (one of the 8 sits out). */
function pack(carId: string, seed: number, level: BotLevel): RaceCar[] {
  const others = CARS.filter((c) => c.id !== carId);
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const picked = others.map((c) => ({ c, r: rand() })).sort((a, b) => a.r - b.r).slice(0, 7).map((x) => x.c);
  const cars: RaceCar[] = picked.map((c, i) => ({ carId: c.id, bot: levelShare(level, i), lvl: level }));
  cars.splice(QUICK_YOU, 0, { carId });
  return cars;
}

/** A Quick Race: 3 laps against 7 Medium computer cars. */
export function quickRace(carId: string, seed: number, track: string = 'scrapyard'): RaceSetup {
  return { track, laps: 3, seed, cars: pack(carId, seed, 'medium') };
}
/** Your car number in a Quick Race, an Eliminator and a cup race. */
export const QUICK_YOU = 4;

/** Race n of a cup on a tier, with the cup's grid (car ids, you at CUP_YOU). */
export function cupRace(cup: CupDef, tier: number, n: number, grid: readonly string[], seed: number): RaceSetup {
  const level = TIERS[tier].level;
  const cars: RaceCar[] = grid.map((carId, i) => (i === CUP_YOU ? { carId } : { carId, bot: levelShare(level, i), lvl: level }));
  return { track: cupTrack(cup, n, knownTrack), laps: 3, seed, cars, mode: 'cup', twist: cup.twist, cup: { id: cup.id, tier, race: n } };
}

/** Time Trial: you alone, 3 laps, no crates. */
export function trialRace(carId: string, seed: number, track: string = 'scrapyard'): RaceSetup {
  return { track, laps: 3, seed, cars: [{ carId }], mode: 'trial' };
}

/** Eliminator: you and 7 Medium computer cars; no laps, the last car is out at each knock-out. */
export function elimRace(carId: string, seed: number, track: string = 'scrapyard'): RaceSetup {
  return { track, seed, cars: pack(carId, seed, 'medium'), mode: 'elim' };
}

/** An arena game (Demolition Derby, Free-for-all, Flag Raid): you and 7 Medium computer cars on a track for 3 minutes. */
export function arenaGame(mode: ArenaMode, carId: string, seed: number, track: string = 'scrapyard'): RaceSetup {
  return { track, seed, cars: pack(carId, seed, 'medium'), mode };
}

/** Salvage Hunt: you alone, 12 gold bolts round the track, 90 s on the clock; crates add time. */
export function salvageHunt(carId: string, seed: number, track: string = 'scrapyard'): RaceSetup {
  return { track, seed, cars: [{ carId }], mode: 'salvage' };
}

/** Chief's guided first go: 2 laps, you at the back of 3 Easy computer cars that wait for you. */
export function guideRace(carId: string, seed: number): RaceSetup {
  const others = ['mudlark', 'inferno', 'bigstomp', 'chromedome'].filter((id) => id !== carId).slice(0, 3);
  return {
    track: 'scrapyard', laps: 2, seed, mode: 'guide',
    cars: [...others.map((id, i): RaceCar => ({ carId: id, bot: levelShare('easy', i), lvl: 'easy' })), { carId }],
  };
}

/** A race time in seconds from GO. */
export const raceSeconds = (step: number) => (step - COUNTDOWN_STEPS) / STEPS_PER_SECOND;

/** "1:23.4" */
export function clock(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest < 10 ? '0' : ''}${rest.toFixed(1)}`;
}
