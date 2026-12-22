/**
 * The tour: five places with four hills each, from a 20 m bump to a silly 5 km leap. Everything about a hill is worked out
 * from the metres to its line, by joining up the original's own hills (extreme-ski-jumping, MIT); `lift` is set by
 * `node scripts/skijump-play.mjs --tune`, so that a regular pupil lands just about on the line.
 */
import type { HillDefinition } from './phys/hills';
import { REALISTIC, type TuningProfile } from './phys/tuning';

/** line, start slope, its length, curve radius, table slope, table length, landing slope at the top, and at the line, run-out curve, run-out length */
const SHAPES = [
  [15, 16, 26, 11, 9.7, 3.2, 29, 23, 45, 60],
  [90, 25, 78, 66, 10.5, 6.8, 28, 24.5, 260, 90],
  [125, 26, 78, 91, 10.5, 6.8, 30.5, 28, 300, 110],
  [200, 28, 76, 150, 10.7, 6.8, 36, 30, 420, 150],
  [350, 29, 90, 180, 10.7, 8, 36, 28, 500, 200],
  [5000, 32, 170, 480, 10.5, 12, 36, 28, 2000, 1500],
];

function shape(line: number): number[] {
  let i = 0;
  while (i < SHAPES.length - 2 && line > SHAPES[i + 1][0]) i++;
  const [a, b] = [SHAPES[i], SHAPES[i + 1]];
  const t = Math.min(1, Math.max(0, (line - a[0]) / (b[0] - a[0])));
  return a.map((v, j) => v + (b[j] - v) * t);
}

export type GoalKind = 'metres' | 'perfect' | 'steady' | 'gate' | 'cup';
export interface Hill {
  i: number;
  name: string;
  place: number;
  /** Metres to the gold line. */
  line: number;
  /** How much the air holds you up (1 = the original's). */
  lift: number;
  /** How far the steady zone drifts (degrees) and how often it changes its mind (seconds as you play them). */
  drift: number;
  everyS: number;
  /** The clock runs this much faster in the air on the giant hills. */
  warp: number;
  cup: boolean;
  goal: [GoalKind, number];
}

export const PLACES = [
  { name: 'Sheep Hills', cup: 'Woolly Cup', emoji: '🐑' },
  { name: 'Pine Valley', cup: 'Pinecone Cup', emoji: '🌲' },
  { name: 'Neon City', cup: 'Neon Cup', emoji: '🌃' },
  { name: 'Monster Mountain', cup: 'Monster Cup', emoji: '👹' },
  { name: 'Space Slope', cup: 'Galaxy Cup', emoji: '🚀' },
];

type Row = [name: string, line: number, lift: number, drift: number, everyS: number, warp: number, goal: [GoalKind, number]];
const ROWS: Row[] = [
  ['Baby Bump', 20, 1.7, 0, 1, 1, ['perfect', 1]],
  ['Woolshed Roof', 30, 1.86, 2, 1, 1, ['gate', 1]],
  ['Haystack Hop', 42, 1.74, 3, 1, 1, ['metres', 45]],
  ['Woolly Cup', 55, 1.494, 3, 1, 1, ['cup', 1]],
  ['Pinecone Hill', 70, 1.318, 4, 1.1, 1, ['perfect', 2]],
  ['Snowball Run', 85, 1.175, 4.5, 1.1, 1, ['steady', 70]],
  ['Timber Drop', 100, 1.129, 5, 1.1, 1, ['metres', 108]],
  ['Pinecone Cup', 115, 1.121, 5, 1.1, 1, ['cup', 1]],
  ['Rooftop Leap', 130, 1.093, 5.5, 1.2, 1, ['gate', 2]],
  ['Billboard Bounce', 145, 1.096, 6, 1.2, 1, ['steady', 72]],
  ['Skyscraper', 160, 1.093, 6.5, 1.2, 1, ['metres', 172]],
  ['Neon Cup', 180, 1.082, 6.5, 1.2, 1, ['cup', 1]],
  ['Yeti’s Nose', 205, 1.056, 7, 1.2, 1.1, ['perfect', 2]],
  ['Goblin Gap', 235, 1.063, 7.5, 1.2, 1.15, ['steady', 72]],
  ['Dragon Drop', 270, 1.082, 8, 1.2, 1.2, ['metres', 292]],
  ['Monster Cup', 320, 1.077, 8, 1.2, 1.3, ['cup', 1]],
  ['Moonshot', 500, 1.105, 8.5, 1.2, 1.5, ['perfect', 3]],
  ['Comet Trail', 1000, 1.229, 9, 1.2, 2.6, ['steady', 72]],
  ['Black Hole', 2000, 1.227, 9, 1.2, 4.5, ['metres', 2200]],
  ['Galaxy Cup', 5000, 1.253, 9, 1.2, 8, ['cup', 1]],
];
export const HILLS: Hill[] = ROWS.map(([name, line, lift, drift, everyS, warp, goal], i) => ({
  i, name, place: Math.floor(i / 4), line, lift, drift, everyS, warp, cup: i % 4 === 3, goal,
}));

