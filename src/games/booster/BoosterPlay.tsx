/** Booster Draft in the hub, on the school's server (src/data/booster.ts). */
import { liveBooster } from '../../data/booster';
import { BoosterGame } from './BoosterGame';

export function BoosterPlay() {
  return <BoosterGame backend={liveBooster} />;
}
