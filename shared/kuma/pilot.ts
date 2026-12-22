/**
 * The computer's Kuma or Tora (docs/KUMA-PLAN.md): it moves with the same body and the same buttons a pupil has, following
 * the steps its stage gives it (build.ts). Every step waits on what is so (a pad is down, someone is on its head), never on
 * what the other animal was meant to do, so it fits in with whatever the pupil does, whenever.
 *
 * It finds its own jumps: before it moves it tries the next moment out with the real physics, and only jumps when a try lands.
 */
import { Ground, P, SIZE, STEP_MS, blank, newBody, type Body, type Mate, type Move, type Moving } from './physics';
import type { Ctx, Step, Who } from './types';

/** A jump that worked when tried: where to steer, when to jump again and when to dash (ms after take-off, -1 never). */
interface Script { x: number; block: number; j2: number; dash: number; t: number }

export interface Pilot {
  /** The stage and step it is on. */
  k: number;
  i: number;
  /** Time on this step, and since anything last came of it. */
  ms: number;
  idle: number;
  ph: number;
  /** Falls on this stage. */
  fails: number;
  /** Out to get every lantern (only when a level is being tested). */
  lamps: boolean;
  script: Script | null;
  /** Time until it next tries things out, and what it settled on: walk on or wait. */
  look: number;
  walk: boolean;
  /** Where it last got anywhere, and how long ago. */
  lx: number;
  still: number;
}

export const newPilot = (k: number, lamps = false): Pilot => ({ k, i: 0, ms: 0, idle: 0, ph: 0, fails: 0, lamps, script: null, look: 0, walk: false, lx: 0, still: 0 });

/** The computer thinks in slices of this long: two steps of the solver. */
export const THINK_MS = STEP_MS * 2;
const LOOK_MS = 50;
const LOOK_AGAIN_MS = 180;
const NOBODY = (): void => {};
const clamp = (v: number, a: number) => Math.max(-a, Math.min(a, v));

/** Pushes towards a spot, easing off to stop on it. */
function steer(b: Body, x: number, ice: boolean): number {
  const d = x - b.x;
  if (Math.abs(d) < 2) return 0;
  if (!ice) return clamp(d / 14, 1);
  // On ice: brake in time.
  const stop = (b.vx * b.vx) / (2 * P.iceOff);
  return Math.sign(d) === Math.sign(b.vx) && stop > Math.abs(d) - 10 ? -Math.sign(d) * 0.4 : clamp(d / 40, 0.7);
}

class Try {
  private m: Moving;
  private r = blank();
  constructor(private g: Ground, real: Moving, private who: Who, private mate: Mate, private kill: number) {
    this.m = { t: real.t, acts: real.acts, crumbles: real.crumbles, crates: real.crates };
  }

  aim(s: Script, t: number): number {
    if (s.block < 0) return s.x;
    this.m.t = t;
    const r = this.g.rect(this.m, s.block, t);
    return (r.x0 + r.x1) / 2;
  }

  /** What to press in the air. */
  air(b: Body, s: Script, t: number): Move {
    const d = this.aim(s, t) - b.x;
    const dash = s.dash >= 0 && s.t >= s.dash && s.t < s.dash + THINK_MS;
    return { x: Math.abs(d) < 3 ? 0 : dash ? Math.sign(d) : clamp(d / 16, 1), jump: s.j2 >= 0 && s.t >= s.j2 && s.t < s.j2 + THINK_MS, power: dash };
  }

  private run(b: Body, t0: number, ms: number, press: (b: Body, t: number, n: number) => Move, stop: (b: Body, t: number) => boolean): number {
    const m: Moving = { ...this.m, t: t0, crates: this.m.crates.map((c) => [...c] as [number, number, number]) };
    let t = t0;
    for (let n = 0; t < t0 + ms; n++) {
      const mv = press(b, t, n);
      for (let q = 0; q < 2; q++) {
        t += STEP_MS;
        m.t = t;
        this.g.step(m, b, this.who, mv, STEP_MS, t, this.kill, this.mate, NOBODY);
        mv.jump = mv.power = false;
      }
      if (b.gone || stop(b, t)) break;
    }
    return t;
  }

