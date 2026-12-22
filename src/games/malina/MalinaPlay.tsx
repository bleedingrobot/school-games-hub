/** Malina in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { MalinaGame } from './MalinaGame';

const backend = liveDuo('malina');

export function MalinaPlay() {
  return <MalinaGame backend={backend} />;
}
