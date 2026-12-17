/**
 * Falcon Flight in the hub, on the school's `falcon` server function (./backend.ts). The preview plays the same screens on the
 * browser-only trial backend instead (./trial.ts).
 */
import { FalconGame } from './FalconGame';
import { liveFalcon } from './backend';

export function FalconPlay() {
  return <FalconGame backend={liveFalcon} onServer />;
}
