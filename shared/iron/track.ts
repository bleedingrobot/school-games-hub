/**
 * An Iron Thunder track for physics is a simple shape (docs/IRON-PLAN.md, section 2): a closed centre line of points
 * with a width each side, banking and height, marked spans for a jump ramp and its pit, boost pads, nitro cans, and a
 * handful of box and circle obstacles. Cars only ever touch these, never the 3D scenery.
 *
 * Coordinates: x and z on the ground, y up, metres. A car's heading h points along (cos h, sin h); its right is
 * (−sin h, cos h), so steering right makes h bigger. A point's `d` is how far right of the centre line it is.
 */

/** The rough strip between the tarmac's edge and the wall, m. */
export const VERGE = 2.5;
/** About this far between centre-line samples, m. */
const SPACING = 2;

/** A control point: [x, z, height, half width, banking (rise per metre across, + = right side higher)]. */
export type ControlPoint = readonly [number, number, number?, number?, number?];

/** Where a feature sits: `at` metres after control point `cp`, `lat` metres right of the centre. */
interface Place {
  cp: number;
  at: number;
  lat?: number;
}

export interface TrackDef {
  id: string;
  name: string;
  /** Closed loop, driven in this order; control point 0 is the start line. */
  points: readonly ControlPoint[];
  /** Default half width (each side of the centre), m. */
  width: number;
  jumps?: readonly (Place & { rise: number; height: number; gap: number })[];
  pads?: readonly (Place & { length: number; half: number })[];
  cans?: readonly (Place & { big?: boolean })[];
  /** Weapon crates: rows across the road (`count` crates spread evenly over the tarmac), back 2 s after each is smashed. */
  crates?: readonly (Place & { count: number })[];
  boxes?: readonly (Place & { halfWidth: number; halfLength: number; height: number; kind: 'container' | 'crusher' | 'crate' })[];
  circles?: readonly (Place & { r: number; kind: 'tyres' | 'barrel' | 'rock' })[];
  /** Spans with no wall (the edge drops away: further out = tow crane). */
  open?: readonly (Place & { length: number })[];
  /** Timed hazards (hazards.ts), run from the race clock and seed so every device and the server agree. */
  hazards?: readonly (Place & { kind: HazardKind; length: number; half: number; period: number; on: number; power?: number })[];
  /** Always raining here (less grip in the bends). */
  wet?: boolean;
  /** Dust storms roll across now and then (they only cut sight: drawn, never in the physics). */
  dust?: boolean;
  /** The shortcut: where it is, for the minimap and Chief (drawn; the physics is the split lane itself). */
  shortcut?: Place & { length: number };
}

/**
 * Hazard kinds: crusher (slams down on a beat, squashes cars under it), magnet (a crane magnet drags cars sideways while
 * it is on), pour (molten metal pours on a timer: drive in and you spin), belt (a conveyor: always on, + speeds you up,
 * − slows you), rock (a rockfall: a shadow warns, then a rock lands across the zone), swing (a container swinging across
 * the road on a crane).
 */
export type HazardKind = 'crusher' | 'magnet' | 'pour' | 'belt' | 'rock' | 'swing';

export interface Hazard {
  kind: HazardKind;
  /** Sample range [from, to) and lateral range (m right of centre). */
  from: number;
  to: number;
  dMin: number;
  dMax: number;
  /** The zone's middle on the ground and the road's direction there. */
  x: number;
  z: number;
  y: number;
  ax: number;
  az: number;
  /** Steps a cycle, and the step in the cycle it acts from (before that it warns). */
  period: number;
  on: number;
  power: number;
  /** Along the road, m. */
  length: number;
}

export interface Box {
  x: number;
  z: number;
  /** Along (cos a, sin a). */
  ax: number;
  az: number;
  halfWidth: number;
  halfLength: number;
  height: number;
  kind: 'container' | 'crusher' | 'crate';
}
export interface Circle {
  x: number;
  z: number;
  r: number;
  kind: 'tyres' | 'barrel' | 'rock';
}
export interface Can {
  x: number;
  z: number;
  y: number;
  big: boolean;
}
export interface Crate {
  x: number;
  z: number;
  y: number;
}
export interface Pad {
  /** Sample range [from, to) and lateral range. */
  from: number;
  to: number;
  dMin: number;
  dMax: number;
}

