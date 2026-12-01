/**
 * Computer drivers (docs/IRON-PLAN.md, section 7): four levels from SuperTuxKart's AI numbers (Easy 0.6× top speed, no
 * nitro, poor weapon use, 8% false starts; Medium 0.8×; Hard 0.92×, slipstreams, 1% false starts; Expert full speed, best
 * weapon use, never false starts), all in config.ts `BOT_LEVELS`.
 *
 * Each drives a racing line worked out once a track (inside of every bend, smoothed), in its own lane near it; steers
 * round obstacles; eases off for corners; powerslides long bends (more often when behind); uses nitro on straights and
 * keeps going for jumps. **Rubber-banding** by distance to the nearest person: far ahead, its speed cap eases off; far
 * behind, it pushes harder and slides more. Weapons are aimed: a missile only with a car ahead in range, oil dropped on a
 * car close behind, armour worn when something is chasing it (Expert).
 *
 * Deterministic: its only randomness is the race seed (`makeBrain` is handed the race's seeded random), and it reads
 * nothing but the world, so the server replays computer cars exactly.
 */
import {
  BOT_LEVELS, COUNTDOWN_STEPS, RUBBER_AHEAD, RUBBER_AHEAD_SPAN, RUBBER_BEHIND, RUBBER_PUSH, SLIP_CHARGE_STEPS,
  SLIP_MIN_SPEED, cos, sin, type BotLevel, type BotLevelStats,
} from './config';
import { NEUTRAL_INPUT, type Input } from './inputs';
import { topSpeed, type World } from './physics';
import { progressOf } from './places';
import { locate, spotAt, type Track } from './track';

export interface Brain {
  /** Metres right of the racing line this driver likes. */
  lane: number;
  /** Share of top speed it drives at (its level's speed, give or take a little). */
  skill: number;
  level: BotLevelStats;
  /** Steps after GO before it presses the throttle. */
  launch: number;
  /** Holds the throttle too early this race (and stalls). */
  early: boolean;
  /** Sliding now: which way, and for how long. */
  slide: number;
  slideSteps: number;
}

export function makeBrain(rand: () => number, skill: number, level: BotLevel = 'medium'): Brain {
  const L = BOT_LEVELS[level];
  return {
    lane: (rand() - 0.5) * 6,
    skill,
    level: L,
    launch: L.launch + Math.floor(rand() * (L.launchSpread + 1)),
    early: rand() < L.falseStart,
    slide: 0,
    slideSteps: 0,
  };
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

/**
 * The racing line: per sample, how far right of the centre a fast car wants to be. Towards the inside of each bend (by
 * how sharply the road turns over the 12 m either side), smoothed twice over about 25 m so it swings out before a bend
 * and clips the apex. Worked out once a track.
 */
const lineCache = new WeakMap<Track, Float64Array>();
export function racingLine(T: Track): Float64Array {
  let line = lineCache.get(T);
  if (line) return line;
  const n = T.n;
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = (i - 6 + n) % n;
    const b = (i + 6) % n;
    // + = turning right (the track's right is (−dz, dx)), and the inside of a right-hand bend is + d.
    const turn = T.dx[a] * T.dz[b] - T.dz[a] * T.dx[b];
    const k = turn * 2.2;
    raw[i] = (k > 1 ? 1 : k < -1 ? -1 : k) * Math.max(0, T.w[i] - 2.2);
  }
  line = raw;
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = -12; j <= 12; j++) sum += line[(i + j + n) % n];
      out[i] = sum / 25;
    }
    line = out;
  }
  lineCache.set(T, line);
  return line;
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

/** How far car k is ahead (+) or behind (−) the nearest person still racing, m (null: no other person). */
export function gapToPerson(w: World, k: number): number | null {
  const me = progressOf(w.cars[k], w.track);
  let best: number | null = null;
  for (let j = 0; j < w.cars.length; j++) {
    const o = w.cars[j];
    if (j === k || o.bot || o.out) continue;
    const g = me - progressOf(o, w.track);
    if (best === null || Math.abs(g) < Math.abs(best)) best = g;
  }
  return best;
}

/** The speed share after rubber-banding: eased off when far ahead of the nearest person, pushed when far behind. */
export function rubberBand(skill: number, L: BotLevelStats, gap: number | null): number {
  if (gap === null) return skill;
  if (gap > RUBBER_AHEAD) return skill * (1 - L.ease * Math.min(1, (gap - RUBBER_AHEAD) / RUBBER_AHEAD_SPAN));
  if (gap < -RUBBER_BEHIND) return Math.min(1, skill + RUBBER_PUSH * Math.min(1, (-gap - RUBBER_BEHIND) / 200));
  return skill;
}

const OIL = 0, MISSILE = 1, BALL = 2, TURBO = 3, HOOK = 4, CRUSHER = 6;

