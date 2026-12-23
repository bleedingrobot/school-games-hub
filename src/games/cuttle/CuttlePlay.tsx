/** Cuttle Cove in the hub, on the school's shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { CuttleGame } from './CuttleGame';

const backend = liveDuo('cuttle');

export function CuttlePlay() {
  return <CuttleGame backend={backend} />;
}