export interface Track {
  id: string;
  name: string;
  /** Per sample: position, ground height, half width, banking, unit direction to the next sample, its length and the distance from the start line. */
  x: Float64Array;
  z: Float64Array;
  h: Float64Array;
  w: Float64Array;
  bank: Float64Array;
  dx: Float64Array;
  dz: Float64Array;
  len: Float64Array;
  s: Float64Array;
  /** 1 where the sample starts a stretch with no ground (a jump's pit). */
  pit: Uint8Array;
  /** 1 where the sample's stretch has a wall each side (0 = open edge). */
  wall: Uint8Array;
  /** 1 on a jump ramp (drawn as a ramp). */
  ramp: Uint8Array;
  n: number;
  length: number;
  /** Sample index of each control point. */
  cpIndex: number[];
  boxes: Box[];
  circles: Circle[];
  cans: Can[];
  crates: Crate[];
  pads: Pad[];
  hazards: Hazard[];
  wet: boolean;
  dust: boolean;
  /** The shortcut's sample range (−1 none). */
  shortFrom: number;
  shortTo: number;
}

/** Catmull-Rom between b and c. */
const cr = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);

export function buildTrack(def: TrackDef): Track {
  const P = def.points;
  const m = P.length;
  const get = (k: number) => P[((k % m) + m) % m];
  const xs: number[] = [];
  const zs: number[] = [];
  const hs: number[] = [];
  const ws: number[] = [];
  const bs: number[] = [];
  const cpIndex: number[] = [];
  for (let k = 0; k < m; k++) {
    const [a, b, c, d] = [get(k - 1), get(k), get(k + 1), get(k + 2)];
    const ex = c[0] - b[0];
    const ez = c[1] - b[1];
    const n = Math.max(2, Math.ceil(Math.sqrt(ex * ex + ez * ez) / SPACING));
    cpIndex.push(xs.length);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      xs.push(cr(a[0], b[0], c[0], d[0], t));
      zs.push(cr(a[1], b[1], c[1], d[1], t));
      hs.push(cr(a[2] ?? 0, b[2] ?? 0, c[2] ?? 0, d[2] ?? 0, t));
      ws.push((b[3] ?? def.width) * (1 - t) + (c[3] ?? def.width) * t);
      bs.push((b[4] ?? 0) * (1 - t) + (c[4] ?? 0) * t);
    }
  }
  const n = xs.length;
  const T: Track = {
    id: def.id,
    name: def.name,
    x: Float64Array.from(xs),
    z: Float64Array.from(zs),
    h: Float64Array.from(hs),
    w: Float64Array.from(ws),
    bank: Float64Array.from(bs),
    dx: new Float64Array(n),
    dz: new Float64Array(n),
    len: new Float64Array(n),
    s: new Float64Array(n),
    pit: new Uint8Array(n),
    wall: new Uint8Array(n).fill(1),
    ramp: new Uint8Array(n),
    n,
    length: 0,
    cpIndex,
    boxes: [],
    circles: [],
    cans: [],
    crates: [],
    pads: [],
    hazards: [],
    wet: !!def.wet,
    dust: !!def.dust,
    shortFrom: -1,
    shortTo: -1,
  };
  let s = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ex = T.x[j] - T.x[i];
    const ez = T.z[j] - T.z[i];
    const l = Math.sqrt(ex * ex + ez * ez);
    T.dx[i] = ex / l;
    T.dz[i] = ez / l;
    T.len[i] = l;
    T.s[i] = s;
    s += l;
  }
  T.length = s;

  // Features, placed by distance along the line.
  const sOf = (p: Place) => (T.s[cpIndex[p.cp % m]] + p.at + s) % s;
  const sampleAt = (dist: number) => {
    let i = 0;
    while (i < n - 1 && T.s[i + 1] <= dist) i++;
    return i;
  };
  const worldAt = (dist: number, lat: number) => {
    const i = sampleAt(dist);
    const t = (dist - T.s[i]) / T.len[i];
    const cx = T.x[i] + T.dx[i] * T.len[i] * t;
    const cz = T.z[i] + T.dz[i] * T.len[i] * t;
    return { x: cx - T.dz[i] * lat, z: cz + T.dx[i] * lat, i, ax: T.dx[i], az: T.dz[i] };
  };
  for (const j of def.jumps ?? []) {
    const s0 = sOf(j);
    for (let i = 0; i < n; i++) {
      const along = (T.s[i] - s0 + s) % s;
      if (along <= j.rise) {
        T.h[i] += (j.height * along) / j.rise;
        T.ramp[i] = 1;
      } else if (along <= j.rise + j.gap) {
        T.h[i] += j.height;
        T.pit[i] = 1;
      }
    }
  }
  for (const o of def.open ?? []) {
    const s0 = sOf(o);
    for (let i = 0; i < n; i++) if ((T.s[i] - s0 + s) % s <= o.length) T.wall[i] = 0;
  }
  for (const p of def.pads ?? []) {
    const s0 = sOf(p);
    const from = sampleAt(s0);
    const to = Math.max(from + 1, sampleAt((s0 + p.length) % s));
    T.pads.push({ from, to, dMin: (p.lat ?? 0) - p.half, dMax: (p.lat ?? 0) + p.half });
  }
  for (const c of def.cans ?? []) {
    const w = worldAt(sOf(c), c.lat ?? 0);
    T.cans.push({ x: w.x, z: w.z, y: T.h[w.i] + (c.lat ?? 0) * T.bank[w.i], big: !!c.big });
  }
  for (const row of def.crates ?? []) {
    const at = sOf(row);
    const half = T.w[sampleAt(at)] - 1.5;
    for (let q = 0; q < row.count; q++) {
      const lat = (row.lat ?? 0) + (row.count === 1 ? 0 : -half + (2 * half * q) / (row.count - 1));
      const w = worldAt(at, lat);
      T.crates.push({ x: w.x, z: w.z, y: T.h[w.i] + lat * T.bank[w.i] });
    }
  }
  for (const b of def.boxes ?? []) {
    const w = worldAt(sOf(b), b.lat ?? 0);
    T.boxes.push({ x: w.x, z: w.z, ax: w.ax, az: w.az, halfWidth: b.halfWidth, halfLength: b.halfLength, height: b.height, kind: b.kind });
  }
  for (const c of def.circles ?? []) {
    const w = worldAt(sOf(c), c.lat ?? 0);
    T.circles.push({ x: w.x, z: w.z, r: c.r, kind: c.kind });
  }
  for (const h of def.hazards ?? []) {
    const s0 = sOf(h);
    const from = sampleAt(s0);
    const to = Math.max(from + 1, sampleAt((s0 + h.length) % s));
    const mid = worldAt((s0 + h.length / 2) % s, h.lat ?? 0);
    T.hazards.push({
      kind: h.kind, from, to, dMin: (h.lat ?? 0) - h.half, dMax: (h.lat ?? 0) + h.half, x: mid.x, z: mid.z, y: T.h[mid.i],
      ax: mid.ax, az: mid.az, period: h.period, on: h.on, power: h.power ?? 0, length: h.length,
    });
  }
  if (def.shortcut) {
    T.shortFrom = sampleAt(sOf(def.shortcut));
    T.shortTo = sampleAt((sOf(def.shortcut) + def.shortcut.length) % s);
  }
  return T;
}

