/** Cozy Island in the hub, on the school's `cozy` server function (src/data/cozy.ts). */
import { liveCozy } from '../../data/cozy';
import { CozyGame } from './CozyGame';

export function CozyPlay() {
  return <CozyGame backend={liveCozy} />;
}
