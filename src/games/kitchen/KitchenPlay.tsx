/** Kitchen Sync in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { KitchenGame } from './KitchenGame';

const backend = liveDuo('kitchen');

export function KitchenPlay() {
  return <KitchenGame backend={backend} />;
}
