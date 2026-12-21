/** The Claw Machine in the hub, on the school's `claw` server function (src/data/claw.ts). */
import { liveClaw } from '../../data/claw';
import { ClawGame } from './ClawGame';

export function ClawPlay() {
  return <ClawGame backend={liveClaw} />;
}
