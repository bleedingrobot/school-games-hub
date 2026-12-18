/** KleptoKitty in the hub, on the school's `klepto` server function (src/data/klepto.ts). */
import { liveKlepto } from '../../data/klepto';
import { KleptoGame } from './KleptoGame';

export function KleptoPlay() {
  return <KleptoGame backend={liveKlepto} />;
}
