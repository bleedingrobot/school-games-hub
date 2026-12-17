/**
 * Bolt Brawlers in the hub, on the school's `brawl` server function (./backend.ts). The preview plays the same screens on the
 * browser-only trial backend instead (./trial.ts).
 */
import { BrawlGame } from './BrawlGame';
import { liveBrawl } from './backend';

export function BrawlPlay() {
  return <BrawlGame backend={liveBrawl} onServer />;
}
