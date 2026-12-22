/** Barrelwing in the hub, on the school's `barrelwing` server function (src/data/barrelwing.ts). */
import { liveBarrelwing } from '../../data/barrelwing';
import { BarrelwingGame } from './BarrelwingGame';

export function BarrelwingPlay() {
  return <BarrelwingGame backend={liveBarrelwing} />;
}
