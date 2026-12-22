/** Extreme Ski Jumping in the hub, on the school's `skijump` server function (src/data/skijump.ts). */
import { liveSkiJump } from '../../data/skijump';
import { SkiJumpGame } from './SkiJumpGame';

export function SkiJumpPlay() {
  return <SkiJumpGame backend={liveSkiJump} />;
}