  /** Tries a jump. The body where it lands (alive a moment later too), or null. */
  leap(from: Body, t0: number, s: Script): Body | null {
    const b = { ...from };
    const go = { ...s, t: 0 };
    const takeOff = b.ground || b.ride || b.coyote > 0;
    const t = this.run(b, t0, 2600, (now, at, n) => {
      const mv = this.air(now, go, at);
      go.t += THINK_MS;
      if (n === 0 && takeOff) mv.jump = true;
      return mv;
    }, (now) => now.ground || (now.ride && go.t > 120));
    if (b.gone || !(b.ground || b.ride)) return null;
    const land = { ...b };
    this.run(b, t, 160, (now, at) => ({ x: s.block >= 0 ? clamp((this.aim(s, at) - now.x) / 16, 1) : clamp((s.x - now.x) / 16, 1), jump: false, power: false }), () => false);
    return b.gone || b.y < land.y - 40 ? null : land;
  }

  /** Is there a step ahead one jump gets over? 'wall': too high. */
  ahead(b: Body, dir: number, t: number): 'step' | 'wall' | null {
    if (!b.ground || !dir) return null;
    const half = SIZE[this.who].w / 2;
    let top = -Infinity;
    this.m.t = t;
    for (const i of this.g.near(b.x)) {
      const k = this.g.l.blocks[i];
      if (k.thin) continue;
      const r = this.g.rect(this.m, i, t);
      void this.r;
      if (!r.there || r.y1 <= b.y + 4 || r.y0 >= b.y + SIZE[this.who].h - 4) continue;
      const gap = dir > 0 ? r.x0 - (b.x + half) : b.x - half - r.x1;
      if (gap > -6 && gap < 5) top = Math.max(top, r.y1);
    }
    if (top === -Infinity) return null;
    return top - b.y < (this.who === 0 ? 78 : 130) ? 'step' : 'wall';
  }

  walking(b: Body, x: number, t: number): Move {
    const ice = b.ground && b.block >= 0 && !!this.g.l.blocks[b.block].ice;
    const mv = { x: steer(b, x, ice), jump: false, power: false };
    if (this.ahead(b, Math.sign(mv.x), t) === 'step') mv.jump = true;
    return mv;
  }

  /** Walks on for a while. How it ends: fine, over an edge, or caught by something. */
  stroll(from: Body, t0: number, x: number, ms: number): 'fine' | 'fell' | 'hit' {
    const b = { ...from };
    let floor = b.y;
    this.run(b, t0, ms + 1300, (now, at) => this.walking(now, x, at), (now, at) => {
      if (now.ground) floor = now.y;
      return at > t0 + ms && (now.ground || now.ride);
    });
    if (!b.gone && (b.ground || b.ride)) return 'fine';
    return b.gone && b.y > floor - 70 ? 'hit' : 'fell';
  }
  /** Is it safe to stand here for a bit? */
  rest(from: Body, t0: number, ms: number): boolean {
    const b = { ...from };
    this.run(b, t0, ms, () => ({ x: 0, jump: false, power: false }), () => false);
    return !b.gone;
  }
}

const J2 = [-1, 330, 480] as const;
const J2_FINE = [-1, 200, 330, 430, 520, 620] as const;
const DASH = [-1, 260, 520] as const;

function scripts(who: Who, fine: boolean): { j2: number; dash: number }[] {
  if (who === 0) return [{ j2: -1, dash: -1 }];
  return DASH.flatMap((dash) => (fine ? J2_FINE : J2).map((j2) => ({ j2, dash })));
}
const SCRIPTS = [[scripts(0, false), scripts(0, true)], [scripts(1, false), scripts(1, true)]];

