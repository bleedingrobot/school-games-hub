/**
 * Deepglow in the hub, on the school's `deepglow` server function (./backend.ts). The preview plays the same screens on the
 * browser-only trial backend instead (./trial.ts).
 */
import { DeepglowGame } from './DeepglowGame';
import { liveDeepglow } from './backend';

export function DeepglowPlay() {
  return <DeepglowGame backend={liveDeepglow} onServer />;
}