export interface Where {
  /** Sample index whose stretch the point is on. */
  i: number;
  /** Distance from the start line along the centre. */
  s: number;
  /** Metres right of the centre line. */
  d: number;
  /** Ground height under the point, or null over a pit. */
  ground: number | null;
}

/**
 * Where a point is on the track, walking from the last known sample `hint` (a few steps at most, since a car moves well
 * under one sample a step). Pure + − × ÷.
 */
export function locate(T: Track, x: number, z: number, hint: number): Where {
  let i = ((hint % T.n) + T.n) % T.n;
  let t = 0;
  for (let k = 0; k < 12; k++) {
    t = ((x - T.x[i]) * T.dx[i] + (z - T.z[i]) * T.dz[i]) / T.len[i];
    if (t > 1) i = (i + 1) % T.n;
    else if (t < 0) i = (i - 1 + T.n) % T.n;
    else break;
  }
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const d = -(x - T.x[i]) * T.dz[i] + (z - T.z[i]) * T.dx[i];
  const j = (i + 1) % T.n;
  const ground = T.pit[i] ? null : T.h[i] + (T.h[j] - T.h[i]) * t + d * (T.bank[i] + (T.bank[j] - T.bank[i]) * t);
  return { i, s: T.s[i] + T.len[i] * t, d, ground };
}

/** A sample's centre moved `d` right: the spot (and ground height) the tow crane drops a car on. */
export function spotAt(T: Track, i: number, d: number): { x: number; z: number; y: number } {
  return { x: T.x[i] - T.dz[i] * d, z: T.z[i] + T.dx[i] * d, y: T.h[i] + d * T.bank[i] };
}

/** A heading along sample i's direction, from + − × ÷ only (an angle from a direction without Math.atan2). */
export function headingOf(T: Track, i: number): number {
  return atan2(T.dz[i], T.dx[i]);
}

/** atan2 from + − × ÷ and sqrt, good to about 1e-10 (Math.atan2 may differ between browsers). */
export function atan2(y: number, x: number): number {
  if (x === 0 && y === 0) return 0;
  const ax = x < 0 ? -x : x;
  const ay = y < 0 ? -y : y;
  // atan of the smaller over the larger, in [0, 1]; halve the angle twice to make the series converge fast.
  let q = ax >= ay ? ay / ax : ax / ay;
  q = q / (1 + Math.sqrt(1 + q * q));
  q = q / (1 + Math.sqrt(1 + q * q));
  const q2 = q * q;
  let sum = 0;
  let term = q;
  for (let k = 0; k < 12; k++) {
    sum += term / (2 * k + 1);
    term *= -q2;
  }
  let a = 4 * sum;
  if (ay > ax) a = Math.PI / 2 - a;
  if (x < 0) a = Math.PI - a;
  return y < 0 ? -a : a;
}
