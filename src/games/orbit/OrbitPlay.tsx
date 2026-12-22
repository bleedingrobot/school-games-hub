/** Spellbound Orbit in the hub, on the school's `orbit` server function (src/data/orbit.ts). */
import { liveOrbit } from '../../data/orbit';
import { OrbitGame } from './OrbitGame';

export function OrbitPlay() {
  return <OrbitGame backend={liveOrbit} />;
}
