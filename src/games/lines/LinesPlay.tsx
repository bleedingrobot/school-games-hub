/** Lines in the hub, on the school's `lines` server function (src/data/lines.ts). */
import { liveLines } from '../../data/lines';
import { LinesGame } from './LinesGame';

export function LinesPlay() {
  return <LinesGame backend={liveLines} />;
}
