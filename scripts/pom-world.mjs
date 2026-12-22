/** A Pom Patrol road with nothing drawn, for scripts/pom-play.mjs and the tests: js/world.js built with a pretend canvas. */
import * as THREE from 'three';
import { buildWorld } from '../src/games/pom/field/js/world.js';
import { roadOf } from '../src/games/pom/field/js/road.js';

const blank = { addColorStop() {}, data: new Uint8ClampedArray(4) };
const pen = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => blank), set: (t, k, v) => { t[k] = v; return true; } });
const made = new Map();
export function roadFor(seed) {
  if (!made.has(seed)) {
    const had = globalThis.document;
    globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => pen }) };
    try { made.set(seed, roadOf(buildWorld(THREE, new THREE.Scene(), { seed, shadow: 0 }))); } finally { globalThis.document = had; }
  }
  return made.get(seed);
}
