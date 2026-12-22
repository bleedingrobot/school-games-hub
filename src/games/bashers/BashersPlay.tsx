/** Sky Bashers in the hub, on the school's `bashers` server function (src/data/bashers.ts). */
import { liveBashers } from '../../data/bashers';
import { BashersGame } from './BashersGame';

export function BashersPlay() {
  return <BashersGame backend={liveBashers} />;
}
