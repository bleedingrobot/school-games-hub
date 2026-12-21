/** Paper Plane in the hub, on the school's `plane` server function (src/data/plane.ts). */
import { livePlane } from '../../data/plane';
import { PlaneGame } from './PlaneGame';

export function PlanePlay() {
  return <PlaneGame backend={livePlane} />;
}
