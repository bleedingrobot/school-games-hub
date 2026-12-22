/** Carrot Heist in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { HeistGame } from './HeistGame';

const backend = liveDuo('heist');

export function HeistPlay() {
  return <HeistGame backend={backend} />;
}
