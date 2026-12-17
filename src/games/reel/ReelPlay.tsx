/**
 * Reel Bay in the hub, on the school's `reel` server function (./backend.ts). The preview plays the same screens on the
 * browser-only trial backend instead (./trial.ts).
 */
import { ReelGame } from './ReelGame';
import { liveReel } from './backend';

export function ReelPlay() {
  return <ReelGame backend={liveReel} onServer />;
}
