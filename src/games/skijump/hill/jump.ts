/**
 * One jump, with nothing drawn: the original's physics (phys/) driven by what a pupil does (hold, let go, tilt, land). The
 * screen (stage.ts), the rivals' pretend jumps and scripts/skijump-play.mjs all use this same thing.
 */
import { buildHill, type BuiltHill } from './phys/hills';
import { clamp } from './phys/shared';
import { createSimulation, type Simulation } from './phys/sim';
import type { SimEvent, SimState } from './phys/types';
import { hillDefinition, profileFor, type Help, type Hill } from './tour';

export const TILT_MIN = 6;
export const TILT_MAX = 48;
export const ZONE_HALF = 5.5;
const TICKS = 120;

const built = new Map<number, BuiltHill>();
export function builtHill(line: number): BuiltHill {
  let b = built.get(line);
  if (!b) built.set(line, (b = buildHill(hillDefinition(line))));
  return b;
}

export type JumpHill = Pick<Hill, 'line' | 'lift' | 'drift' | 'everyS' | 'warp'>;
export interface JumpResult {
  metres: number;
  outcome: 'perfect' | 'landed' | 'fall';
  /** Share of the flight spent in the steady zone, 0 to 100. */
  steady: number;
  /** Seconds early (-) or late (+) at the edge; null when the jump button was never let go. */
  edge: number | null;
}

export class Jump {
  readonly hill: JumpHill;
  readonly built: BuiltHill;
  readonly sim: Simulation;
  state: SimState;
  /** Where the pupil wants the skis (degrees); the skis swing there. */
  aim = 26;
  holding = false;
  result: JumpResult | null = null;
  done = false;
  /** Seconds as played (the giant hills run the clock faster in the air). */
  playedS = 0;
  private left = 0;
  private pressed: number | null = null;
  private inZone = 0;
  private flown = 0;
  private sum = 0;
  private lastTilt = 0;
  private rate = 0;

  constructor(hill: JumpHill, seed: number, help: Help = {}) {
    this.hill = hill;
    this.built = builtHill(hill.line);
    this.sim = createSimulation({
      hill: this.built.def, profile: profileFor(hill, help), windSeed: seed, tickRateHz: TICKS,
      drift: hill.drift ? { deg: hill.drift, everyS: hill.everyS * hill.warp } : undefined,
    });
    this.state = this.sim.getState();
  }

  get tilt(): number { return (this.state.alphaRad * 180) / Math.PI; }
  get zone(): number { return this.state.styleBandDeg; }
  /** Metres down the hill from the edge, where the skier is now. */
  get metresNow(): number {
    const p = this.built.poly;
    return Math.max(0, p.atX(Math.min(p.xs[p.pointCount - 1] - 0.01, this.state.x)).s - this.edgeS);
  }
  /** The best place to let go: the legs take a moment to push (the original's sweet spot is 2.4 m before the edge). */
  get perfectS(): number { return this.edgeS - 2.4; }
  get edgeS(): number { return this.built.poly.marks.tableEdgeS; }

  hold(on: boolean): void {
    if (this.state.phase === 'inrun' || this.state.takeoffPending) {
      if (this.holding && !on && this.state.trackS > this.edgeS - 12) this.sim.pushCommand(this.sim.tick, { takeoff: true });
      this.sim.pushCommand(this.sim.tick, { crouch: on });
    }
    this.holding = on;
  }

  land(): void {
    if (this.state.phase === 'flight' && !this.state.takeoffPending) this.sim.pushCommand(this.sim.tick, { telemark: true });
  }

  /** The giant hills' faster clock eases in after the edge, so there is time to find the green first. */
  get warpNow(): number { return 1 + (this.hill.warp - 1) * Math.min(1, this.flown / TICKS / 3); }

  /** Seconds as played until the skis touch down, if nothing changes (null: still climbing away from the hill). */
  toGround(): number | null {
    const s = this.state;
    if (s.phase !== 'flight' || s.takeoffPending) return null;
    const poly = this.built.poly;
    const maxX = poly.xs[poly.pointCount - 1] - 0.01;
    const warp = this.warpNow;
    for (let t = 0; t < 2 * warp; t += 0.05 * warp) {
      const x = Math.min(maxX, s.x + s.vx * t);
      if (s.y + s.vy * t + 0.5 * this.fall * t * t <= poly.atX(x).y) return t / warp;
    }
    return null;
  }
  private fall = -3;

  /** Moves on by `dt` seconds as played; gives back what happened. */
  step(dt: number): SimEvent[] {
    if (this.done) return [];
    this.playedS += dt;
    const flying = this.state.phase === 'flight' && !this.state.takeoffPending;
    this.left += dt * TICKS * (flying ? this.warpNow : this.state.phase === 'outrun' ? Math.sqrt(this.hill.warp) : 1);
    const out: SimEvent[] = [];
    while (this.left >= 1) {
      this.left -= 1;
      if (this.state.phase === 'flight') this.steer();
      const vy = this.state.vy;
      this.sim.step(1);
      this.state = this.sim.getState();
      if (this.state.phase === 'flight') {
        this.fall += ((this.state.vy - vy) * TICKS - this.fall) * 0.02;
        this.flown++;
        if (Math.abs(this.tilt - this.zone) <= ZONE_HALF) this.inZone++;
      }
      for (const e of this.sim.drainEvents()) {
        out.push(e);
        if (e.kind === 'takeoff') this.pressed = e.quality > 0 ? e.timingErrorS : null;
        if (e.kind === 'landing') {
          this.result = {
            metres: Math.round(e.distanceM * 10) / 10,
            outcome: e.outcome === 'telemark' ? 'perfect' : e.outcome === 'landed' ? 'landed' : 'fall',
            steady: Math.round((this.inZone / Math.max(1, this.flown)) * 100),
            edge: this.pressed,
          };
        }
        if (e.kind === 'finish') this.done = true;
      }
      if (this.done) break;
    }
    return out;
  }

  /** The skis follow the aim: quick, no overshoot (the original's follow loop, with nothing to learn). */
  private steer(): void {
    const tilt = this.tilt;
    this.rate += ((tilt - this.lastTilt) * TICKS - this.rate) * 0.2;
    this.lastTilt = tilt;
    const err = clamp(this.aim, TILT_MIN, TILT_MAX) - tilt;
    if (Math.abs(err) < 3) this.sum = clamp(this.sum + err / TICKS, -0.6, 0.6);
    this.sim.pushCommand(this.sim.tick, { vOpen: 1, pitch: clamp((err * 5 + this.sum * 12 - this.rate * 0.1) / 45, -1, 1) });
  }
}
