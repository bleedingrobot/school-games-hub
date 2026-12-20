/** Blocky Survivors in the hub, on the school's `blocky` server function (src/data/blocky.ts). */
import { liveBlocky } from '../../data/blocky';
import { BlockyGame } from './BlockyGame';

export function BlockyPlay() {
  return <BlockyGame backend={liveBlocky} />;
}
