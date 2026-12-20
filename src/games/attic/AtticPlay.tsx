/** Magic Attic in the hub, on the school's `attic` server function (src/data/attic.ts). */
import { liveAttic } from '../../data/attic';
import { AtticGame } from './AtticGame';

export function AtticPlay() {
  return <AtticGame backend={liveAttic} />;
}
