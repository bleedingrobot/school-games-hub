/** Rocket Cars in the hub, on the school's `rocketcars` server function (src/data/rocketcars.ts). */
import { liveRocketCars } from '../../data/rocketcars';
import { RocketCarsGame } from './RocketCarsGame';

export function RocketCarsPlay() {
  return <RocketCarsGame backend={liveRocketCars} />;
}
