/** Tower Tussle in the hub, on the school's shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { TussleGame } from './TussleGame';

const backend = liveDuo('tussle');

export function TusslePlay() {
  return <TussleGame backend={backend} />;
}
