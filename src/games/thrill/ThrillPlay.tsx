/** Thrill Park in the hub, on the school's `thrill` server function (./backend.ts). */
import { ThrillGame } from './ThrillGame';
import { liveThrill } from './backend';

export function ThrillPlay() {
  return <ThrillGame backend={liveThrill} onServer />;
}
