/** Egg Attack in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { EggGame } from './EggGame';

const backend = liveDuo('egg');

export function EggPlay() {
  return <EggGame backend={backend} />;
}
