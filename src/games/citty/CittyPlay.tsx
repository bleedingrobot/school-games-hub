/** Citty in the hub, on the school's `citty` server function (src/data/citty.ts). */
import { liveCitty } from '../../data/citty';
import { CittyGame } from './CittyGame';

export function CittyPlay() {
  return <CittyGame backend={liveCitty} />;
}
