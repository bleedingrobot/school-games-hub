/** Fists of Fluff in the hub, on the school's `fluff` server function (src/data/fluff.ts). */
import { liveFluff } from '../../data/fluff';
import { FluffGame } from './FluffGame';

export function FluffPlay() {
  return <FluffGame backend={liveFluff} />;
}
