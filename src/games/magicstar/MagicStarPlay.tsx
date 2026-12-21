/** Magic Star Adventure in the hub, on the school's `magicstar` server function (src/data/magicstar.ts). */
import { liveMagicStar } from '../../data/magicstar';
import { MagicStarGame } from './MagicStarGame';

export function MagicStarPlay() {
  return <MagicStarGame backend={liveMagicStar} />;
}
