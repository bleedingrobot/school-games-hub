/**
 * The page's own guess of "now" (docs/VOLLEY-PLAN.md "Slow wifi"). A picture from the room is already old when it arrives, and my
 * newest moves haven't reached the room yet. So the page takes the newest picture, plays the moves the room hasn't heard,
 * and runs the same rules (shared/volley/engine.ts) up to this moment. My blob answers at once, and the ball bounces off it
 * where I see it. When the next picture disagrees, what is drawn slides across to it instead of jumping.
 */
import { STEP, hold, step, usesBig, type Side, type World } from '../../../shared/volley/engine';
import type { VolleyMove, VolleyView } from '../../../shared/volley/duo';

/** The furthest ahead it guesses (seconds): beyond this the wifi is too slow to be worth guessing. */
const MOST_AHEAD = 0.5;
/** How fast a wrong guess is put right (seconds). */
const SLIDE = 0.09;

interface Press {
  k: number;
  at: number;
  bits: number;
  power?: 1 | 2 | 3 | 4;
}

function worldOf(v: VolleyView): World {
  const blob = (i: 0 | 1): World['blobs'][0] => {
    const [x, y, vx, vy, bits, big, smash, speed, size] = v.a[i];
    return { x, y, vx, vy, bits, jump: 0, big, smash: smash === 1, speed, size };
  };
  const [server, n, touches, last, hits, fire, beach] = v.w;
  return {
    beach, t: v.t, phase: v.ph, left: v.left, ball: { x: v.b[0], y: v.b[1], vx: v.b[2], vy: v.b[3] }, blobs: [blob(0), blob(1)],
    server: server as Side, n, touches, last: last as Side | -1, hits, fire: fire === 1, score: [...v.s], won: v.p[0] as Side | -1, fault: v.p[1] === 1,
  };
}

const POINTS = ['ball', 'me', 'them'] as const;
type Slid = Record<(typeof POINTS)[number], [number, number]>;
const none = (): Slid => ({ ball: [0, 0], me: [0, 0], them: [0, 0] });
const places = (w: World): Slid => ({ ball: [w.ball.x, w.ball.y], me: [w.blobs[0].x, w.blobs[0].y], them: [w.blobs[1].x, w.blobs[1].y] });

export class Guess {
  view: VolleyView | null = null;
  bits = 0;
  private presses: Press[] = [];
  private k = 0;
  /** This page's clock minus the room's, both in seconds, for the picture my newest move is in. */
  private gap: number | null = null;
  private off = none();
  private offAt = 0;

  /** `power` with the same `bits` is a power button. Gives back the message for the room. */
  press(bits: number, now: number, power?: Press['power']): VolleyMove {
    this.bits = bits;
    this.presses.push({ k: ++this.k, at: now, bits, power });
    if (this.presses.length > 200) this.presses.splice(0, 100);
    return power ? [this.k, bits, power] : [this.k, bits];
  }

  /** A new picture from the room. */
  hear(v: VolleyView, now: number) {
    const before = this.view && this.raw(now);
    // A new round: its clock and what it has heard start again.
    if (this.view && v.t < this.view.t - 1) {
      this.presses = [];
      this.gap = null;
    }
    const heard = this.presses.find((p) => p.k === v.k[0]);
    const sample = heard ? heard.at + v.k[1] - v.t : now - v.t;
    this.gap = this.gap === null || Math.abs(sample - this.gap) > 0.25 ? sample : this.gap + (sample - this.gap) * 0.12;
    this.presses = this.presses.filter((p) => p.k >= v.k[0]);
    const same = this.view && this.view.w[1] === v.w[1];
    this.view = v;
    if (!before || !same) {
      this.off = none();
      return;
    }
    const was = places(before);
    const is = places(this.raw(now) as World);
    const fade = this.fade(now);
    for (const p of POINTS) {
      const dx = was[p][0] + this.off[p][0] * fade - is[p][0];
      const dy = was[p][1] + this.off[p][1] * fade - is[p][1];
      this.off[p] = Math.hypot(dx, dy) > 420 ? [0, 0] : [dx, dy];
    }
    this.offAt = now;
  }

  private fade(now: number) {
    return Math.exp(-Math.max(0, now - this.offAt) / SLIDE);
  }

  private raw(now: number): World | null {
    const v = this.view;
    if (!v || this.gap === null) return null;
    const w = worldOf(v);
    const ahead = Math.max(0, Math.min(MOST_AHEAD, now - this.gap - v.t));
    const start = now - ahead;
    const todo = this.presses.filter((p) => p.k > v.k[0]);
    let left = ahead;
    let i = 0;
    while (left > 0) {
      const at = start + (ahead - left);
      for (; i < todo.length && todo[i].at <= at + STEP; i++) {
        hold(w.blobs[0], todo[i].bits);
        if (todo[i].power === 1) w.blobs[0].smash = true;
        else if (todo[i].power === 2 && w.blobs[0].big <= 0) usesBig(w.blobs[0]);
      }
      step(w, Math.min(STEP, left));
      left -= STEP;
    }
    return w;
  }

  /** The world as it is (very probably) now, with old mistakes sliding away. */
  now(now: number): World | null {
    const w = this.raw(now);
    if (!w) return null;
    const fade = this.fade(now);
    w.ball.x += this.off.ball[0] * fade;
    w.ball.y += this.off.ball[1] * fade;
    w.blobs[0].x += this.off.me[0] * fade;
    w.blobs[0].y += this.off.me[1] * fade;
    w.blobs[1].x += this.off.them[0] * fade;
    w.blobs[1].y += this.off.them[1] * fade;
    return w;
  }
}