export function hillDefinition(line: number): HillDefinition {
  const g = shape(line);
  const seed = 'seed' as const;
  return {
    id: `line-${line}`, name: '', category: 'fictional', kM: line, hsM: Math.round(line * 1.25),
    geometry: {
      inrunAngleDeg: g[1], inrunLengthM: g[2], inrunFrictionMu: 0.05, transitionRadiusM: g[3], tableAngleDeg: g[4], tableLengthM: g[5],
      landingStartAngleDeg: g[6], landingAngleAtKDeg: g[7], outrunArcRadiusM: g[8], outrunFlatLengthM: g[9],
    },
    environment: { altitudeM: 400, temperatureC: -4, defaultWind: { baseHeadwindMs: 1.2, crosswindMs: 0, gustiness: 0.5 } },
    provenance: { hs: seed, k: seed, geometry: seed, environment: seed },
    notes: [],
  };
}

export interface Help {
  /** Rocket wax: a faster run down the start slope. */
  wax?: boolean;
  /** Goes on this hill that missed the line: the wind helps a little more each time. */
  misses?: number;
}

export function profileFor(h: Pick<Hill, 'lift' | 'warp'>, help: Help = {}): TuningProfile {
  const p = REALISTIC;
  const lift = h.lift * (1 + Math.min(10, help.misses ?? 0) * 0.018);
  return {
    ...p,
    liftScale: p.liftScale * lift,
    stability: { ...p.stability, pitchRateDegS: 70 / Math.sqrt(h.warp) },
    takeoff: { ...p.takeoff, timingTauS: 0.19, impulseMs: help.wax ? 4 : 3.1 },
    landing: { ...p.landing, perfectWindowS: 0.45 * h.warp, telemarkWindowS: 1.0 * h.warp },
    inrun: { ...p.inrun, dragAreaCrouch: help.wax ? 0.05 : 0.16 },
    wind: { ...p.wind, gustScale: 0.5 },
  };
}

/** Endless Hills: hill number n (0 up): 30 metres, then 15% longer every time, up to the 5 km one. */
export function endlessHill(n: number): Hill {
  const line = Math.min(5000, Math.round((30 * 1.15 ** n) / 5) * 5);
  let i = 0;
  while (i < HILLS.length - 2 && line > HILLS[i + 1].line) i++;
  const a = HILLS[i], b = HILLS[i + 1];
  const t = Math.min(1, Math.max(0, Math.log(line / a.line) / Math.log(b.line / a.line)));
  const mix = (k: 'lift' | 'drift' | 'everyS' | 'warp') => a[k] + (b[k] - a[k]) * t;
  return { i: -1, name: `Hill ${n + 1}`, place: Math.min(4, Math.floor(n / 4) % 5), line, lift: mix('lift'), drift: mix('drift'), everyS: mix('everyS'), warp: mix('warp'), cup: false, goal: ['metres', line] };
}
