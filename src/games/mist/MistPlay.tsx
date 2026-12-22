/** Marble Mist in the hub, on the school's `mist` server function (src/data/mist.ts). */
import { liveMist } from '../../data/mist';
import { MistGame } from './MistGame';

export function MistPlay() {
  return <MistGame backend={liveMist} />;
}
