/**
 * The five places a mech walks in: hills, water, roads, buildings, trees and rocks, all worked out from a seed so the pretend pupils
 * (scripts/stride-play.mjs) walk the very same land as a pupil. After Iron Stride's valley by Ron Sissons (MIT). No page needed.
 */
export const WORLD = 600, HALF = WORLD / 2, SEG = 150, CELL = WORLD / SEG, GN = SEG + 1, WATER_Y = 0;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
export const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const turnTo = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
export function dice(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const hash = (x, z) => { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n); };
export function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = smooth(x - xi), v = smooth(z - zi), a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, z) => { let s = 0, a = 1, f = 1, t = 0; for (let i = 0; i < 4; i++) { s += a * noise(x * f, z * f); t += a; a *= 0.5; f *= 2; } return s / t; };

/** Named spots: a pupil starts at `start`; `tower` has the radar mast, `base` the old base where the boss waits, `ruins` a ring of stones. */
export const PLACES = [
  { id: 'valley', name: 'Green Valley', emoji: '🌲', seed: 10, hills: 34, low: -8, ridge: 11, river: [40, 55, 90], trees: 'pine', treeN: 300,
    spots: { start: [-30, -215], tower: [150, -150], base: [-165, 140], ruins: [175, 105] }, road: [[-115, -60], [0, -110], [115, -40], [95, 60], [-20, 45]] },
  { id: 'canyon', name: 'Rusty Canyon', emoji: '🌵', seed: 33, hills: 26, low: -2, ridge: 34, steps: true, trees: 'cactus', treeN: 170, pillars: 16,
    spots: { start: [210, -200], tower: [-150, -160], base: [150, 165], ruins: [-180, 90] }, road: [[130, -110], [-20, -150], [-110, -20], [-40, 110], [110, 40]] },
  { id: 'snow', name: 'Frozen Pass', emoji: '❄️', seed: 57, hills: 40, low: -10, ridge: 15, lake: [20, 40, 62], ice: true, trees: 'snowpine', treeN: 280, crystals: 26,
    spots: { start: [-215, 200], tower: [180, 180], base: [165, -165], ruins: [-170, -120] }, road: [[-130, 90], [-110, -40], [20, -110], [140, -40], [120, 110], [-10, 165]] },
  { id: 'city', name: 'Lost City', emoji: '🏙️', seed: 81, hills: 18, low: 2, ridge: 6, trees: 'round', treeN: 210, city: true,
    spots: { start: [0, -235], tower: [-190, 10], base: [0, 190], ruins: [195, -20] }, road: [[-100, -100], [100, -100], [100, 100], [-100, 100]] },
  { id: 'ember', name: 'Ember Mountain', emoji: '🌋', seed: 104, hills: 36, low: -8, ridge: 22, river: [-30, 70, 80], hot: true, trees: 'spike', treeN: 170, crystals: 20,
    spots: { start: [215, 215], tower: [170, -170], base: [-170, -160], ruins: [-180, 130] }, road: [[110, 120], [130, -50], [40, -140], [-90, -70], [-110, 60], [0, 150]] },
];

const made = new Map();
/** The land of place n, made once. */
export const landOf = (n) => { if (!made.has(n)) made.set(n, new Land(n)); return made.get(n); };

