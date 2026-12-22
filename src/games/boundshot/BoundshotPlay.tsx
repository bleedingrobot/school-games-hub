/** Boundshot in the hub, on the shared `duo` server function. */
import { liveDuo } from '../../data/duo';
import { BoundshotGame } from './BoundshotGame';

const backend = liveDuo('boundshot');

export function BoundshotPlay() {
  return <BoundshotGame backend={backend} />;
}
