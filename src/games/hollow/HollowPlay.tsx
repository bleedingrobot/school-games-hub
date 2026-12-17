/** Harvest Hollow in the hub, on the school's `hollow` server function (src/data/hollow.ts). */
import { liveHollow } from '../../data/hollow';
import { HollowGame } from './HollowGame';

export function HollowPlay() {
  return <HollowGame backend={liveHollow} />;
}
