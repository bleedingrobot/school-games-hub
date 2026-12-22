/** Overdrive Riot in the hub, on the school's `overdrive` server function (src/data/overdrive.ts). */
import { liveOverdrive } from '../../data/overdrive';
import { OverdriveGame } from './OverdriveGame';

export function OverdrivePlay() {
  return <OverdriveGame backend={liveOverdrive} />;
}
