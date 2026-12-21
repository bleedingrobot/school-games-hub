/** Musical Match Saga in the hub, on the school's `match` server function (src/data/match.ts). */
import { liveMatch } from '../../data/match';
import { MatchGame } from './MatchGame';

export function MatchPlay() {
  return <MatchGame backend={liveMatch} />;
}
