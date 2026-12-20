/** Snowdrift Valley in the hub, on the school's `snowdrift` server function (src/data/snowdrift.ts). */
import { liveSnowdrift } from '../../data/snowdrift';
import { SnowdriftGame } from './SnowdriftGame';

export function SnowdriftPlay() {
  return <SnowdriftGame backend={liveSnowdrift} />;
}
