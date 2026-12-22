/**
 * The courses: weather, water, islands, gates, ramps, shells and boost bubbles. Sunny Lagoon, Rolling Swell, Storm Run, Titan Swell, the
 * Perfect Storm and the Deep Run are Wave Riders' own (its Worlds.js and SubmarineWorld.js); Ramp Rally, Sunset Reef, Lighthouse Point,
 * Iceberg Alley and Volcano Bay are the hub's. No page needed, so scripts/waveriders-play.mjs can race them all.
 *
 * Metres; heading 0 points down +Z and heading +90 degrees down +X (heading = atan2(dx, dz)).
 */
import * as THREE from 'three';
import { CONDITIONS } from './conditions.js';
import { mulberry32 } from './game/Islands.js';
import { DEEP_GATES, DEEP_LOOK, pathPoint } from './game/SubmarineWorld.js';

const DEG = Math.PI / 180;

/** A closed line fn(t) -> [x, z], t from 0 to 1, measured so `at(s)` gives the place and heading s metres along it. */
function measure(fn) {
  const M = 3000, pts = [], cum = [0];
  for (let i = 0; i <= M; i++) pts.push(fn(i / M));
  for (let i = 1; i <= M; i++) cum.push(cum[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k])));
  const length = cum[M];
  const raw = (s) => {
    s = ((s % length) + length) % length;
    let lo = 0, hi = M;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    const f = (s - cum[lo]) / Math.max(cum[hi] - cum[lo], 1e-9);
    return pts[lo].map((v, k) => v + (pts[hi][k] - v) * f);
  };
  return {
    length,
    at(s) {
      const p = raw(s), a = raw(s - 2), b = raw(s + 2);
      return { x: p[0], z: p[1], y: p[2] ?? 0, heading: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    },
  };
}
/** n gates the same distance apart along the line, the first half a gap past its start. `avoid`: where no gate may stand (a crossing). */
function gatesOn(line, n, width, avoid = []) {
  return Array.from({ length: n }, (_, k) => {
    let s = (k + 0.5) * line.length / n, g = line.at(s);
    for (let guard = 0; guard < 40 && avoid.some((a) => Math.hypot(g.x - a.x, g.z - a.z) < a.r); guard++) g = line.at(s += 6);
    return { ...g, s, width };
  });
}

/** How far along the line comes closest to a place. */
function nearest(line, g) {
  let best = 0, d = 1e9;
  for (let s = 0; s < line.length; s += 2) { const p = line.at(s), e = Math.hypot(p.x - g.x, p.y - g.y, p.z - g.z); if (e < d) { d = e; best = s; } }
  return best;
}

const ellipse = (cx, cz, a, b) => (t) => { const th = -Math.PI / 2 + t * Math.PI * 2; return [cx + a * Math.cos(th), cz + b * Math.sin(th)]; };
/** A figure of eight, lobes left and right of (cx, cz), crossing at the centre. */
const figure8 = (cx, cz, a, b) => (t) => { const th = t * Math.PI * 2; return [cx + a * Math.cos(th), cz + b * Math.sin(th) * Math.cos(th)]; };
/** A round course with k bays in it. */
const clover = (r, deep, k, turn = 0, squash = 1) => (t) => { const th = -Math.PI / 2 + t * Math.PI * 2, rr = r * (1 + deep * Math.cos(k * th + turn)); return [rr * Math.cos(th), rr * Math.sin(th) * squash]; };
const shift = (fn, t0) => (t) => fn((t + t0) % 1);

const isle = (x, z, radius, height, seed, more = {}) => ({ x, z, radius, height, seed, ...more });

