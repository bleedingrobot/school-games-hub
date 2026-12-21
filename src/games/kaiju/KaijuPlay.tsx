/** Kaiju Dokan in the hub, on the school's `kaiju` server function (src/data/kaiju.ts). */
import { liveKaiju } from '../../data/kaiju';
import { KaijuGame } from './KaijuGame';

export function KaijuPlay() {
  return <KaijuGame backend={liveKaiju} />;
}
