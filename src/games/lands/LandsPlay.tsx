/** Five Lands in the hub, on the school's shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { LandsGame } from './LandsGame';

const backend = liveDuo('lands');

export function LandsPlay() {
  return <LandsGame backend={backend} />;
}
