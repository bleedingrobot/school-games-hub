/** Rugby Goal Kick in the hub, on the school's `rugby` server function (src/data/rugby.ts). */
import { liveRugby } from '../../data/rugby';
import { RugbyGame } from './RugbyGame';

export function RugbyPlay() {
  return <RugbyGame backend={liveRugby} />;
}
