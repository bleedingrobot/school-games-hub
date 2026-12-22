/** Hivebound in the hub, on the school's `hivebound` server function (src/data/hivebound.ts). */
import { liveHivebound } from '../../data/hivebound';
import { HiveboundGame } from './HiveboundGame';

export function HiveboundPlay() {
  return <HiveboundGame backend={liveHivebound} />;
}
