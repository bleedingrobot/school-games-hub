/**
 * The shape of a race track, with no pictures: the centre line, bridges, lava jumps, the ground's height and the questions cars
 * ask of it. No page is needed, so scripts/overdrive-play.mjs can race on every track. From Overdrive Riot by 0xInsiderhq (MIT),
 * split from its track.js; mirrored tracks, night versions and more than one jump are the hub's.
 */
import * as THREE from 'three';

export const LAVA_SURF = -1.6;
export const PLANETS = [
  { name: 'DUSTVEIL', sub: 'Rust desert', song: 0, sky: [0x3b4f86, 0xffa56b, 0x8a4b2e], sunCol: 0xffc993, sunInt: 3.0, sunDir: [-0.55, 0.5, -0.65], hemi: [0xffd8b0, 0x6a3a22, 1.0],
    fog: [0xe39b70, 120, 360], expo: 1.0, bloom: 0.22, stars: 0, ground: [0x7a3a22, 0xb4673c, 0xe0a46a], shoulder: 0x8c5c40, groundRough: 0.95, amp: 7,
    road: { base: '#4d4844', line: '#f2c230', rough: 0.86, glow: 0 }, wall: 'stripe', wallA: '#ece6dc', wallB: '#c8281c', ambient: 'dust', grip: 1, env: 0.8 },
  { name: 'NEON SPRAWL', sub: 'Night city', song: 1, sky: [0x05040e, 0x3a1258, 0x0a0612], sunCol: 0x9ab0ff, sunInt: 1.1, sunDir: [0.4, 0.65, -0.5], hemi: [0x7a6cff, 0x1a0c2a, 0.8],
    fog: [0x1c0c30, 90, 300], expo: 1.15, bloom: 0.5, stars: 1, ground: [0x15131b, 0x201c28, 0x2a2634], shoulder: 0x1c1a24, groundRough: 0.85, amp: 1.2,
    road: { base: '#1e1d26', line: '#29e6ff', rough: 0.45, glow: 0.9 }, wall: 'neon', wallA: '#29e6ff', wallB: '#ff2bd6', ambient: 'rain', grip: 1, env: 0.55 },
  { name: 'CRYO-9', sub: 'Ice moon', song: 2, sky: [0x4a6fbe, 0xdcefff, 0xbcd4f0], sunCol: 0xf2f7ff, sunInt: 2.5, sunDir: [0.5, 0.55, -0.45], hemi: [0xdcecff, 0x7d93b8, 1.05],
    fog: [0xd2e5ff, 120, 360], expo: 0.92, bloom: 0.25, stars: 0, ground: [0x8fa8cc, 0xd0dff2, 0xffffff], shoulder: 0xb4c7e0, groundRough: 0.85, amp: 6,
    road: { base: '#5f6c80', line: '#ffffff', rough: 0.5, glow: 0 }, wall: 'ice', wallA: '#e6f3ff', wallB: '#3aa7ff', ambient: 'snow', grip: 0.62, env: 1.0 },
  { name: 'MAGMA CORE', sub: 'Lava world', song: 3, sky: [0x14060a, 0x7a200e, 0x2a0a06], sunCol: 0xff9a5a, sunInt: 1.8, sunDir: [-0.3, 0.55, 0.6], hemi: [0xff9a6a, 0x4a1004, 0.8],
    fog: [0x3e1408, 80, 280], expo: 1.1, bloom: 0.45, stars: 0, ground: [0x1a1210, 0x2e2420, 0x4c3c34], shoulder: 0x2a1e1a, groundRough: 0.9, amp: 5,
    road: { base: '#2b2523', line: '#ff7a1a', rough: 0.78, glow: 0.9 }, wall: 'hazard', wallA: '#1e1e22', wallB: '#ff8a1a', ambient: 'embers', grip: 1, lava: 1, env: 0.7 },
];

/** A planet's look after dark (tracks with `night`). */
const NIGHT = {
  0: { sky: [0x0a1030, 0x5a3a78, 0x2a1a30], sunCol: 0xa8b8ff, sunInt: 1.5, hemi: [0x8a90e0, 0x4a2a30, 0.8], fog: [0x3a2850, 110, 330], bloom: 0.4, stars: 1, expo: 1.1, env: 0.4 },
  2: { sky: [0x06122e, 0x1f8a7a, 0x16324e], sunCol: 0xa8e8ff, sunInt: 0.9, hemi: [0x7ac0e0, 0x2a4a78, 0.7], fog: [0x1e5668, 110, 330], bloom: 0.4, stars: 1, expo: 1.0, env: 0.4 },
};
export const planetOf = (def) => ({ ...PLANETS[def.planet], ...(def.night ? NIGHT[def.planet] : null) });

