/** Bite in the hub, on the school's `bite` server function (src/data/bite.ts). */
import { liveBite } from '../../data/bite';
import { BiteGame } from './BiteGame';

export function BitePlay() {
  return <BiteGame backend={liveBite} />;
}