/** Whether a computer car with a weapon in hand should fire it now, and whether to brake (oil worn as armour). */
function aimAt(w: World, k: number, aim: number, straight: boolean): { fire: boolean; armour: boolean } {
  const c = w.cars[k];
  const me = progressOf(c, w.track);
  let front = Infinity;
  let frontD = 0;
  let back = Infinity;
  let close = Infinity;
  for (let j = 0; j < w.cars.length; j++) {
    const o = w.cars[j];
    if (j === k || o.finished >= 0 || o.tow > 0) continue;
    const g = progressOf(o, w.track) - me;
    if (g > 0 && g < front) {
      front = g;
      frontD = o.d;
    }
    if (g <= 0 && -g < back) back = -g;
    const dx = o.x - c.x;
    const dz = o.z - c.z;
    close = Math.min(close, dx * dx + dz * dz);
  }
  switch (c.item) {
    case OIL: {
      // Expert: something chasing it close behind = wear the oil as armour.
      if (aim >= 2 && c.armour === 0) {
        for (const s of w.shots) {
          if (s.target !== k || (s.kind !== 'missile' && s.kind !== 'drone')) continue;
          const dx = s.x - c.x;
          const dz = s.z - c.z;
          if (dx * dx + dz * dz < 40 * 40) return { fire: true, armour: true };
        }
      }
      return { fire: back < 18, armour: false };
    }
    case MISSILE:
      return { fire: front < 85, armour: false };
    case BALL:
      return { fire: front < 25 && Math.abs(frontD - c.d) < 2.5, armour: false };
    case TURBO:
      return { fire: straight, armour: false };
    case HOOK:
      return { fire: front < 55, armour: false };
    case CRUSHER:
      return { fire: close < 12 * 12, armour: false };
    default:
      // Scrambler any time; Drone, EMP and Girder only with someone ahead.
      return { fire: c.item === 5 || front < Infinity, armour: false };
  }
}

/** What computer car k presses this step. */
export function botInput(w: World, k: number, brain: Brain): Input {
  const c = w.cars[k];
  const T = w.track;
  const L = brain.level;
  if (c.out) return NEUTRAL_INPUT;
  // A false start: the throttle goes down in the last moments of the countdown, and the engine stalls at GO.
  if (w.step < COUNTDOWN_STEPS) return brain.early && w.step >= COUNTDOWN_STEPS - 12 ? { ...NEUTRAL_INPUT, throttle: 1 } : NEUTRAL_INPUT;
  if (w.step < COUNTDOWN_STEPS + brain.launch || c.tow > 0) return NEUTRAL_INPUT;

  // Rubber-banding by distance to the nearest person (Chief's guided go: wait for them).
  const gap = gapToPerson(w, k);
  let share = rubberBand(brain.skill, L, gap);
  if (w.guide && gap !== null && gap > 4) share = Math.min(share, 0.42);
  const behind = gap !== null && gap < -RUBBER_BEHIND;

  // The racing line, plus this driver's own lane (cars spread out a little).
  const line = racingLine(T);
  const look = ahead(T, c.seg, 5 + Math.abs(c.speed) * 0.45);
  let lane = line[look] + brain.lane * 0.5;

  // Hard and Expert tuck in behind the car ahead to charge a slipstream, then pull out to slingshot past.
  if (L.slip && c.speed > SLIP_MIN_SPEED) {
    const me = progressOf(c, T);
    let best = Infinity;
    let bestD = 0;
    for (let j = 0; j < w.cars.length; j++) {
      const o = w.cars[j];
      if (j === k || o.finished >= 0) continue;
      const g = progressOf(o, T) - me;
      if (g > 2 && g < 16 && g < best) {
        best = g;
        bestD = o.d;
      }
    }
    if (best < Infinity) lane = c.slipCharge >= SLIP_CHARGE_STEPS ? bestD + (bestD > 0 ? -3.2 : 3.2) : bestD;
  }

  // Round anything in the way in the next 40 m.
  for (const o of obstaclesOf(T)) {
    const g = (o.s - c.s + T.length) % T.length;
    if (g > 0 && g < 40 && Math.abs(o.d - lane) < o.half + 2.4) lane = o.d + (lane >= o.d ? 1 : -1) * (o.half + 2.6);
  }
  const width = T.w[c.seg] - 1.2;
  if (lane > width) lane = width;
  else if (lane < -width) lane = -width;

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
  const top = topSpeed(c) * share;
  const want = top * (bend > 0.96 ? 1 : bend > 0.85 ? 0.86 : bend > 0.6 ? 0.7 : 0.55);
  let jumpAhead = false;
  for (let j = c.seg, m = 0; m < 45; m += T.len[j], j = (j + 1) % T.n) if (T.ramp[j] || T.pit[j]) jumpAhead = true;
  let throttle: Input['throttle'] = 1;
  if (!jumpAhead) {
    if (c.speed > want + 3) throttle = -1;
    else if (c.speed > want) throttle = 0;
  }

  // Powerslide long bends (Easy never; more often when behind), let go when the road straightens.
  if (brain.slide === 0) {
    const sharper = L.slideBend > 0 ? L.slideBend + (behind ? 0.1 : 0) : 0;
    if (bend < sharper && c.speed > 15 && steer !== 0 && !jumpAhead) {
      brain.slide = steer;
      brain.slideSteps = 0;
    }
  } else {
    brain.slideSteps++;
    if (bend > 0.95 || brain.slideSteps > 100 || c.speed < 9) brain.slide = 0;
  }

  const straight = bend > 0.97 && !jumpAhead;
  const nitro = L.nitro && c.nitro >= 2 && straight && c.speed > 14;

  // Weapons (none on Chief's guided go): Easy fires blind 1.5 to 3.5 s after it lands; the others wait for a target
  // (anything held 10 s goes anyway).
  let fire = false;
  if (c.item >= 0 && !c.prevFire && !w.guide) {
    const held = w.step - c.itemAt;
    if (L.aim === 0) fire = held >= 45 + ((k * 17) % 60);
    else if (held >= (L.aim === 2 ? 6 : 20)) {
      const shot = aimAt(w, k, L.aim, straight);
      if (shot.armour) return { steer, throttle: -1, slide: false, nitro: false, fire: true };
      fire = shot.fire || held > 300;
    }
  }
  return { steer, throttle, slide: brain.slide !== 0, nitro, fire };
}
