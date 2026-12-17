/**
 * Boost Ball in the hub, on the school's `boostball` server function (./backend.ts). The preview plays the same screens on the
 * browser-only trial backend instead (./trial.ts).
 */
import { BoostBall } from './BoostBall';
import { liveBackend } from './backend';

export function BoostBallPlay() {
  return <BoostBall backend={liveBackend} onServer />;
}
