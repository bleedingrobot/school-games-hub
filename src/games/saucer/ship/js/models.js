/** Every model by name: the ones kept from Hover to Abduct (models/, packed by scripts/saucer-models.mjs) and the ones made in code (js/toys.js). */
import * as THREE from 'three';
import packed from '../models/models.json' with { type: 'json' };
import { boxOf, join, shape } from './kit.js';
import { TOYS } from './toys.js';

const made = new Map();
let bin = null;
/** The packed file's bytes; the models kept from the original can't be drawn before this. */
export function setBin(buffer) { bin = buffer; for (const k of Object.keys(packed)) made.delete(k); }

const rgb = new THREE.Color();
const triangles = Object.values(packed).reduce((n, m) => Math.max(n, ...m.parts.map(([, at, count]) => at + count)), 0);
function unpack({ q, parts }) {
  const corners = new Int16Array(bin, 0, triangles * 9), colours = new Uint8Array(bin, triangles * 18);
  return parts.map(([mat, at, n]) => {
    const pos = new Float32Array(n * 9), col = new Float32Array(n * 9);
    for (let i = 0; i < n * 9; i++) pos[i] = corners[at * 9 + i] * q;
    for (let t = 0; t < n; t++) { rgb.setRGB(colours[(at + t) * 3] / 255, colours[(at + t) * 3 + 1] / 255, colours[(at + t) * 3 + 2] / 255, THREE.SRGBColorSpace); for (let k = 0; k < 3; k++) rgb.toArray(col, (t * 3 + k) * 3); }
    return { mat, geometry: shape(pos, col) };
  });
}
/** 'gold:cow' is a shiny golden cow. */
export function model(name) {
  if (made.has(name)) return made.get(name);
  let m;
  if (name.startsWith('gold:')) {
    const plain = model(name.slice(5));
    m = { box: plain.box, parts: plain.parts.map((p) => {
      const g = p.geometry.clone(), c = g.attributes.color;
      for (let i = 0; i < c.count; i++) { const light = 0.35 + 0.65 * Math.sqrt(0.3 * c.getX(i) + 0.6 * c.getY(i) + 0.1 * c.getZ(i)); c.setXYZ(i, 1.25 * light, 0.72 * light, 0.08 * light); }
      return { mat: 'Gold', geometry: g };
    }) };
  } else if (packed[name]) {
    const [a, b] = packed[name].box;
    m = { parts: bin ? unpack(packed[name]) : [], box: new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(...b)) };
  } else if (TOYS[name]) m = join(TOYS[name]);
  else throw new Error(`No model ${name}`);
  made.set(name, m);
  return m;
}
/** How wide (radius) and tall a model is. */
export function sizeOf(name) {
  const { box } = model(name);
  return { r: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2, h: box.max.y };
}
export { boxOf, join };