export class Land {
  constructor(n) {
    const p = this.place = PLACES[n], r = dice(p.seed * 77);
    this.n = n;
    this.spots = Object.fromEntries(Object.entries(p.spots).map(([k, [x, z]]) => [k, { x, z }]));
    this.road = p.road.map(([x, z]) => ({ x, z }));
    this.pads = [[this.spots.start, 20], [this.spots.tower, 24], [this.spots.base, 64], [this.spots.ruins, 32]].map(([s, rad]) => ({ ...s, r: rad, h: clamp(this.raw(s.x, s.z), 4, 16) }));
    if (p.city) this.pads.push({ x: 0, z: 0, r: 165, h: 5 });
    this.grid = new Float32Array(GN * GN);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) this.grid[j * GN + i] = this.shape(-HALF + i * CELL, -HALF + j * CELL);
    /** Round things ({ x, z, r }) and boxes ({ x0, x1, z0, z1, top }) nothing walks through. Boxes stop shots too. */
    this.rounds = []; this.boxes = [];
    /** What the stage draws: { kind, x, y, z, s, turn, w, d, h, look }. */
    this.things = [];
    this.build(r); this.plant(r);
    this.pickups = this.scatter(r); this.cogs = this.hide(r);
  }
  raw(x, z) {
    const p = this.place, o = p.seed;
    let h = fbm(x / 95 + o, z / 95 + o) * p.hills + p.low;
    const e = Math.max(Math.abs(x), Math.abs(z)) / HALF, k = 1 - Math.abs(noise(x / 52 + o + 3, z / 52 + 7) * 2 - 1);
    h += k ** 3 * p.ridge;
    if (p.steps) { const s = 9, f = h / s, b = Math.floor(f); h = (b + smooth((f - b - 0.35) / 0.3)) * s; }
    return h + Math.max(0, (e - 0.76) / 0.24) ** 2 * 60; // Mountains all round.
  }
  shape(x, z) {
    const p = this.place;
    let h = this.raw(x, z);
    const road = this.toRoad(x, z);
    if (road < 26) h = lerp(clamp(h, 1.5, 12), h, smooth((road - 7) / 19));
    if (p.river) { const d = Math.abs(x - (p.river[0] + p.river[1] * Math.sin(z / p.river[2]))); if (d < 26) h = -2.6 + (h + 2.6) * smooth(d / 26); }
    if (p.lake) { const d = Math.hypot(x - p.lake[0], z - p.lake[1]); if (d < p.lake[2] + 28) h = -2.6 + (h + 2.6) * smooth((d - p.lake[2]) / 28); }
    for (const q of this.pads) { const d = Math.hypot(x - q.x, z - q.z); if (d < q.r + 26) h = q.h + (h - q.h) * smooth((d - q.r) / 26); }
    return h;
  }
  toRoad(x, z) {
    let best = 1e9;
    for (let i = 0; i < this.road.length; i++) {
      const a = this.road[i], b = this.road[(i + 1) % this.road.length], ex = b.x - a.x, ez = b.z - a.z, t = clamp(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez), 0, 1);
      best = Math.min(best, Math.hypot(x - a.x - ex * t, z - a.z - ez * t));
    }
    return best;
  }
  ground(x, z) {
    const fx = clamp((x + HALF) / CELL, 0, SEG - 0.001), fz = clamp((z + HALF) / CELL, 0, SEG - 0.001), i = Math.floor(fx), j = Math.floor(fz), g = this.grid, k = j * GN + i;
    return lerp(lerp(g[k], g[k + 1], fx - i), lerp(g[k + GN], g[k + GN + 1], fx - i), fz - j);
  }
  wet(x, z) { return this.ground(x, z) < WATER_Y - 0.6 && !this.place.ice; }
  clear(x, z, r) { return !this.pads.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r); }

  block(x, z, w, d, h, look = 0) {
    const y = this.ground(x, z);
    this.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, top: y + h });
    this.things.push({ kind: h < 7 ? 'wall' : 'house', x, y, z, w, d, h, look });
  }
  build(r) {
    const { base: B, ruins: R, tower: T } = this.spots;
    for (const [x, z, w, d, h] of [[-32, -24, 16, 12, 16], [32, -28, 14, 11, 12], [-38, 26, 20, 14, 11], [36, 26, 12, 11, 19], [0, 50, 26, 10, 9], [52, 0, 10, 12, 10], [-54, 0, 10, 16, 13]]) this.block(B.x + x, B.z + z, w, d, h, 1);
    for (const [x, z, w, d] of [[-34, -60, 26, 2.5], [34, -60, 24, 2.5], [-62, 34, 2.5, 30], [62, -32, 2.5, 28], [24, 63, 32, 2.5]]) this.block(B.x + x, B.z + z, w, d, 5, 1);
    for (let i = 0; i < 12; i++) {
      if (i === 2 || i === 5 || i === 8 || i === 11) continue;
      const a = (i / 12) * Math.PI * 2, x = R.x + Math.cos(a) * 24, z = R.z + Math.sin(a) * 24, h = i % 3 ? 15 : 7;
      this.things.push({ kind: 'column', x, y: this.ground(x, z), z, h }); this.rounds.push({ x, z, r: 2.2 });
    }
    this.things.push({ kind: 'radar', x: T.x, y: this.ground(T.x, T.z), z: T.z }); this.rounds.push({ x: T.x, z: T.z, r: 6 });
    if (this.place.city) for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) {
      if ((!gx && !gz) || r() < 0.12) continue;
      const w = 16 + r() * 12, d = 16 + r() * 12, x = gx * 58 + (r() - 0.5) * 8, z = gz * 58 + (r() - 0.5) * 8;
      if (this.toRoad(x, z) < 19) continue;
      this.block(x, z, w, d, 16 + r() * 34, 2);
      if (r() < 0.5) this.block(x + (w / 2 + 5) * (r() < 0.5 ? -1 : 1), z, 9, 10, 7 + r() * 6, 2);
    }
  }
  plant(r) {
    const p = this.place, spot = (gap, low = 1.8, high = 27) => { for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * (WORLD - 50), z = (r() - 0.5) * (WORLD - 50), h = this.ground(x, z); if (h > low && h < high && this.toRoad(x, z) > gap + 6 && this.clear(x, z, gap) && !this.near(x, z, gap)) return [x, h, z]; } return null; };
    for (let i = 0; i < p.treeN * 3 && this.things.filter((t) => t.kind === 'tree').length < p.treeN; i++) { const s = spot(3); if (s && noise(s[0] / 60 + p.seed, s[2] / 60) > 0.42) this.things.push({ kind: 'tree', x: s[0], y: s[1], z: s[2], s: 0.8 + r() * 0.7, turn: r() * 6 }); }
    for (let i = 0; i < 130; i++) { const s = spot(3, -5, 60), k = 1.1 + r() ** 2 * 5.5; if (!s) continue; this.things.push({ kind: 'rock', x: s[0], y: s[1], z: s[2], s: k, turn: r() * 6 }); if (k > 3) this.rounds.push({ x: s[0], z: s[2], r: k * 0.8 }); }
    for (let i = 0; i < (p.pillars ?? 0); i++) { const s = spot(12, 0, 40), k = 5 + r() * 5; if (!s) continue; this.things.push({ kind: 'pillar', x: s[0], y: s[1], z: s[2], s: k, h: 22 + r() * 26, turn: r() * 6 }); this.rounds.push({ x: s[0], z: s[2], r: k, tall: true }); }
    for (let i = 0; i < (p.crystals ?? 0); i++) { const s = spot(5, 0, 40), k = 1.6 + r() * 2.6; if (!s) continue; this.things.push({ kind: 'crystal', x: s[0], y: s[1], z: s[2], s: k, turn: r() * 6 }); this.rounds.push({ x: s[0], z: s[2], r: k }); }
  }
  near(x, z, gap) { return this.rounds.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + gap) || this.boxes.some((b) => x > b.x0 - gap && x < b.x1 + gap && z > b.z0 - gap && z < b.z1 + gap); }
  /** Somewhere a mech can stand, near (x, z). */
  stand(x, z, rad, r = Math.random, r0 = 0) {
    for (let i = 0; i < 80; i++) { const a = r() * 6.283, d = Math.min(rad, r0) + r() * Math.max(0, rad - r0), px = clamp(x + Math.cos(a) * d, -HALF + 34, HALF - 34), pz = clamp(z + Math.sin(a) * d, -HALF + 34, HALF - 34), h = this.ground(px, pz); if (h > 0 && h < 26 && !this.near(px, pz, 5)) return { x: px, z: pz }; }
    return { x, z };
  }
  scatter(r) {
    const { start: S, base: B, ruins: R, tower: T } = this.spots, out = [['armor', R.x, R.z + 8], ['ammo', R.x - 9, R.z - 7], ['armor', T.x + 14, T.z + 13], ['ammo', S.x + 18, S.z + 24], ['armor', B.x + 74, B.z + 8], ['ammo', B.x - 20, B.z - 74], ['cool', B.x, B.z - 14]];
    for (let i = 0; i < 14; i++) { const s = this.stand((((i % 4) + 0.5) / 4 - 0.5) * WORLD * 0.8, ((Math.floor(i / 4) + 0.5) / 4 - 0.5) * WORLD * 0.8, 50, r); out.push([['armor', 'ammo', 'cool', 'armor', 'ammo'][i % 5], s.x, s.z]); }
    return out.map(([kind, x, z]) => { const s = this.near(x, z, 3) ? this.stand(x, z, 14, r) : { x, z }; return { kind, ...s, y: this.ground(s.x, s.z) + 2.5 }; });
  }
  /** Five golden cogs in out of the way corners. */
  hide(r) { return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([a, b]) => { const s = this.stand(a * HALF * 0.66, b * HALF * 0.66, 70, r, 25); return { ...s, y: this.ground(s.x, s.z) + 3 }; }); }

  /** Pushes a mech of radius r out of walls, rocks and the edge. True if it touched something. */
  push(p, r) {
    let hit = false;
    const nx = clamp(p.x, -HALF + 26, HALF - 26), nz = clamp(p.z, -HALF + 26, HALF - 26);
    if (nx !== p.x || nz !== p.z) { p.x = nx; p.z = nz; hit = true; }
    for (const c of this.rounds) { const dx = p.x - c.x, dz = p.z - c.z, m = r + c.r; if (Math.abs(dx) > m || Math.abs(dz) > m) continue; const d = Math.hypot(dx, dz); if (d < m && d > 0.001) { p.x = c.x + (dx / d) * m; p.z = c.z + (dz / d) * m; hit = true; } }
    for (const b of this.boxes) {
      if (p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue;
      const qx = clamp(p.x, b.x0, b.x1), qz = clamp(p.z, b.z0, b.z1), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      hit = true;
      if (d > 0.001) { p.x = qx + (dx / d) * r; p.z = qz + (dz / d) * r; continue; }
      const o = [[p.x - b.x0, -1, 0], [b.x1 - p.x, 1, 0], [p.z - b.z0, 0, -1], [b.z1 - p.z, 0, 1]].sort((m, n) => m[0] - n[0])[0];
      p.x += o[1] * (o[0] + r); p.z += o[2] * (o[0] + r);
    }
    return hit;
  }
  /** How far a shot from o along d gets before land or a wall stops it, or `max`. */
  ray(o, d, max, from = 0) {
    let best = max;
    for (const b of this.boxes) {
      let t0 = from, t1 = best;
      for (const [p, v, a, c] of [[o.x, d.x, b.x0, b.x1], [o.z, d.z, b.z0, b.z1], [o.y, d.y, -50, b.top]]) {
        if (Math.abs(v) < 1e-6) { if (p < a || p > c) { t1 = -1; break; } continue; }
        const u = (a - p) / v, w = (c - p) / v;
        t0 = Math.max(t0, Math.min(u, w)); t1 = Math.min(t1, Math.max(u, w));
        if (t0 > t1) break;
      }
      if (t0 <= t1 && t0 < best) best = t0;
    }
    for (const c of this.rounds) { if (!c.tall) continue; const ox = o.x - c.x, oz = o.z - c.z, A = d.x * d.x + d.z * d.z, Bq = ox * d.x + oz * d.z, q = Bq * Bq - A * (ox * ox + oz * oz - c.r * c.r); if (q > 0 && A > 1e-6) { const t = (-Bq - Math.sqrt(q)) / A; if (t > from && t < best) best = t; } }
    for (let t = from + 3; t < best; t += 4) if (o.y + d.y * t < this.ground(o.x + d.x * t, o.z + d.z * t)) return t;
    return best;
  }
  /** Is this point inside the land or a wall? */
  solid(p) { return p.y < this.ground(p.x, p.z) || this.boxes.some((b) => p.y < b.top && p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) || this.rounds.some((c) => c.tall && Math.hypot(p.x - c.x, p.z - c.z) < c.r); }
  /** Can a see b? */
  sees(a, b) { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z) || 1; return this.ray(a, { x: x / l, y: y / l, z: z / l }, l - 3) >= l - 3; }
}
