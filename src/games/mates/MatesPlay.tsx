/** Magnet Mates in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { MatesGame } from './MatesGame';

const backend = liveDuo('mates');

export function MatesPlay() {
  return <MatesGame backend={backend} />;
}
