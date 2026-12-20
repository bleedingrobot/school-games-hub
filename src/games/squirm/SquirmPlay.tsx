/** Squirm in the hub, on the school's `squirm` server function (src/data/squirm.ts). */
import { liveSquirm } from '../../data/squirm';
import { SquirmGame } from './SquirmGame';

export function SquirmPlay() {
  return <SquirmGame backend={liveSquirm} />;
}
