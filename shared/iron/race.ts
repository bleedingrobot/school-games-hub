/**
 * A race: the grid, places and finishing (docs/IRON-PLAN.md, sections 2 and 6). Stage 2 has Quick Race on Test Yard;
 * Grand Prix, Time Trial and Eliminator come in Stage 4.
 */
import { seeded } from '../seededRandom';
import { makeBrain, type Brain } from './bot';
import { CARS, COUNTDOWN_STEPS, DEFAULT_LAPS, STEPS_PER_SECOND } from './config';
import { freshItems, type Arm } from './items';
import { newCar, type World } from './physics';
import { placings } from './places';
import { buildTrack, type Track, type TrackDef } from './track';
import { TEST_YARD } from './tracks/testYard';

export const TRACKS: readonly TrackDef[] = [TEST_YARD];

const built = new Map<string, Track>();
/** A track's physics shape, built once. */
export function trackById(id: string): Track {
  let t = built.get(id);
  if (!t) {
    const def = TRACKS.find((d) => d.id === id) ?? TEST_YARD;
    t = buildTrack(def);
    built.set(def.id, t);
  }
  return t;
}

export interface RaceCar {
  carId: string;
  /** A computer car drives at this share of top speed (Stage 4's levels). Missing = a person drives it. */
  bot?: number;
}

export interface RaceSetup {
  track: string;
  laps?: number;
  seed: number;
  /** In grid order: the first starts on pole. */
  cars: readonly RaceCar[];
  /** Per car: when each crate's weapon lands and how its question went (people only; items.ts). */
  arms?: readonly (readonly Arm[])[];
}

export interface Race {
  setup: RaceSetup;
  world: World;
  /** A brain for each computer car (null for people). */
  brains: (Brain | null)[];
}

/** The grid: two columns, 7 m a row, behind the start line. */
export function newRace(setup: RaceSetup): Race {
  const T = trackById(setup.track);
  const rand = seeded(setup.seed);
  const cars = setup.cars.map((rc, k) => {
    const back = 9 + Math.floor(k / 2) * 7 + (k % 2) * 2.5;
    let i = T.n - 1;
    for (let m = T.len[i]; m < back; m += T.len[i]) i = (i - 1 + T.n) % T.n;
    const car = newCar(rc.carId, T, i, k % 2 === 0 ? -3 : 3);
    car.bot = rc.bot !== undefined;
    return car;
  });
  return {
    setup,
    world: { track: T, step: 0, laps: setup.laps ?? DEFAULT_LAPS, cars, cans: T.cans.map(() => 0),
      ...freshItems(T, setup.seed),
      arms: setup.cars.map((_, k) => (setup.arms?.[k] ?? []).map((a) => ({ ...a }))),
    },
    brains: setup.cars.map((rc) => (rc.bot === undefined ? null : makeBrain(rand, rc.bot))),
  };
}

export { placings };

/** The grid for a Quick Race: you in the middle of the pack (car 4), 7 computer cars round you. */
export function quickRace(carId: string, seed: number): RaceSetup {
  const others = CARS.filter((c) => c.id !== carId);
  // Seeded shuffle of the others; one of the 8 sits out.
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const picked = others.map((c) => ({ c, r: rand() })).sort((a, b) => a.r - b.r).slice(0, 7).map((x) => x.c);
  const cars: RaceCar[] = picked.map((c, i) => ({ carId: c.id, bot: 0.8 + ((i * 3) % 7) * 0.025 }));
  cars.splice(QUICK_YOU, 0, { carId });
  return { track: 'testyard', laps: 3, seed, cars };
}
/** Your car number in a Quick Race. */
export const QUICK_YOU = 4;

/** A race time in seconds from GO. */
export const raceSeconds = (step: number) => (step - COUNTDOWN_STEPS) / STEPS_PER_SECOND;

/** "1:23.4" */
export function clock(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest < 10 ? '0' : ''}${rest.toFixed(1)}`;
}