/** One look at things: what to press for the next THINK_MS. */
export function think(g: Ground, m: Moving, p: Pilot, b: Body, who: Who, c: Ctx, mate: Mate, kill: number): Move {
  const none: Move = { x: 0, jump: false, power: false };
  const stage = g.l.stages[p.k];
  if (!stage) return none;
  const t = m.t;
  const tr = new Try(g, m, who, mate, kill);
  p.ms += THINK_MS;
  p.look -= THINK_MS;
  if (Math.abs(b.x - p.lx) > 20) {
    p.lx = b.x;
    p.still = 0;
  } else p.still += THINK_MS;

  if (p.script) {
    if ((b.ground || b.ride) && p.script.t > 120) p.script = null;
    else {
      const mv = tr.air(b, p.script, t);
      p.script.t += THINK_MS;
      return mv;
    }
  }
  const steps = stage.plan[who];
  const next = () => {
    p.i++;
    p.ms = p.ph = p.look = p.still = 0;
  };
  for (let tries = 0; tries <= steps.length; tries++) {
    if (p.i >= steps.length) p.i = 0;
    const s = steps[p.i];
    if ((s.lamp !== undefined && !p.lamps) || s.skip?.(c)) {
      next();
      continue;
    }
    if (s.if && !s.if(c)) {
      p.idle += THINK_MS;
      return none;
    }
    if (s.do === 'again') {
      p.i = -1;
      next();
      return none;
    }
    const said = act(s);
    if (said === 'done') {
      next();
      continue;
    }
    // A long wait for nothing: from the top, in case something was missed.
    if (s.do === 'stay' && p.ms > 12_000) {
      p.i = -1;
      next();
      return said.mv;
    }
    if (said.wait) p.idle += THINK_MS;
    else p.idle = 0;
    return said.mv;
  }
  return none;

  function leap(x: number, block: number, fine: boolean, good: (b: Body) => boolean): Move | null {
    for (const o of SCRIPTS[who][fine ? 1 : 0]) {
      const s: Script = { x, block, ...o, t: 0 };
      const land = tr.leap(b, t, s);
      if (!land || !good(land)) continue;
      p.script = s;
      const mv = tr.air(b, s, t);
      s.t = THINK_MS;
      if (b.ground || b.ride || b.coyote > 0) mv.jump = true;
      return mv;
    }
    return null;
  }

  /** Walks to a spot, over gaps and steps, and round what falls. */
  function walkTo(x: number, look = 420): { mv: Move; wait: boolean } {
    if (b.ride) return { mv: { x: Math.sign(x - b.x), jump: true, power: false }, wait: false };
    if (!b.ground) return { mv: { ...none, x: clamp((x - b.x) / 16, 1) }, wait: false };
    const dir = Math.sign(x - b.x);
    if (p.look <= 0) {
      p.look = LOOK_MS;
      const ice = b.block >= 0 && !!g.l.blocks[b.block].ice;
      const ends = tr.stroll(b, t, x, ice ? 900 : look);
      const wall = tr.ahead(b, dir, t) === 'wall';
      p.walk = ends === 'fine' && !wall;
      if (!p.walk) {
        const waitable = ends === 'hit' && tr.rest(b, t, 700);
        if (!waitable || p.still > 2500) {
          for (const far of [130, 190, 260, 340, 430, 520]) {
            const to = b.x + dir * Math.min(far, Math.max(60, Math.abs(x - b.x)));
            const mv = leap(to, -1, false, (at) => (at.x - b.x) * dir > 34 && (wall ? at.y > b.y + 10 : at.y > b.y - 60) && !at.ride);
            if (mv) return { mv, wait: false };
          }
          p.look = LOOK_AGAIN_MS;
        }
      }
    }
    if (p.walk) return { mv: tr.walking(b, x, t), wait: false };
    // Stop short; step back if even standing here is a bad idea.
    if (!tr.rest(b, t, 350)) return { mv: { ...none, x: -dir }, wait: true };
    return { mv: { ...none, x: Math.abs(b.vx) > 30 ? -Math.sign(b.vx) * 0.3 : 0 }, wait: true };
  }

  function act(s: Step): 'done' | { mv: Move; wait: boolean } {
    switch (s.do) {
      case 'go': {
        const d = Math.abs(s.x - b.x);
        if (b.ground && d < (s.r ?? 22)) return 'done';
        if (p.still > 3500 && b.ground) return 'done';
        return walkTo(s.x, s.look);
      }
      case 'stay': {
        if (s.until(c)) return 'done';
        if (s.x !== undefined && !b.ride && Math.abs(s.x - b.x) > 12) return { mv: walkTo(s.x).mv, wait: true };
        // Out from under anything falling.
        if (b.ground && p.look <= 0) {
          p.look = LOOK_MS;
          p.walk = tr.rest(b, t, 400);
        }
        return { mv: none, wait: true };
      }
      case 'ride': {
        if (b.ride) return 'done';
        const d = mate.x - b.x;
        if (!b.ground) return { mv: { ...none, x: clamp(d / 14, 1) }, wait: false };
        // Up on a ledge: down first, to one side of Kuma.
        if (!mate.out && b.y > mate.y + 60) return walkTo(Math.abs(d) < 60 ? mate.x - 130 : mate.x);
        if (mate.out || mate.y > b.y + 60 || !c.mate.ground) return { mv: none, wait: true };
        if (Math.abs(d) < 14) return { mv: { ...none, jump: true }, wait: false };
        return walkTo(mate.x);
      }
      case 'jump': {
        const block = typeof s.to === 'number' ? s.to : -1;
        const x = typeof s.to === 'number' ? tr.aim({ x: 0, block, j2: -1, dash: -1, t: 0 }, t) : s.to[0];
        const tol = s.tol ?? 28;
        const good = (at: Body) => at.ground && (block >= 0 ? at.block === block : Math.abs(at.x - x) < tol && Math.abs(at.y - (s.to as [number, number])[1]) < 6);
        if (b.ground && good(b)) return 'done';
        // A lantern isn't worth keeping a friend waiting for.
        if (s.lamp !== undefined && p.ms > 9000 && !b.ride) return 'done';
        if (p.look <= 0) {
          p.look = LOOK_MS;
          const mv = leap(x, block, true, good);
          if (mv) return { mv, wait: false };
          p.look = b.ground && Math.abs(b.vx) < 5 ? 100 : LOOK_MS;
        }
        if (b.ride) {
          if (p.ms > 7000) {
            // Nothing works from up here: hop off and start again.
            p.i = -1;
            next();
            return { mv: { x: -1, jump: true, power: false }, wait: false };
          }
          return { mv: none, wait: true };
        }
        if (!b.ground) return { mv: { ...none, x: clamp((x - b.x) / 16, 1) }, wait: false };
        // Try from somewhere else: nearer, then a bit to each side.
        const off = [0, -90, 90, -150, 150, -220][p.ph % 6];
        if (Math.abs(x + off - b.x) < 8 || p.still > 900) {
          p.ph++;
          p.still = 0;
        }
        const w = p.look;
        p.look = 0;
        const ends = tr.stroll(b, t, x + off, 300);
        p.look = w;
        return ends === 'fine' ? { mv: tr.walking(b, x + off, t), wait: false } : { mv: none, wait: true };
      }
      case 'stomp': {
        if (s.until(c)) return 'done';
        if (!b.ground) return { mv: { x: clamp((s.x - b.x) / 14, 1), jump: false, power: !b.stomp && b.vy < 60 }, wait: false };
        if (Math.abs(s.x - b.x) > 12) return walkTo(s.x);
        return { mv: { ...none, jump: p.ms > 250 }, wait: false };
      }
      case 'again':
        return 'done';
      case 'push': {
        const at = c.crate(s.crate);
        if (at >= s.to) return 'done';
        if (b.x > at - 50) return walkTo(at - 100);
        if (b.x < at - 100) return walkTo(at - 80);
        if (!b.ground) return { mv: none, wait: false };
        if (p.still > 3000) {
          p.still = 0;
          return { mv: { x: -1, jump: true, power: false }, wait: false };
        }
        return { mv: { ...none, x: at + 8 > s.to ? 0.4 : 1 }, wait: false };
      }
    }
  }
}

export const freshBody = newBody;
