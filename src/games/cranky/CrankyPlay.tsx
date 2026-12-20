/** Cranky Coop in the hub, on the school's `cranky` server function (src/data/cranky.ts). */
import { liveCranky } from '../../data/cranky';
import { CrankyGame } from './CrankyGame';

export function CrankyPlay() {
  return <CrankyGame backend={liveCranky} />;
}
