/** Doodle Dash in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { DashGame } from './DashGame';

const backend = liveDuo('doodledash');

export function DashPlay() {
  return <DashGame backend={backend} />;
}
