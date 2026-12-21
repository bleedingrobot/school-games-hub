/** Skateboard Halfpipe in the hub, on the school's `halfpipe` server function (src/data/halfpipe.ts). */
import { liveHalfpipe } from '../../data/halfpipe';
import { HalfpipeGame } from './HalfpipeGame';

export function HalfpipePlay() {
  return <HalfpipeGame backend={liveHalfpipe} />;
}
