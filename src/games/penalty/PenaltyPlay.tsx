/** Penalty Shootout in the hub, on the school's shared `duo` server function (docs/game-guide/12-two-player-live.md). */
import { liveDuo } from '../../data/duo';
import { DuoFriends } from '../../duo/DuoFriends';
import { PenaltyGame } from './PenaltyGame';

const backend = liveDuo('penalty');

export function PenaltyPlay() {
  return <PenaltyGame backend={backend} friends={(setup, close) => <DuoFriends game="penalty" setup={setup} onClose={close} />} />;
}
