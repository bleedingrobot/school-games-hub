/** The hub's own models for the race, built from numbers: shells, boost bolts, barrels, dolphins, ramps and sparks. */
import * as THREE from 'three';

/** Triangles with flat colours, as one geometry. */
class Mesher {
  constructor() { this.pos = []; this.col = []; this.uv = []; }
  tri(a, b, c, color = null, uv = null) { this.pos.push(...a, ...b, ...c); if (color) for (let i = 0; i < 3; i++) this.col.push(...color); if (uv) this.uv.push(...uv.flat()); }
  quad(a, b, c, d, color, uv = null) { this.tri(a, b, c, color, uv && [uv[0], uv[1], uv[2]]); this.tri(a, c, d, color, uv && [uv[0], uv[2], uv[3]]); }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    if (this.col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv.length ? this.uv : new Array(this.pos.length / 3 * 2).fill(0), 2));
    g.computeVertexNormals();
    return g;
  }
}
const rgb = (hex) => new THREE.Color(hex).toArray();

/** A scallop shell, about 2 m wide, standing on its hinge. */
export function shellGeometry() {
  const m = new Mesher(), ribs = 9, n = ribs * 2, rows = 4;
  const at = (i, j, side) => {
    const a = (i / n - 0.5) * 2.5, r = j / rows, rib = i % 2 ? 1 : 0.9;
    return [Math.sin(a) * r * rib * 1.15, Math.cos(a) * r * rib * 1.35 - 0.6, side * (Math.sin(r * Math.PI * 0.85) * 0.34 + (i % 2 ? 0.07 : 0) * r)];
  };
  for (const side of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const q = [at(i, j, side), at(i + 1, j, side), at(i + 1, j + 1, side), at(i, j + 1, side)];
    m.quad(...(side > 0 ? q.reverse() : q));
  }
  const hinge = new THREE.BoxGeometry(0.8, 0.26, 0.24).translate(0, -0.6, 0).toNonIndexed().attributes.position.array;
  for (let i = 0; i < hinge.length; i += 9) m.tri([...hinge.slice(i, i + 3)], [...hinge.slice(i + 3, i + 6)], [...hinge.slice(i + 6, i + 9)]);
  return m.done();
}

export function boltGeometry() {
  const s = new THREE.Shape([[0.25, 1], [-0.55, -0.12], [-0.05, -0.12], [-0.25, -1], [0.55, 0.18], [0.05, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15);
}

/** Rings along Z, each { z, r, y, c }: a round body with a colour for each band. `under`: the colour below the middle. */
function body(m, rings, sides, under = null) {
  const p = (o, k) => { const a = k / sides * Math.PI * 2; return [Math.cos(a) * o.r * (o.w ?? 1), Math.sin(a) * o.r + (o.y ?? 0), o.z]; };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) m.quad(p(rings[i], k), p(rings[i], k + 1), p(rings[i + 1], k + 1), p(rings[i + 1], k), under && k >= sides / 2 ? under : rings[i].c);
}

export function barrelGeometry() {
  const m = new Mesher(), red = rgb(0xd8321e), band = rgb(0x3a3a44), end = rgb(0xffc236), L = 1.15;
  body(m, [{ z: -L, r: 0, c: end }, { z: -L, r: 0.78, c: red }, { z: -0.75, r: 0.93, c: band }, { z: -0.5, r: 0.97, c: red }, { z: 0.5, r: 0.97, c: band }, { z: 0.75, r: 0.93, c: red }, { z: L, r: 0.78, c: end }, { z: L, r: 0, c: end }], 14);
  return m.done();
}

export function dolphinGeometry() {
  const m = new Mesher(), back = rgb(0x4f8fc4), belly = rgb(0xeef6fc), fin = rgb(0x3a75a8);
  body(m, [[1.95, 0.03, -0.1], [1.6, 0.14, -0.08], [1.4, 0.3, 0], [0.9, 0.47, 0.06], [0.2, 0.52, 0.08], [-0.6, 0.4, 0.04], [-1.3, 0.2, -0.04], [-1.8, 0.08, -0.12]].map(([z, r, y]) => ({ z, r, y, c: back })).reverse(), 12, belly);
  const both = (a, b, c, d) => { m.quad(a, b, c, d, fin); m.quad(d, c, b, a, fin); };
  both([0, 0.5, 0.35], [0, 0.55, -0.3], [0, 1.12, -0.5], [0, 1.08, -0.4]);
  for (const s of [-1, 1]) { both([s * 0.4, -0.12, 0.7], [s * 0.42, -0.12, 0.3], [s * 1.1, -0.45, -0.05], [s * 1.08, -0.42, 0.1]); both([0, -0.1, -1.65], [0, -0.1, -1.9], [s * 0.75, -0.08, -2.25], [s * 0.72, -0.08, -2.1]); }
  return m.done();
}

/** The wedge a boat drives up: its striped top, or (`sides`) the rest of it. It starts at z = 0 and climbs towards +Z. */
export function rampGeometry({ length: L, width: W, height: H }, sides) {
  const m = new Mesher(), w = W / 2, low = -1.6;
  const a = [-w, 0, 0], b = [w, 0, 0], c = [w, H, L], d = [-w, H, L], A = [-w, low, 0], B = [w, low, 0], C = [w, low, L], D = [-w, low, L];
  if (!sides) m.quad(a, d, c, b, null, [[0, 0], [0, 1.3], [1, 1.3], [1, 0]]);
  else { m.quad(A, D, d, a); m.quad(B, b, c, C); m.quad(D, C, c, d); m.quad(A, a, b, B); }
  return m.done();
}

/** Little sparks on a ball, thrown outwards by making the whole mesh bigger. */
export function sparksGeometry() {
  const m = new Mesher(), n = 46, src = new THREE.OctahedronGeometry(0.035, 0).attributes.position.array;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, far = 0.75 + (i * 7 % 10) / 40, o = [Math.cos(a) * r * far, y * far, Math.sin(a) * r * far];
    for (let k = 0; k < src.length; k += 9) m.tri(...[0, 3, 6].map((j) => [src[k + j] + o[0], src[k + j + 1] + o[1], src[k + j + 2] + o[2]]));
  }
  return m.done();
}
