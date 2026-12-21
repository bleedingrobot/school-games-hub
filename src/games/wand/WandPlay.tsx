/** Wand Duel in the hub, on the school's `wand` server function (src/data/wand.ts). */
import { liveWand } from '../../data/wand';
import { WandGame } from './WandGame';

export function WandPlay() {
  return <WandGame backend={liveWand} />;
}
