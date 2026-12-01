/**
 * Computer drivers (docs/IRON-PLAN.md, section 7). Stage 2 has one simple driver: follow the centre line in its own lane,
 * steer round obstacles, ease off for corners, powerslide long bends, use nitro on straights and keep going for jumps.
 * Stage 4 adds the four levels and rubber-banding. Deterministic: its only randomness is the race seed, so the server
 * replays computer cars exactly.
 */
import { COUNTDOWN_STEPS, cos, sin } from './config';
import { NEUTRAL_INPUT, type Input } from './inputs';
import { topSpeed, type World } from './physics';
import { locate, spotAt, type Track } from './track';

export interface Brain {
  /** Metres right of the centre this driver likes. */
  lane: number;
  /** Share of top speed it drives at (Stage 4's levels set this). */
  skill: number;
  /** Steps after GO before it presses the throttle. */
  launch: number;
  /** Sliding now: which way, and for how long. */
  slide: number;
  slideSteps: number;
}

export function makeBrain(rand: () => number, skill: number): Brain {
  return { lane: (rand() - 0.5) * 6, skill, launch: Math.floor(rand() * 14), slide: 0, slideSteps: 0 };
}

/** Each obstacle's spot along the track (worked out once a track). */
const obstacleCache = new WeakMap<Track, { s: number; d: number; half: number }[]>();
function obstaclesOf(T: Track) {
  let list = obstacleCache.get(T);
  if (!list) {
    list = [];
    for (const b of T.boxes) {
      const at = locate(T, b.x, b.z, nearest(T, b.x, b.z));
      list.push({ s: at.s, d: at.d, half: b.halfWidth });
    }
    for (const c of T.circles) {
      const at = locate(T, c.x, c.z, nearest(T, c.x, c.z));
      list.push({ s: at.s, d: at.d, half: c.r });
    }
    obstacleCache.set(T, list);
  }
  return list;
}
function nearest(T: Track, x: number, z: number): number {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < T.n; i++) {
    const d = (T.x[i] - x) * (T.x[i] - x) + (T.z[i] - z) * (T.z[i] - z);
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

/** The sample about `metres` ahead of sample i. */
function ahead(T: Track, i: number, metres: number): number {
  let j = i;
  let left = metres;
  while (left > 0) {
    left -= T.len[j];
    j = (j + 1) % T.n;
  }
  return j;
}

/** What computer car k presses this step. */
export function botInput(w: World, k: number, brain: Brain): Input {
  const c = w.cars[k];
  const T = w.track;
  if (w.step < COUNTDOWN_STEPS + brain.launch || c.tow > 0) return NEUTRAL_INPUT;

  // Pick a lane round anything in the way in the next 40 m.
  let lane = brain.lane;
  for (const o of obstaclesOf(T)) {
    const gap = (o.s - c.s + T.length) % T.length;
    if (gap > 0 && gap < 40 && Math.abs(o.d - lane) < o.half + 2.4) lane = o.d + (lane >= o.d ? 1 : -1) * (o.half + 2.6);
  }
  const width = T.w[c.seg] - 1.2;
  if (lane > width) lane = width;
  else if (lane < -width) lane = -width;

  const look = ahead(T, c.seg, 5 + Math.abs(c.speed) * 0.45);
  const target = spotAt(T, look, lane);
  const vx = target.x - c.x;
  const vz = target.z - c.z;
  const len = Math.sqrt(vx * vx + vz * vz) || 1;
  const fx = cos(c.heading);
  const fz = sin(c.heading);
  const right = (-vx * fz + vz * fx) / len;
  const steer: Input['steer'] = right > 0.035 ? 1 : right < -0.035 ? -1 : 0;

  // How sharp the next 30 m is: the dot of the track's direction now and there.
  const far = ahead(T, c.seg, 30);
  const bend = T.dx[c.seg] * T.dx[far] + T.dz[c.seg] * T.dz[far];
  const top = topSpeed(c) * brain.skill;
  const want = top * (bend > 0.96 ? 1 : bend > 0.85 ? 0.86 : bend > 0.6 ? 0.7 : 0.55);
  let jumpAhead = false;
  for (let j = c.seg, m = 0; m < 45; m += T.len[j], j = (j + 1) % T.n) if (T.ramp[j] || T.pit[j]) jumpAhead = true;
  let throttle: Input['throttle'] = 1;
  if (!jumpAhead) {
    if (c.speed > want + 3) throttle = -1;
    else if (c.speed > want) throttle = 0;
  }

  // Powerslide long bends (good drivers only), let go when the road straightens.
  if (brain.slide === 0) {
    if (brain.skill >= 0.75 && bend < 0.8 && c.speed > 15 && steer !== 0 && !jumpAhead) {
      brain.slide = steer;
      brain.slideSteps = 0;
    }
  } else {
    brain.slideSteps++;
    if (bend > 0.95 || brain.slideSteps > 100 || c.speed < 9) brain.slide = 0;
  }

  const nitro = c.nitro >= 2 && bend > 0.97 && c.speed > 14 && !jumpAhead;
  // A weapon: fired 1.5 to 3.5 s after it lands (each driver waits its own time).
  const fire = c.item >= 0 && w.step - c.itemAt >= 45 + ((k * 17) % 60) && !c.prevFire;
  return { steer, throttle, slide: brain.slide !== 0, nitro, fire };
}
