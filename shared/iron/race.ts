/**
 * A race: the grid, places and finishing (docs/IRON-PLAN.md, sections 2 and 6). Stage 2 has Quick Race on Test Yard;
 * Grand Prix, Time Trial and Eliminator come in Stage 4.
 */
import { seeded } from '../seededRandom';
import { makeBrain, type Brain } from './bot';
import { COUNTDOWN_STEPS, DEFAULT_LAPS, STEPS_PER_SECOND } from './config';
import { newCar, progressOf, type World } from './physics';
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
    return newCar(rc.carId, T, i, k % 2 === 0 ? -3 : 3);
  });
  return {
    setup,
    world: { track: T, step: 0, laps: setup.laps ?? DEFAULT_LAPS, cars, cans: T.cans.map(() => 0) },
    brains: setup.cars.map((rc) => (rc.bot === undefined ? null : makeBrain(rand, rc.bot))),
  };
}

/** Car numbers from first to last: finished cars by when they finished, then by how far round. */
export function placings(w: World): number[] {
  const order = w.cars.map((_, k) => k);
  const T = w.track;
  return order.sort((a, b) => {
    const A = w.cars[a];
    const B = w.cars[b];
    if (A.finished >= 0 || B.finished >= 0) {
      if (A.finished < 0) return 1;
      if (B.finished < 0) return -1;
      return A.finished - B.finished || a - b;
    }
    return progressOf(B, T) - progressOf(A, T) || a - b;
  });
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
