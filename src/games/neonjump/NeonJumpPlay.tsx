/**
 * Neon Jump in the hub, on the school's `neonjump` server function (src/data/neonjump.ts). The preview plays the same
 * screens on the browser-only trial backend instead (./trial.ts).
 */
import { liveNeonJump } from '../../data/neonjump';
import { NeonJumpGame } from './NeonJumpGame';

export function NeonJumpPlay() {
  return <NeonJumpGame backend={liveNeonJump} onServer />;
}
