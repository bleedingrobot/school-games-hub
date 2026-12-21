/** Battle Tank Arena in the hub, on the school's `tanks` server function (src/data/tanks.ts). */
import { liveTanks } from '../../data/tanks';
import { TanksGame } from './TanksGame';

export function TanksPlay() {
  return <TanksGame backend={liveTanks} />;
}
