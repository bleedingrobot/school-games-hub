/** Tied Together in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { TiedGame } from './TiedGame';

const backend = liveDuo('tied');

export function TiedPlay() {
  return <TiedGame backend={backend} />;
}
