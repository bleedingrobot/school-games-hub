/** Deep Salvage in the hub, on the school's `salvage` server function (src/data/salvage.ts). */
import { liveSalvage } from '../../data/salvage';
import { SalvageGame } from './SalvageGame';

export function SalvagePlay() {
  return <SalvageGame backend={liveSalvage} />;
}
