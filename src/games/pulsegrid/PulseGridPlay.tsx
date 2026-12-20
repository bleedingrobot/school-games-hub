/** Pulse Grid in the hub, on the school's `pulsegrid` server function (src/data/pulsegrid.ts). */
import { livePulseGrid } from '../../data/pulsegrid';
import { PulseGridGame } from './PulseGridGame';

export function PulseGridPlay() {
  return <PulseGridGame backend={livePulseGrid} />;
}
