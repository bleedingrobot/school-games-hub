/** Potion Shop in the hub, on the school's `potion` server function (src/data/potion.ts). */
import { livePotion } from '../../data/potion';
import { PotionGame } from './PotionGame';

export function PotionPlay() {
  return <PotionGame backend={livePotion} />;
}
