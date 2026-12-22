/** Toybox Crew in the hub, on the school's `toybox` server function (src/data/toybox.ts). */
import { liveToybox } from '../../data/toybox';
import { ToyboxGame } from './ToyboxGame';

export function ToyboxPlay() {
  return <ToyboxGame backend={liveToybox} />;
}
