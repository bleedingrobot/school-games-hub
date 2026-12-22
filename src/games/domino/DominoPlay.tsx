/** Domino Topple in the hub, on the school's `domino` server function (src/data/domino.ts). */
import { liveDomino } from '../../data/domino';
import { DominoGame } from './DominoGame';

export function DominoPlay() {
  return <DominoGame backend={liveDomino} />;
}
