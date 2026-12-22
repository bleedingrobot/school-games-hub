/** Snowball Siege in the hub, on the school's `siege` server function (src/data/siege.ts). */
import { liveSiege } from '../../data/siege';
import { SiegeGame } from './SiegeGame';

export function SiegePlay() {
  return <SiegeGame backend={liveSiege} />;
}
