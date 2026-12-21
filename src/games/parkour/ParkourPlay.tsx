/** Parkour Universe in the hub, on the school's `parkour` server function (src/data/parkour.ts). */
import { liveParkour } from '../../data/parkour';
import { ParkourGame } from './ParkourGame';

export function ParkourPlay() {
  return <ParkourGame backend={liveParkour} />;
}
