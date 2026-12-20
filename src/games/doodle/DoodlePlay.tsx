/** Doodle Drive in the hub, on the school's `doodle` server function (src/data/doodle.ts). */
import { liveDoodle } from '../../data/doodle';
import { DoodleGame } from './DoodleGame';

export function DoodlePlay() {
  return <DoodleGame backend={liveDoodle} />;
}
