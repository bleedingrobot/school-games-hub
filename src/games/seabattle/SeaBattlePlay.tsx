/** Sea Battle in the hub, on the school's shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { SeaBattleGame } from './SeaBattleGame';

const backend = liveDuo('seabattle');

export function SeaBattlePlay() {
  return <SeaBattleGame backend={backend} />;
}
