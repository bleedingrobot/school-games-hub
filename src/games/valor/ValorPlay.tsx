/** Valor Party in the hub, on the school's `valor` server function (src/data/valor.ts). */
import { liveValor } from '../../data/valor';
import { ValorGame } from './ValorGame';

export function ValorPlay() {
  return <ValorGame backend={liveValor} />;
}
