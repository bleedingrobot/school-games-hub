/** Little helpers to build cartoon models from plain shapes: every shape carries its own colour, and shapes that move
 *  together become one mesh, so eight heroes stay quick to draw on an iPad. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface Place { at?: [number, number, number]; turn?: [number, number, number]; size?: [number, number, number] | number }

/** One coloured shape, put in place. */
export function shape(geometry: THREE.BufferGeometry, colour: string, place: Place = {}): THREE.BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const s = place.size ?? 1;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(place.at ?? [0, 0, 0])),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...(place.turn ?? [0, 0, 0]))),
    typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
  );
  g.applyMatrix4(m);
  const c = new THREE.Color(colour);
  const n = g.attributes.position.count;
  const colours = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(colours, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  return g;
}
export const ball = (r: number, colour: string, place?: Place, detail = 18) => shape(new THREE.SphereGeometry(r, detail, Math.round(detail * 0.7)), colour, place);
export const cone = (r: number, h: number, colour: string, place?: Place, sides = 14) => shape(new THREE.ConeGeometry(r, h, sides), colour, place);
export const tube = (r1: number, r2: number, h: number, colour: string, place?: Place, sides = 14) => shape(new THREE.CylinderGeometry(r1, r2, h, sides), colour, place);
export const ring = (r: number, t: number, colour: string, place?: Place) => shape(new THREE.TorusGeometry(r, t, 8, 24), colour, place);
export const box = (w: number, h: number, d: number, colour: string, place?: Place) => shape(new THREE.BoxGeometry(w, h, d), colour, place);

export const join = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  return g;
};

let steps: THREE.DataTexture | null = null;
/** Cartoon shading in four soft steps. */
export function toon(options: THREE.MeshToonMaterialParameters = {}): THREE.MeshToonMaterial {
  if (!steps) {
    steps = new THREE.DataTexture(new Uint8Array([120, 170, 225, 255]), 4, 1, THREE.RedFormat);
    steps.minFilter = steps.magFilter = THREE.NearestFilter;
    steps.needsUpdate = true;
  }
  return new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps, ...options });
}

/** A dark line round a shape: its inside-out copy, a little fatter. */
export function outline(thick: number, colour = '#241a33'): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: colour, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${thick.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => `line${thick.toFixed(4)}`;
  return m;
}
