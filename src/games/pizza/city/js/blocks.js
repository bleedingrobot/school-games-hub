/**
 * The blocks a pupil builds in My City (Trevor Banks's builder.js: one-metre blocks in nine colours, stacked anywhere), with ramps
 * added so a kart can drive up and over them. Kept as one short text in the pupil's save: six letters a piece (x, z, height,
 * colour or ramp). No page here; stage.js draws them.
 */
import { DIRS, HALF, rng } from './world.js';

export const PALETTE = [
  ['Red', 0xff4d4d], ['Orange', 0xff9f1c], ['Yellow', 0xffe14d], ['Green', 0x4cd964], ['Blue', 0x3fa9f5], ['Purple', 0xa66cff], ['Pink', 0xff7eb9], ['White', 0xffffff], ['Brown', 0x8d6e63],
];
export const RAMP = 9; // pieces 9 to 12 are ramps going +z, +x, -z, -x
export const MAX_BLOCKS = 700;
const MAX_HEIGHT = 30, OFF = Math.floor(HALF);
const key = (x, y, z) => `${x},${y},${z}`;

export class Blocks {
  constructor(text = '') {
    /** "x,y,z" of every filled cell to its piece: { x, y, z, what } (a ramp fills three by three cells, one high). */
    this.cells = new Map();
    this.pieces = new Set();
    for (let i = 0; i + 6 <= text.length; i += 6) {
      const n = (a, b) => parseInt(text.slice(i + a, i + b), 36);
      const p = { x: n(0, 2) - OFF, z: n(2, 4) - OFF, y: n(4, 5), what: n(5, 6) };
      if (Object.values(p).every(Number.isInteger) && p.what <= RAMP + 3) this.add(p);
    }
  }

  text() {
    const c = (v, n) => v.toString(36).padStart(n, '0');
    return [...this.pieces].map((p) => c(p.x + OFF, 2) + c(p.z + OFF, 2) + c(p.y, 1) + c(p.what, 1)).join('');
  }

  cellsOf(p) {
    if (p.what < RAMP) return [[p.x, p.y, p.z]];
    const out = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) out.push([p.x + a, p.y, p.z + b]);
    return out;
  }

  add(p) {
    if (this.pieces.size >= MAX_BLOCKS || p.y < 0 || p.y >= MAX_HEIGHT) return false;
    const cells = this.cellsOf(p);
    if (cells.some(([x, y, z]) => this.cells.has(key(x, y, z)) || Math.abs(x + 0.5) > HALF - 1 || Math.abs(z + 0.5) > HALF - 1)) return false;
    this.pieces.add(p);
    for (const [x, y, z] of cells) this.cells.set(key(x, y, z), p);
    return true;
  }

  /** Can this piece go here: nothing of the city or the kart in the way? */
  fits(p, solids, kart) {
    if (this.pieces.size >= MAX_BLOCKS || p.y < 0 || p.y >= MAX_HEIGHT) return false;
    return this.cellsOf(p).every(([x, y, z]) => !this.cells.has(key(x, y, z)) && Math.abs(x + 0.5) <= HALF - 1 && Math.abs(z + 0.5) <= HALF - 1
      && !(y < kart.y + 2.6 && y + 1 > kart.y && Math.hypot(kart.x - Math.max(x, Math.min(kart.x, x + 1)), kart.z - Math.max(z, Math.min(kart.z, z + 1))) < 1.4)
      && !solids.some((o) => y < o.h && y + 1 > o.y0 && x + 1 > o.minX + 0.05 && x < o.maxX - 0.05 && z + 1 > o.minZ + 0.05 && z < o.maxZ - 0.05));
  }

  remove(p) {
    if (!this.pieces.delete(p)) return false;
    for (const [x, y, z] of this.cellsOf(p)) this.cells.delete(key(x, y, z));
    return true;
  }
  clear() { this.pieces.clear(); this.cells.clear(); }

  // ---- for the kart (dash.js)

  /** How high a ramp is at a spot, from its low edge up. */
  static rise(p, x, z) {
    const [dx, dz] = DIRS[p.what - RAMP];
    return Math.max(0, Math.min(1, ((x - p.x - 0.5) * dx + (z - p.z - 0.5) * dz) / 3 + 0.5));
  }

  under(x, z, y) {
    const cx = Math.floor(x), cz = Math.floor(z);
    for (let cy = Math.min(MAX_HEIGHT, Math.floor(y + 0.6)); cy >= 0; cy--) {
      const p = this.cells.get(key(cx, cy, cz));
      if (!p) continue;
      if (p.what < RAMP) { if (cy + 1 <= y + 0.45) return { h: cy + 1, slope: 0, dir: 0 }; continue; }
      const h = cy + Blocks.rise(p, x, z);
      if (h <= y + 0.6) return { h, slope: 1 / 3, dir: p.what - RAMP };
    }
    return null;
  }

  /** Cells round the kart as boxes; a ramp's cell is as high as the ramp is there. */
  near(x, z) {
    const out = [];
    for (let a = Math.floor(x - 1.2); a <= Math.floor(x + 1.2); a++) for (let b = Math.floor(z - 1.2); b <= Math.floor(z + 1.2); b++) for (let y = 0; y < MAX_HEIGHT; y++) {
      const p = this.cells.get(key(a, y, b));
      if (!p) continue;
      const h = y + (p.what < RAMP ? 1 : Math.max(0, Blocks.rise(p, Math.max(a, Math.min(x, a + 1)), Math.max(b, Math.min(z, b + 1))) - 0.15));
      out.push({ minX: a, maxX: a + 1, minZ: b, maxZ: b + 1, y0: y, h });
    }
    return out;
  }

  /** What a pointer ray meets first: { cell: where a new piece would go, piece: the one it hit (or null) }, or null. */
  aim(o, d, solids) {
    let last = null;
    for (let t = 0.5; t < 75; t += 0.06) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, cell = [Math.floor(x), Math.floor(y), Math.floor(z)];
      if (last && cell[0] === last[0] && cell[1] === last[1] && cell[2] === last[2] && y > 0) continue;
      const hit = this.cells.get(key(...cell));
      if (hit) return { cell: last, piece: hit };
      if (y <= 0) return { cell: [cell[0], 0, cell[2]], piece: null };
      if (y < 14 && solids.some((s) => x > s.minX && x < s.maxX && z > s.minZ && z < s.maxZ && y < s.h && y > s.y0)) return last && { cell: last, piece: null };
      last = cell;
    }
    return null;
  }
}

/** A little stunt ramp in the middle of the road, so a new city has something to try. */
export function starter() {
  const b = new Blocks(), r = rng(4);
  b.add({ x: -12, y: 0, z: -4, what: RAMP });
  for (let x = -13; x <= -11; x++) for (let z = -2; z <= 0; z++) b.add({ x, y: 0, z, what: Math.floor(r() * 7) });
  return b.text();
}
