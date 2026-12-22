/** Dodgeball Duel in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { DodgeGame } from './DodgeGame';

const backend = liveDuo('dodge');

export function DodgePlay() {
  return <DodgeGame backend={backend} />;
}
