/** Tandem Drift in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { TandemGame } from './TandemGame';

const backend = liveDuo('tandem');

export function TandemPlay() {
  return <TandemGame backend={backend} />;
}
