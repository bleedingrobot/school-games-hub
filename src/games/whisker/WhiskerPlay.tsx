/** Whisker Trap in the hub, on the school's `whisker` server function (src/data/whisker.ts). */
import { liveWhisker } from '../../data/whisker';
import { WhiskerGame } from './WhiskerGame';

export function WhiskerPlay() {
  return <WhiskerGame backend={liveWhisker} />;
}
