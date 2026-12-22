/** Pelico Mania in the hub, on the school's `pelico` server function (src/data/pelico.ts). */
import { livePelico } from '../../data/pelico';
import { PelicoGame } from './PelicoGame';

export function PelicoPlay() {
  return <PelicoGame backend={livePelico} />;
}
