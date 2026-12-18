/** Hearthlight solo in the hub, on the school's `hearthlight` server function (src/data/hearthlight.ts). */
import { liveHearthlight } from '../../data/hearthlight';
import { HearthlightGame } from './HearthlightGame';

export function HearthlightPlay() {
  return <HearthlightGame backend={liveHearthlight} />;
}
