/** Wobble Rush in the hub, on the school's `wobble` server function (src/data/wobble.ts). */
import { liveWobble } from '../../data/wobble';
import { WobbleGame } from './WobbleGame';

export function WobblePlay() {
  return <WobbleGame backend={liveWobble} />;
}