/** loop, n gates of `width`, laps, `ramps` (how far round the course, 0 to 1), sky and sea, islands. */
const DEFS = [
  {
    id: 'lagoon', name: 'Sunny Lagoon', loop: ellipse(0, 0, 270, 175), n: 8, width: 52, laps: 2, ramps: [0.31, 0.81],
    weather: { key: 'clear', windSpeed: 3.6, gustiness: 0.1, swellHs: 0.45, swellPeriod: 8.5, choppiness: 1.0, spread: 0.6, sunElevation: 1.0, sunAzimuth: 3.7, sunIntensity: 26, turbidity: 1.8, cloudCoverage: 0.06, cloudDensity: 0.25, cloudBottom: 1600, cloudTop: 2700, foamStrength: 0.35 },
    water: { scatter: [0.050, 0.300, 0.310], absorb: [0.010, 0.042, 0.050] },
    islands: [
      isle(-112, 4, 60, 26, 21, { palms: 26 }), isle(112, -18, 56, 22, 22, { shape: 'plateau', palms: 34, hut: true }), isle(-5, 82, 34, 13, 23, { palms: 12 }),
      isle(390, -310, 48, 17, 24, { palms: 14 }), isle(-470, 330, 60, 21, 25, { palms: 16 }), isle(620, -110, 72, 26, 26, { palms: 20 }),
    ],
  },
  {
    id: 'ramps', name: 'Ramp Rally', loop: clover(215, 0.13, 2, 0.4), n: 8, width: 46, laps: 2, ramps: [0.09, 0.22, 0.34, 0.47, 0.6, 0.72, 0.85, 0.97],
    weather: { key: 'clear', windSpeed: 3.2, gustiness: 0.1, swellHs: 0.4, swellPeriod: 8, choppiness: 1.0, spread: 0.6, sunElevation: 0.75, sunAzimuth: 2.4, sunIntensity: 25, turbidity: 2, cloudCoverage: 0.1, cloudDensity: 0.3, cloudBottom: 1400, cloudTop: 3000, foamStrength: 0.4 },
    water: { scatter: [0.024, 0.170, 0.280], absorb: [0.006, 0.026, 0.040] },
    islands: [isle(0, 0, 92, 30, 71, { shape: 'plateau', palms: 40, hut: true }), isle(-420, -160, 55, 20, 72, { palms: 16 }), isle(400, 260, 70, 30, 73, { palms: 20, lighthouse: true })],
    piers: [{ x: 20, z: -80, heading: Math.PI, length: 46, width: 4.5 }],
  },
  {
    id: 'sunset', name: 'Sunset Reef', loop: clover(235, 0.2, 3, 0.6), n: 9, width: 44, laps: 2, ramps: [0.2, 0.7],
    weather: { key: 'golden', windSpeed: 4.4, gustiness: 0.12, swellHs: 0.7, swellPeriod: 9.5, choppiness: 1.0, spread: 0.5, spray: 0, fog: 0.03, sunElevation: 0.2, sunAzimuth: 0.8, sunIntensity: 22, turbidity: 4.5, cloudCoverage: 0.32, cloudDensity: 0.55, cloudBottom: 1300, cloudTop: 4200, cloudAnvil: 0.1, foamStrength: 0.45, starIntensity: 0.1 },
    water: { scatter: [0.058, 0.192, 0.221], absorb: [0.005, 0.022, 0.036] },
    islands: [isle(0, 0, 74, 34, 81, { palms: 34 }), isle(365, -165, 50, 18, 82, { palms: 18 }), isle(-335, -215, 46, 15, 83, { palms: 14, hut: true }), isle(-60, 390, 64, 24, 84, { palms: 22 }), isle(560, 420, 90, 40, 85, { palms: 30, lighthouse: true })],
  },
  {
    id: 'light', name: 'Lighthouse Point', loop: shift(ellipse(0, 0, 175, 265), 0.12), n: 9, width: 42, laps: 2, ramps: [0.28, 0.78],
    weather: { key: 'trade', windSpeed: 6, gustiness: 0.2, swellHs: 1.0, swellPeriod: 9, choppiness: 1.1, spread: 0.6, storm: 0, fog: 0.05, spray: 0.05, sunElevation: 0.5, sunAzimuth: 5.2, sunIntensity: 24, turbidity: 2.6, cloudCoverage: 0.36, cloudDensity: 0.7, cloudBottom: 1100, cloudTop: 3200, foamStrength: 0.8 },
    water: { scatter: [0.032, 0.161, 0.241], absorb: [0.004, 0.020, 0.036] },
    islands: [isle(0, 70, 78, 36, 91, { lighthouse: true, palms: 14 }), isle(6, -120, 48, 17, 92, { shape: 'plateau', palms: 16, hut: true }), isle(-370, 60, 60, 26, 93, { palms: 16 }), isle(340, -250, 56, 22, 94, { palms: 16 })],
    piers: [{ x: 44, z: -120, heading: 90 * DEG, length: 52, width: 4.5 }],
  },
  {
    id: 'swell', name: 'Rolling Swell', loop: shift(figure8(0, 0, 335, 350), 0.167), n: 12, width: 42, avoid: [{ x: 0, z: 0, r: 60 }], laps: 1, ramps: [],
    weather: { key: 'trade', windSpeed: 6.5, gustiness: 0.25, swellHs: 1.7, swellPeriod: 13.0, choppiness: 1.15, spread: 0.55, storm: 0.05, fog: 0.03, spray: 0.15, sunElevation: 0.72, sunAzimuth: 3.4, sunIntensity: 24, turbidity: 2.4, cloudCoverage: 0.30, cloudDensity: 0.9, cloudBottom: 1200, cloudTop: 2800, cloudAnvil: 0, foamStrength: 1.0 },
    water: { scatter: [0.034, 0.149, 0.240], absorb: [0.004, 0.020, 0.040] },
    islands: [isle(-185, 0, 76, 44, 31, { palms: 30 }), isle(185, 0, 68, 38, 32, { shape: 'plateau', palms: 28, lighthouse: true })],
  },
  {
    id: 'ice', name: 'Iceberg Alley', loop: clover(240, 0.16, 2, 1.9), n: 10, width: 40, laps: 2, ramps: [0.35, 0.85], brr: true,
    weather: { key: 'clear', windSpeed: 5, gustiness: 0.15, swellHs: 0.7, swellPeriod: 9, choppiness: 1.0, spread: 0.6, fog: 0.08, sunElevation: 0.34, sunAzimuth: 3.0, sunIntensity: 22, turbidity: 1.4, cloudCoverage: 0.24, cloudDensity: 0.4, cloudBottom: 1500, cloudTop: 2900, foamStrength: 0.4 },
    water: { scatter: [0.034, 0.193, 0.269], absorb: [0.003, 0.016, 0.026] },
    islands: [
      isle(0, 0, 84, 56, 101, { ice: true, detail: 0.3 }), isle(-130, 60, 40, 26, 102, { ice: true, detail: 0.3 }), isle(120, -50, 38, 30, 103, { ice: true, detail: 0.3 }), isle(330, 210, 60, 48, 104, { ice: true, detail: 0.3 }),
      isle(-360, 170, 56, 40, 105, { ice: true, detail: 0.3 }), isle(-340, -230, 70, 60, 106, { ice: true, detail: 0.3 }), isle(400, -150, 50, 36, 107, { ice: true, detail: 0.3 }), isle(60, 420, 70, 44, 108, { ice: true, detail: 0.3 }),
    ],
  },
  {
    id: 'storm', name: 'Storm Run', loop: ellipse(0, 60, 205, 125), n: 7, width: 40, laps: 3, ramps: [],
    weather: { key: 'squall', windSpeed: 10, gustiness: 0.5, swellHs: 2.2, swellPeriod: 9.5, choppiness: 1.3, spread: 0.8, rain: 0.9, storm: 0.85, fog: 0.18, spray: 0.9, lightningRate: 0.6, sunElevation: 0.2, sunAzimuth: 3.0, sunIntensity: 14, turbidity: 6.0, cloudCoverage: 0.76, cloudDensity: 1.15, cloudBottom: 600, cloudTop: 5200, cloudAnvil: 0.6, foamStrength: 1.5 },
    exposure: 0.95, wild: true,
    water: { scatter: [0.026, 0.109, 0.135], absorb: [0.003, 0.012, 0.022] },
    islands: [isle(0, 60, 100, 58, 41, { shape: 'crescent', palms: 40, warp: 0.2, detail: 0.1, arc: { r: 315, a0: 22 * DEG, a1: 158 * DEG, thick: 72 } }), isle(-340, -130, 48, 15, 42, { palms: 8 }), isle(350, -140, 44, 13, 43, { palms: 6 })],
  },
  {
    id: 'volcano', name: 'Volcano Bay', loop: clover(250, 0.12, 4, 0.8), n: 10, width: 42, laps: 2, ramps: [0.15, 0.4, 0.65, 0.9],
    weather: { key: 'golden', windSpeed: 5.5, gustiness: 0.2, swellHs: 1.1, swellPeriod: 9, choppiness: 1.1, spread: 0.6, spray: 0.05, fog: 0.1, sunElevation: 0.2, sunAzimuth: 2.6, sunIntensity: 20, turbidity: 6, cloudCoverage: 0.4, cloudDensity: 0.7, cloudBottom: 1200, cloudTop: 4200, cloudAnvil: 0.2, foamStrength: 0.7 },
    water: { scatter: [0.043, 0.163, 0.168], absorb: [0.005, 0.018, 0.030] },
    islands: [isle(0, 0, 118, 105, 111, { volcano: true, palms: 26, detail: 0.1 }), isle(-430, 120, 60, 34, 112, { volcano: true, palms: 10 }), isle(390, 300, 64, 30, 113, { palms: 18, hut: true }), isle(330, -350, 52, 22, 114, { palms: 14 })],
  },
  {
    id: 'giant', name: 'Titan Swell', loop: ellipse(0, 0, 420, 290), n: 8, width: 46, laps: 1, ramps: [], probeSpan: 400,
    weather: { key: 'clear', windSpeed: 5.5, gustiness: 0.1, swellHs: 11, swellPeriod: 15, choppiness: 0.85, spread: 0.35, fog: 0.02, spray: 0.25, sunElevation: 0.9, sunAzimuth: 3.9, sunIntensity: 26, turbidity: 1.6, cloudCoverage: 0.18, cloudDensity: 0.4, cloudBottom: 1800, cloudTop: 3000, foamStrength: 0.8 },
    water: { scatter: [0.017, 0.085, 0.190], absorb: [0.003, 0.016, 0.034] },
    islands: [isle(0, 0, 60, 78, 51, { palms: 22, hut: true, shelf: 0.6 }), isle(-900, 300, 115, 92, 52, { palms: 34, lighthouse: true }), isle(900, -300, 105, 84, 53, { shape: 'plateau', palms: 30 })],
  },
  {
    id: 'tempest', name: 'The Perfect Storm', loop: ellipse(0, 40, 250, 150), n: 7, width: 42, laps: 2, ramps: [], probeSpan: 300,
    weather: { key: 'storm', windSpeed: 18, gustiness: 0.6, swellHs: 3.4, swellPeriod: 11.5, choppiness: 1.3, spread: 0.9, rain: 1.0, storm: 1.0, fog: 0.4, spray: 1.2, lightningRate: 1.5, sunElevation: -0.12, sunAzimuth: 2.9, sunIntensity: 6, turbidity: 7.0, cloudCoverage: 0.8, cloudDensity: 1.2, cloudBottom: 480, cloudTop: 5600, cloudAnvil: 0.8, foamStrength: 1.1, starIntensity: 0.35 },
    exposure: 0.75, wild: true,
    water: { scatter: [0.028, 0.036, 0.100], absorb: [0.004, 0.011, 0.020] },
    islands: [isle(0, 80, 120, 82, 61, { shape: 'crescent', palms: 40, warp: 0.18, detail: 0.1, shelf: 0.6, arc: { r: 470, a0: 20 * DEG, a1: 160 * DEG, thick: 90 } }), isle(-430, -230, 50, 17, 62, { palms: 8 }), isle(440, -270, 46, 15, 63, { palms: 6 })],
    events: { rogue: { first: 22, every: [35, 50], height: 9, radius: 200, wavelength: 320, distance: 420 }, lightning: { first: 4, every: [9, 16], count: [4, 8], radius: 1500 } },
  },
  {
    id: 'deep', name: 'The Deep Run', sub: true, laps: 1, ramps: [],
    weather: { key: 'clear', windSpeed: 4.0, gustiness: 0.1, swellHs: 0.6, swellPeriod: 8.0, choppiness: 1.0, spread: 0.6, sunElevation: 1.05, sunAzimuth: 3.9, sunIntensity: 26, turbidity: 1.6, cloudCoverage: 0.10, cloudDensity: 0.3, cloudBottom: 1800, cloudTop: 2800, foamStrength: 0.4 },
    water: { scatter: [0.045, 0.190, 0.200], absorb: [0.010, 0.040, 0.050] },
    fog: DEEP_LOOK.fog, exposure: DEEP_LOOK.exposure, islands: [],
  },
];

