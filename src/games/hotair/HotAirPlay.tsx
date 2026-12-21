/** Hot Air in the hub, on the school's `hotair` server function (src/data/hotair.ts). */
import { liveHotAir } from '../../data/hotair';
import { HotAirGame } from './HotAirGame';

export function HotAirPlay() {
  return <HotAirGame backend={liveHotAir} />;
}
