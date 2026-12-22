// Games Hub: the pretend pupils of scripts/tornado-play.mjs.
import { BIG_STARS, points } from "./run";
import { MEGA_SECONDS, SECOND_WIND, StormSim } from "./storm";
import { noUpgrades, type Levels } from "../lab";
import { STORMS, goalText } from "../season";
import type { PlainBatch, PlainBatches, Shape } from "../world/parts";

export { STORMS, goalText };

/** Half sizes as the drawn shapes have them (world/shapes.ts). */
const HALF: Partial<Record<Shape, [number, number, number]>> = { sedan: [0.92, 0.72, 2.2], pickup: [0.98, 0.92, 2.6], tractor: [1, 1.3, 1.8], bale: [0.74, 0.74, 0.65] };
const SHAPES: Shape[] = ["siding", "shingle", "metal", "brick", "concrete", "wood", "paint", "window", "windowLit", "gable", "gableWood", "gableMetal", "cyl", "pipe", "cone", "dome", "sedan", "pickup", "tractor", "bale", "tree", "pine", "bush"];

class Numbers implements PlainBatch {
  matrices = new Float32Array(16 * 256);
  dirty = false;
  private count = 0;
  readonly half: [number, number, number];
  constructor(readonly name: Shape) {
    this.half = HALF[name] ?? [0.5, 0.5, 0.5];
  }
  add() {
    if ((this.count + 1) * 16 > this.matrices.length) {
      const next = new Float32Array(this.matrices.length * 2);
      next.set(this.matrices);
      this.matrices = next;
    }
    return this.count++;
  }
  clear() {
    this.count = 0;
  }
  finish() {}
}

interface Pupil {
  /** Seconds between looking where to go, how far off they steer (radians), how hard they push. */
  look: number;
  wobble: number;
  push: number;
  /** Seconds before they notice the Surge is ready (0: never). */
  surge: number;
  maths: boolean;
  lab: number;
}
export const PUPILS: Record<string, Pupil> = {
  little: { look: 3, wobble: 1.5, push: 0.75, surge: 0, maths: false, lab: 0 },
  steady: { look: 1.5, wobble: 0.7, push: 0.9, surge: 5, maths: false, lab: 0 },
  keen: { look: 1.2, wobble: 0.55, push: 0.95, surge: 3, maths: true, lab: 0.5 },
  ace: { look: 0.6, wobble: 0.25, push: 1, surge: 1, maths: true, lab: 1 },
};

let sim: StormSim | null = null;
const world = () => (sim ??= new StormSim(Object.fromEntries(SHAPES.map((s) => [s, new Numbers(s)])) as unknown as PlainBatches));

/** The upgrades a pupil has by this storm. */
function labAt(share: number, i: number): Levels {
  const l = noUpgrades();
  const n = Math.floor(share * i * 0.8);
  const keys = Object.keys(l) as (keyof Levels)[];
  for (let k = 0; k < n; k++) l[keys[k % 6]] = Math.min(5, l[keys[k % 6]] + 1);
  return l;
}

function seeded(seed: number) {
  let a = seed * 7919 + 13;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play(name: string, i: number | null, seed: number, losses: number) {
  const pupil = PUPILS[name];
  const random = seeded(seed);
  const old = Math.random;
  Math.random = random;
  try {
    const s = world();
    const storm = i === null ? null : STORMS[i];
    const place = storm?.place ?? "town";
    s.load(place, storm);
    s.begin(place, storm, storm ? labAt(pupil.lab, storm.i) : null, losses);
    const run = s.run!;
    let turn = 0;
    let angle = 0;
    let ready = 0;
    let mega = !!storm && pupil.maths;
    let wind = !!storm && pupil.maths;
    let at = 0;
    let peak = 0;
    const dt = 1 / 30;
    for (;;) {
      turn -= dt;
      if (turn <= 0) {
        turn = pupil.look * (0.6 + random() * 0.8);
        s.guide.update(0);
        const t = s.guide.target;
        const { x, z } = s.tornado.shape;
        angle = (t ? Math.atan2(t.x - x, t.z - z) : Math.atan2(-x, -z)) + (random() - 0.5) * 2 * pupil.wobble;
      }
      s.guide.update(dt);
      const go = s.lean({ x: Math.sin(angle) * pupil.push, z: Math.cos(angle) * pupil.push });
      if (s.tornado.charge >= 1 && pupil.surge && (ready += dt) > pupil.surge) {
        s.tornado.trySurge();
        ready = 0;
      }
      if (mega && run.t > run.left * 1.2) {
        s.tornado.mega = MEGA_SECONDS;
        mega = false;
      }
      s.step(dt, go.x, go.z);
      s.debris.update(dt);
      peak = Math.max(peak, s.tornado.growth);
      const r = run.update(dt);
      if (r.main) at = run.t;
      if (r.over) {
        if (!run.mainDone && wind) {
          run.left = SECOND_WIND;
          wind = false;
          continue;
        }
        break;
      }
    }
    const p = storm ? run.progress(storm.goal) : { have: 0, need: 0 };
    return { ...run.result(), at, have: p.have, need: p.need, ef: Math.min(5, Math.floor(peak * 5.0001)), points: points(s.damage.dollars), things: s.damage.destroyed, fast: run.toEf5, juggle: run.bestJuggle };
  } finally {
    Math.random = old;
  }
}
export const playStorm = play as (name: string, i: number, seed: number, losses: number) => ReturnType<typeof play>;
export function playBig(name: string, seed: number) {
  const r = play(name, null, seed, 0);
  return { ...r, stars: BIG_STARS.filter((n) => r.points >= n).length };
}
/** For the test: every goal can be met by what its place has. */
export function countNames(i: number) {
  const s = world();
  const storm = STORMS[i];
  s.load(storm.place, storm);
  const out = new Map<string, number>();
  for (const x of s.builder.structures) out.set(x.name, (out.get(x.name) ?? 0) + 1);
  return { names: out, pieces: s.builder.pieces.length, structures: s.builder.structures };
}
