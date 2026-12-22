/** Toot Together in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { TootGame } from './TootGame';

const backend = liveDuo('toot');

export function TootPlay() {
  return <TootGame backend={backend} />;
}
