/** Mini Golf in the hub, on the school's `golf` server function (src/data/golf.ts). */
import { liveGolf } from '../../data/golf';
import { GolfGame } from './GolfGame';

export function GolfPlay() {
  return <GolfGame backend={liveGolf} />;
}
