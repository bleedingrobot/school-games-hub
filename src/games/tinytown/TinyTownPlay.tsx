/** Tiny Town in the hub, on the school's `tinytown` server function (./backend.ts). */
import { TinyTownGame } from './TinyTownGame';
import { liveTinyTown } from './backend';

export function TinyTownPlay() {
  return <TinyTownGame backend={liveTinyTown} onServer />;
}