/** The time of day (or night) a race can swap in: the sea stays the course's own. */
const HOURS = {
  sunset: { sunElevation: 0.13, sunAzimuth: 0.9, sunIntensity: 21, turbidity: 4.6, cloudCoverage: 0.36, cloudDensity: 0.55, cloudBottom: 1300, cloudTop: 4400, starIntensity: 0.1 },
  night: { sunElevation: -0.09, sunAzimuth: 2.2, sunIntensity: 9, turbidity: 2, cloudCoverage: 0.12, cloudDensity: 0.3, cloudBottom: 1500, cloudTop: 2600, starIntensity: 1 },
};
export const HOUR_NAMES = { sunset: 'at sunset', night: 'at night' };

const V = new THREE.Vector3();
const BASE = DEFS.map((d) => {
  const line = measure(d.sub ? (t) => { pathPoint(t, V); return [V.x, V.z, V.y]; } : d.loop);
  const gates = d.sub ? DEEP_GATES.map((g) => ({ ...g, s: nearest(line, g) })) : gatesOn(line, d.n, d.width, d.avoid);
  return { sub: false, bounds: 900, piers: [], ...d, line, gates };
});
export const COURSES = BASE.map(({ id, name, sub, laps }) => ({ id, name, sub, laps }));

export const RAMP = { length: 13, width: 10, height: 2.9 };

