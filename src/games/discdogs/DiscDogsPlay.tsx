/** Disc Dogs in the hub, on the school's `discdogs` server function (src/data/discdogs.ts). */
import { liveDiscDogs } from '../../data/discdogs';
import { DiscDogsGame } from './DiscDogsGame';

export function DiscDogsPlay() {
  return <DiscDogsGame backend={liveDiscDogs} />;
}
