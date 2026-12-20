/** Merry’s Big Escape in the hub, on the school's `merry` server function (src/data/merry.ts). */
import { liveMerry } from '../../data/merry';
import { MerryGame } from './MerryGame';

export function MerryPlay() {
  return <MerryGame backend={liveMerry} />;
}
