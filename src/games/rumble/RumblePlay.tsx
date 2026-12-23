/** Rumblewild in the hub, on the school's shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { RumbleGame } from './RumbleGame';

const backend = liveDuo('rumble');

export function RumblePlay() {
  return <RumbleGame backend={backend} />;
}
