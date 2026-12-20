/** Spout Town in the hub, on the school's `spout` server function (src/data/spout.ts). */
import { liveSpout } from '../../data/spout';
import { SpoutGame } from './SpoutGame';

export function SpoutPlay() {
  return <SpoutGame backend={liveSpout} />;
}
