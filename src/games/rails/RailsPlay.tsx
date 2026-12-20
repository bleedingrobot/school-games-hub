/** Rails in the hub, on the school's `rails` server function (src/data/rails.ts). */
import { liveRails } from '../../data/rails';
import { RailsGame } from './RailsGame';

export function RailsPlay() {
  return <RailsGame backend={liveRails} />;
}
