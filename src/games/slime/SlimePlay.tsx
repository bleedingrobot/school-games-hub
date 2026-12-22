/** Slime Tamer in the hub, on the school's `slime` server function (src/data/slime.ts). */
import { liveSlime } from '../../data/slime';
import { SlimeGame } from './SlimeGame';

export function SlimePlay() {
  return <SlimeGame backend={liveSlime} />;
}
