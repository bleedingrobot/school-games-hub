/** Wave Riders in the hub, on the school's `waveriders` server function (src/data/waveriders.ts). */
import { liveWaveRiders } from '../../data/waveriders';
import { WaveRidersGame } from './WaveRidersGame';

export function WaveRidersPlay() {
  return <WaveRidersGame backend={liveWaveRiders} />;
}
