/** Capy Duel in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { CapyGame } from './CapyGame';

const backend = liveDuo('capy');

export function CapyPlay() {
  return <CapyGame backend={backend} />;
}
