/**
 * Little toy models made in code: each is a short list of coloured boxes, balls, cylinders and rings, joined into one mesh. Saucer Snatch's town,
 * beach, snow and moon things and the saucers a pupil can win are all made here (js/toys.js). No page needed, so the bot can measure them.
 */
import * as THREE from 'three';

const rgb = new THREE.Color();
const turn = (g, r) => { if (r) g.rotateZ(r[2] ?? 0).rotateX(r[0] ?? 0).rotateY(r[1] ?? 0); return g; };

/** Box w × h × d, standing on y. */
export const box = (c, x, y, z, w, h, d, r) => ({ c, g: turn(new THREE.BoxGeometry(w, h, d), r).translate(x, y + h / 2, z) });
/** Ball round (x, y, z), stretched by `s`. */
export const ball = (c, x, y, z, r, s = [1, 1, 1], n = 1) => ({ c, g: new THREE.IcosahedronGeometry(r, n).scale(...s).translate(x, y, z) });
/** Cylinder or cone standing on y: bottom and top radius. */
export const cyl = (c, x, y, z, r1, r2, h, n = 8, r) => ({ c, g: turn(new THREE.CylinderGeometry(r2, r1, h, n), r).translate(x, y + h / 2, z) });
export const ring = (c, x, y, z, R, r, rot = [Math.PI / 2], n = 12) => ({ c, g: turn(new THREE.TorusGeometry(R, r, 6, n), rot).translate(x, y, z) });
/** Half a ball, flat side down. */
export const dome = (c, x, y, z, r, s = [1, 1, 1], n = 10) => ({ c, g: new THREE.SphereGeometry(r, n, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(...s).translate(x, y, z) });
/** A roof: a triangle w wide and h high, d deep (the ridge runs along z). */
export function roof(c, x, y, z, w, h, d) {
  const g = new THREE.CylinderGeometry(1, 1, d, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI); // a flat side down
  g.computeBoundingBox();
  const b = g.boundingBox, k = [w / (b.max.x - b.min.x), h / (b.max.y - b.min.y)];
  return { c, g: g.translate(0, -b.min.y, 0).scale(k[0], k[1], 1).translate(x, y, z) };
}
/** The same piece shining (lit windows, lamps). */
export const glow = (p) => ({ ...p, mat: 'Glow' });
/** Several pieces moved, turned about y and scaled together. */
export const put = (list, x, y, z, s = 1, ry = 0) => list.map((p) => ({ ...p, g: p.g.clone().scale(s, s, s).rotateY(ry).translate(x, y, z) }));

/** The pieces as one shape for each material: { parts: [{ mat, geometry }], box }. */
export function join(list) {
  const parts = [];
  for (const mat of ['Pal', 'Glow']) {
    const mine = list.filter((p) => (p.mat ?? 'Pal') === mat), pos = [], col = [];
    if (!mine.length) continue;
    for (const p of mine) {
      const g = p.g.index ? p.g.toNonIndexed() : p.g, a = g.attributes.position.array;
      rgb.set(p.c);
      for (let i = 0; i < a.length; i += 3) { pos.push(a[i], a[i + 1], a[i + 2]); col.push(rgb.r, rgb.g, rgb.b); }
    }
    parts.push({ mat, geometry: shape(new Float32Array(pos), new Float32Array(col)) });
  }
  return { parts, box: boxOf(parts) };
}
export function shape(pos, col) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals(); // Every corner has its own face, so this gives flat sides.
  return g;
}
export function boxOf(parts) {
  const b = new THREE.Box3();
  for (const p of parts) { p.geometry.computeBoundingBox(); b.union(p.geometry.boundingBox); }
  return b;
}
