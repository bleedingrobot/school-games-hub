/** Atelier Air Hockey in the hub, on the school's `hockey` server function (src/data/hockey.ts). */
import { liveHockey } from '../../data/hockey';
import { HockeyGame } from './HockeyGame';

export function HockeyPlay() {
  return <HockeyGame backend={liveHockey} />;
}