// ------------------------------------------------------------------ helpers
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function makeNoise(seed) {
  const r = rng(seed), p = new Uint8Array(512), v = new Float32Array(256);
  for (let i = 0; i < 256; i++) { p[i] = i; v[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
  for (let i = 0; i < 256; i++) p[256 + i] = p[i];
  const n2 = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), w = zf * zf * (3 - 2 * zf), X = xi & 255, Z = zi & 255;
    const a = v[p[p[X] + Z]], b = v[p[p[X + 1] + Z]], c = v[p[p[X] + Z + 1]], d = v[p[p[X + 1] + Z + 1]]; return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; };
  return (x, z, oct = 4) => { let s = 0, a = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { s += a * n2(x * f + o * 17.3, z * f); n += a; a *= 0.5; f *= 2.03; } return s / n; };
}
const smooth = (t) => t * t * (3 - 2 * t);

export function layoutTrack(def) {
  const pl = planetOf(def), R = rng(def.planet * 977 + 13 + (def.seed || 0)), noise = makeNoise(def.planet * 31 + 5 + (def.seed || 0));
  const s = def.scale, hw = def.hw;
  const ctrl = def.pts.map((p) => new THREE.Vector3(p[0] * s * (def.mirror ? -1 : 1), p[2], p[1] * s));
  const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal');
  const len = curve.getLength(), N = Math.round(len / 0.75), seg = len / N;
  const pts = curve.getSpacedPoints(N).slice(0, N);
  const T = { def, pl, N, hw, len, seg, gaps: [], pickupSpots: [] };
  const px = T.px = new Float32Array(N), py = T.py = new Float32Array(N), pz = T.pz = new Float32Array(N);
  const tx = T.tx = new Float32Array(N), tz = T.tz = new Float32Array(N), nx = T.nx = new Float32Array(N), nz = T.nz = new Float32Array(N);
  const gap = T.gap = new Uint8Array(N), bridge = T.bridge = new Uint8Array(N), gapAhead = T.gapAhead = new Uint8Array(N);
  for (let i = 0; i < N; i++) { px[i] = pts[i].x; py[i] = pts[i].y; pz[i] = pts[i].z; }
  const wrap = (i) => ((i % N) + N) % N;
  const nearestFull = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  T.nearestFull = nearestFull;

  // lava jumps: a straight kicker, a gap, a landing slope
  def.pts.forEach((p, k) => {
    if (p[3] !== 'g') return;
    const a = nearestFull(ctrl[k].x, ctrl[k].z), b = nearestFull(ctrl[(k + 1) % ctrl.length].x, ctrl[(k + 1) % ctrl.length].z);
    const L = 14, y0 = py[wrap(a - L)], top = y0 + 2.6;
    for (let j = 0; j <= L; j++) py[wrap(a - L + j)] = y0 + (top - y0) * Math.pow(j / L, 1.15);
    for (let i = wrap(a + 1); i !== b; i = wrap(i + 1)) gap[i] = 1;
    const L2 = 16, y1 = py[wrap(b + L2)], land = top - 1.4;
    for (let j = 0; j <= L2; j++) py[wrap(b + j)] = land + (y1 - land) * (j / L2);
    for (let j = 1; j < 90; j++) gapAhead[wrap(a - j)] = 1;
    T.gaps.push([a, b]);
  });
  for (let i = 0; i < N; i++) {
    const a = wrap(i - 1), b = wrap(i + 1); let dx = px[b] - px[a], dz = pz[b] - pz[a]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    tx[i] = dx; tz[i] = dz; nx[i] = dz; nz[i] = -dx; // n points to the car's left
  }
  // bridges: samples that pass above another part of the track
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 2) {
    const di = Math.min(Math.abs(i - j), N - Math.abs(i - j)); if (di < N / 5) continue;
    if (Math.hypot(px[i] - px[j], pz[i] - pz[j]) < hw * 2 + 3 && py[i] > py[j] + 3) { bridge[i] = 1; break; }
  }
  // curvature for the AI: heading change over the next ~15 m, and the worst of it over the next ~33 m
  const ang = new Float32Array(N); for (let i = 0; i < N; i++) ang[i] = Math.atan2(tx[i], tz[i]);
  const curv = new Float32Array(N); T.cAhead = new Float32Array(N); T.cSign = new Float32Array(N);
  for (let i = 0; i < N; i++) { let d = ang[wrap(i + 20)] - ang[i]; d = Math.atan2(Math.sin(d), Math.cos(d)); curv[i] = Math.abs(d); T.cSign[i] = Math.sign(d); }
  for (let i = 0; i < N; i++) { let m = 0; for (let k = 0; k <= 44; k += 4) m = Math.max(m, curv[wrap(i + k)]); T.cAhead[i] = m; }
  T.ang = ang;

  // spatial grids for nearest-track lookups
  const CELL = 8, grids = { all: new Map(), solid: new Map(), gap: new Map() };
  const key = (cx, cz) => cx * 4096 + cz;
  for (let i = 0; i < N; i++) {
    const k = key(Math.floor(px[i] / CELL), Math.floor(pz[i] / CELL));
    for (const [name, ok] of [['all', true], ['solid', !bridge[i] && !gap[i]], ['gap', gap[i]]]) { if (!ok) continue; const g = grids[name]; if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
  }
  const nearestIn = (name, x, z, r) => {
    const g = grids[name], c0 = Math.floor((x - r) / CELL), c1 = Math.floor((x + r) / CELL), d0 = Math.floor((z - r) / CELL), d1 = Math.floor((z + r) / CELL);
    let bd = r * r, bi = -1;
    for (let cx = c0; cx <= c1; cx++) for (let cz = d0; cz <= d1; cz++) { const arr = g.get(key(cx, cz)); if (!arr) continue; for (const i of arr) { const d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } } }
    return bi < 0 ? null : { i: bi, d: Math.sqrt(bd) };
  };
  T.distToTrack = (x, z, r = 40) => { const q = nearestIn('all', x, z, r); return q ? q.d : r; };

  // terrain height everywhere, flattened into embankments along the road
  const lava = !!pl.lava;
  const groundH = (x, z) => {
    let H = lava ? noise(x * 0.016, z * 0.016) * 9 - 4.4 : (noise(x * 0.011, z * 0.011) - 0.42) * pl.amp * 2 + noise(x * 0.05, z * 0.05, 2) * pl.amp * 0.25;
    const q = nearestIn('solid', x, z, hw + 20);
    if (q) { const inner = hw + 2.4, outer = hw + 19, ry = py[q.i] - 0.35; if (q.d < inner) H = ry; else { const k = smooth((q.d - inner) / (outer - inner)); H = ry + (H - ry) * k; } }
    if (lava && T.gaps.length) { const g = nearestIn('gap', x, z, 15); if (g) H = Math.min(H, LAVA_SURF - 3 + g.d * 0.05); }
    return H;
  };
  T.groundH = groundH;

  // query: nearest point on the centerline around a known sample index
  T.query = (x, z, hint, out) => {
    let best = hint, bd = 1e9;
    for (let k = -26; k <= 26; k++) { const i = wrap(hint + k), d = (x - px[i]) ** 2 + (z - pz[i]) ** 2; if (d < bd) { bd = d; best = i; } }
    let i = best, j = wrap(i + 1), ax = px[j] - px[i], az = pz[j] - pz[i];
    let t = ((x - px[i]) * ax + (z - pz[i]) * az) / (ax * ax + az * az);
    if (t < 0) { j = i; i = wrap(i - 1); ax = px[j] - px[i]; az = pz[j] - pz[i]; t = ((x - px[i]) * ax + (z - pz[i]) * az) / (ax * ax + az * az); }
    t = Math.max(0, Math.min(1, t));
    const cx = px[i] + ax * t, cz = pz[i] + az * t; let ux = nx[i] + (nx[j] - nx[i]) * t, uz = nz[i] + (nz[j] - nz[i]) * t; const ul = Math.hypot(ux, uz); ux /= ul; uz /= ul;
    out.i = t < 0.5 ? i : j; out.off = (x - cx) * ux + (z - cz) * uz; out.nx = ux; out.nz = uz; out.cx = cx; out.cz = cz;
    out.gap = gap[i] && gap[j]; out.y = out.gap ? LAVA_SURF - 0.6 : py[i] + (py[j] - py[i]) * t;
    out.slope = (py[j] - py[i]) / seg;
    return out;
  };

  // grid: four cars in two staggered rows behind the line
  T.gridSlot = (k) => { const i = wrap(-7 - k * 7); return { i, lat: (k % 2 ? -1 : 1) * 2.3 }; };
  for (let k = 0; k < 7; k++) T.pickupSpots.push({ i: wrap(Math.round(N * (k + 0.55) / 7)), lat: (R() - 0.5) * (hw - 1.8) * 2, type: k % 3 === 1 ? 'armor' : 'cash' });
  T.pickupSpots = T.pickupSpots.filter((p) => !gap[p.i] && !gapAhead[p.i]);
  return T;
}

export { makeNoise };
