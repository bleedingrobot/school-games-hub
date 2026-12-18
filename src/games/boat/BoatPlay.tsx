/** Paper Boat in the hub, on the school's `boat` server function (src/data/boat.ts). */
import { liveBoat } from '../../data/boat';
import { BoatGame } from './BoatGame';

export function BoatPlay() {
  return <BoatGame backend={liveBoat} />;
}
