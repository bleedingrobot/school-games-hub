/** Fold in the hub, on the school's `fold` server function (src/data/fold.ts). */
import { liveFold } from '../../data/fold';
import { FoldGame } from './FoldGame';

export function FoldPlay() {
  return <FoldGame backend={liveFold} />;
}
