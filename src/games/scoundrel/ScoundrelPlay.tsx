/** Dungeon Scoundrel in the hub, on the school's `scoundrel` server function (src/data/scoundrel.ts). */
import { liveScoundrel } from '../../data/scoundrel';
import { ScoundrelGame } from './ScoundrelGame';

export function ScoundrelPlay() {
  return <ScoundrelGame backend={liveScoundrel} />;
}
