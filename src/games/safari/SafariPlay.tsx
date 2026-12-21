/** Snap Safari in the hub, on the school's `safari` server function (src/data/safari.ts). */
import { liveSafari } from '../../data/safari';
import { SafariGame } from './SafariGame';

export function SafariPlay() {
  return <SafariGame backend={liveSafari} />;
}
