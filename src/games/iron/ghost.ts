/**
 * Time Trial's ghost (docs/IRON-PLAN.md, section 10): the server keeps the race your best lap came from (its setup and
 * your keys). Replaying it here gives the car's place on every step of that lap, drawn see-through beside you, each of
 * your laps starting it again from the line.
 */
import { MAX_RACE_STEPS } from '../../../shared/iron/config';
import { decodeLog, inputPlayer } from '../../../shared/iron/inputs';
import { step } from '../../../shared/iron/physics';
import { newRace } from '../../../shared/iron/race';
import { inputsFor } from '../../../shared/iron/replay';
import type { Ghost } from './backend';
import type { GhostAt } from './renderer';

export interface GhostLap {
  carId: string;
  /** The lap's length in steps, and where the car was on each step of it. */
  steps: number;
  at: GhostAt[];
}

/** The best lap out of a ghost's race, or null if it can't be found (an old or broken ghost: none is drawn). */
export function ghostLap(ghost: Ghost): GhostLap | null {
  const log = decodeLog(ghost.inputs);
  if (!log || !ghost.setup?.cars?.length) return null;
  const race = newRace(ghost.setup);
  const w = race.world;
  const you = race.brains.findIndex((b) => b === null);
  if (you < 0) return null;
  const players = race.setup.cars.map((_, k) => (k === you ? inputPlayer(log) : null));
  const path: GhostAt[] = [];
  const car = w.cars[you];
  let lapStart = car.lapStart;
  while (w.step < MAX_RACE_STEPS && car.finished < 0) {
    path[w.step] = { x: car.x, y: car.y, z: car.z, h: car.heading };
    step(w, inputsFor(race, players));
    const ended = car.lapStart !== lapStart ? car.lapStart : car.finished >= 0 ? car.finished : -1;
    if (ended >= 0) {
      if (ended - lapStart === ghost.lap) return { carId: car.carId, steps: ghost.lap, at: path.slice(lapStart, ended) };
      lapStart = car.lapStart;
    }
  }
  return null;
}
