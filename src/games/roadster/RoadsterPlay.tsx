/** Roadster Flip in the hub, on the school's `roadster` server function (src/data/roadster.ts). */
import { liveRoadster } from '../../data/roadster';
import { RoadsterGame } from './RoadsterGame';

export function RoadsterPlay() {
  return <RoadsterGame backend={liveRoadster} />;
}
