/** Crayon Contraptions in the hub, on the school's `crayon` server function (src/data/crayon.ts). */
import { liveCrayon } from '../../data/crayon';
import { CrayonGame } from './CrayonGame';

export function CrayonPlay() {
  return <CrayonGame backend={liveCrayon} />;
}
