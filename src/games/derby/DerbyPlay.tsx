/** Demolition Derby in the hub, on the school's `derby` server function (src/data/derby.ts). */
import { liveDerby } from '../../data/derby';
import { DerbyGame } from './DerbyGame';

export function DerbyPlay() {
  return <DerbyGame backend={liveDerby} />;
}
