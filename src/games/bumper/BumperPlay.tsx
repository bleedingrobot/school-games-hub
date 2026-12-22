/** Bumper Car Battle in the hub, on the school's `bumper` server function (src/data/bumper.ts). */
import { liveBumper } from '../../data/bumper';
import { BumperGame } from './BumperGame';

export function BumperPlay() {
  return <BumperGame backend={liveBumper} />;
}
