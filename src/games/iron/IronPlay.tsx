/** Iron Thunder in the hub, on the school's `iron` server function. The preview plays the same screens on a pretend server. */
import { IronGame } from './IronGame';
import { liveIron } from './liveBackend';

export function IronPlay() {
  return <IronGame backend={liveIron} />;
}
