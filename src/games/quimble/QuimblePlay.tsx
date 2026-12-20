/** Quimbleshaw in the hub, on the school's `quimble` server function (src/data/quimble.ts). */
import { liveQuimble } from '../../data/quimble';
import { QuimbleGame } from './QuimbleGame';

export function QuimblePlay() {
  return <QuimbleGame backend={liveQuimble} />;
}
