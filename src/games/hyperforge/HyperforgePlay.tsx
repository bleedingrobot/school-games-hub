/** Hyperforge in the hub, on the school's `hyperforge` server function (src/data/hyperforge.ts). */
import { liveHyperforge } from '../../data/hyperforge';
import { HyperforgeGame } from './HyperforgeGame';

export function HyperforgePlay() {
  return <HyperforgeGame backend={liveHyperforge} />;
}