const made = new Map();
/**
 * A course ready to race: `back`: the other way round. `hour`: 'sunset' or 'night'. Everything on the water is laid out here, the same
 * every time: ramps, shells (some in the air past a ramp) and boost bubbles, all between the gates.
 */
export function courseFor(k, { back = false, hour = null } = {}) {
  const key = `${k}|${back}|${hour}`;
  if (made.has(key)) return made.get(key);
  const b = BASE[k], L = b.line.length, turn = back ? Math.PI : 0;
  const at = (s) => { const p = b.line.at(back ? L - s : s); return { ...p, heading: p.heading + turn }; };
  const gates = (back ? b.gates.map((g) => ({ ...g, s: L - g.s })).reverse() : b.gates).map((g, index) => ({ ...g, ...(b.sub ? {} : at(g.s)), heading: back ? at(g.s).heading : g.heading, width: g.width, s: g.s, index }));
  const ramps = b.ramps.map((f) => { const s = (back ? 1 - f : f) * L, p = at(s); return { s, x: p.x, z: p.z, heading: p.heading }; });
  const items = [], rnd = mulberry32(k * 97 + (back ? 13 : 5));
  const put = (type, s, side, up = 0) => { const p = at(s); items.push({ type, x: p.x + Math.cos(p.heading) * side, z: p.z - Math.sin(p.heading) * side, y: b.sub ? p.y : 0, up }); };
  const near = (s) => ramps.some((r) => { const d = ((s - r.s) % L + L) % L; return d < 62 || d > L - 22; });
  gates.forEach((g, i) => {
    const next = gates[(i + 1) % gates.length], gap = ((next.s - g.s) % L + L) % L, side = (rnd() - 0.5) * 12;
    for (let n = 0; n < 5; n++) { const s = g.s + gap * 0.5 + (n - 2) * 7; if (!near(s)) put('shell', s, side + Math.sin(n * 0.8) * 3); }
    if (i % 2 === 0 && !near(g.s + gap * 0.24)) for (const w of b.sub ? [-3] : [-7, 7]) put('boost', g.s + gap * 0.24, w);
  });
  for (const r of ramps) for (let n = 0; n < 4; n++) put('shell', r.s + RAMP.length + 5 + n * 6, 0, [3.2, 3.6, 3.2, 2.2][n]);
  const start = b.sub ? { x: 0, y: 0, z: 0, heading: turn } : at(0);
  const course = { id: b.id, k, name: b.name, sub: b.sub, wild: !!b.wild, brr: !!b.brr, laps: b.laps, length: L, at, gates, ramps, items, start, islands: b.islands, piers: b.piers, bounds: b.bounds, probeSpan: b.probeSpan ?? 200, exposure: hour === 'night' ? 0.5 : (b.exposure ?? 1) * (hour === 'sunset' ? 1.15 : 1), fog: b.fog, events: b.events, water: b.water, weather: { ...b.weather, ...(hour ? HOURS[hour] : {}) }, hour };
  made.set(key, course);
  return course;
}

/** The whole weather record for the sky and the sea. */
export function weatherOf(course) {
  const { key, ...patch } = course.weather;
  return { ...CONDITIONS[key], ...patch, waterScatter: new THREE.Vector3(...course.water.scatter), waterAbsorb: new THREE.Vector3(...course.water.absorb) };
}
