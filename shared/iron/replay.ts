/**
 * Replays a solo race for the server (docs/IRON-PLAN.md, section 6, "Solo saves"): the browser sends the seed and each
 * person's input log; the server runs the whole race again (every car, computer cars included) with the same rules and
 * reads off places and times. It never trusts a time the browser sends.
 */
import { botInput } from './bot';
import { MAX_RACE_STEPS } from './config';
import { NEUTRAL, decodeInput, inputPlayer, type Input, type InputLog } from './inputs';
import { step, type RaceEvent } from './physics';
import { placings } from './places';
import { newRace, type Race, type RaceSetup } from './race';

export interface CarResult {
  carId: string;
  /** 1 = first. */
  place: number;
  /** Steps from the start of the countdown to the finish, or −1 if it didn't finish. */
  finished: number;
  bestLap: number;
}

export interface ReplayResult {
  steps: number;
  cars: CarResult[];
}

/** One step's inputs for every car: people from their log players, computer cars from their brains. */
export function inputsFor(race: Race, players: (((step: number) => number) | null)[]): Input[] {
  const w = race.world;
  return w.cars.map((_, k) => {
    const brain = race.brains[k];
    if (brain) return botInput(w, k, brain);
    const play = players[k];
    return play ? decodeInput(play(w.step)) : decodeInput(NEUTRAL);
  });
}

/**
 * Runs a race from its setup and each person's log (by car number; computer cars need none) until every person has
 * finished (and `allCars`: every car), or the time limit. `onStep` sees every step's events (the tests use it).
 */
export function replayRace(
  setup: RaceSetup,
  logs: readonly (InputLog | null)[],
  opts: { allCars?: boolean; onStep?: (race: Race, events: RaceEvent[]) => void } = {},
): ReplayResult {
  const race = newRace(setup);
  const w = race.world;
  const players = setup.cars.map((_, k) => (logs[k] ? inputPlayer(logs[k] as InputLog) : null));
  const waitFor = w.cars.map((_, k) => opts.allCars || !race.brains[k]);
  while (w.step < MAX_RACE_STEPS && w.cars.some((c, k) => waitFor[k] && c.finished < 0)) {
    const events = step(w, inputsFor(race, players));
    opts.onStep?.(race, events);
  }
  const order = placings(w);
  return {
    steps: w.step,
    cars: w.cars.map((c, k) => ({ carId: c.carId, place: order.indexOf(k) + 1, finished: c.finished, bestLap: c.bestLap })),
  };
}
