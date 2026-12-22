/**
 * The springy bike: Pelico Mania's own physics (Bukati, MIT), moved out of the page so a pretend pupil can ride it in a test.
 * Metres, seconds, radians; y points DOWN (the sea is at SEA_Y). One step is always STEP seconds, so the same keys on the
 * same stage always give the same ride: the game, the ghosts and scripts/pelico-play.mjs all rely on that.
 *
 * Changed for the hub: two drive keys (the pelican turns round by itself), one wing key (tap: hop, hold: flap), loops you can
 * ride right round (one side is solid at a time), three helmets instead of an instant wipeout, and jellyfish, wind and
 * speed strips. Nothing here is random and nothing draws: what happened comes out through `World.on`.
 */
import type { Stage } from './stages';

export const STEP = 1 / 60;
const SUBSTEPS = 6;
export const SEA_Y = 6.2;
export const WHEEL_R = 0.68;
const HEAD_R = 0.42;
export const HELMETS = 3;

const P = {
  gravity: 12.6, chassisMass: 2.6, chassisInertia: 2.3, wheelMass: 0.62, wheelBaseHalf: 1.22,
  suspRestY: 0.96, suspMinY: 0.36, springKX: 295, springDampX: 24, springKY: 190, springDampY: 15,
  motorBaseOmega: 14, motorMaxOmega: 20, motorTorqueRate: 18, traction: 19, maxSpeed: 16.8,
  wingThrust: 6.2, wingLift: 10.8, lean: 24, leanSnap: 1.95, maxOmega: 10.5, airDrag: 0.045, rebound: 1.1, pitch: 1.05,
} as const;

export interface Keys { left: boolean; right: boolean; leanL: boolean; leanR: boolean; wing: boolean }
export const noKeys = (): Keys => ({ left: false, right: false, leanL: false, leanR: false, wing: false });

export interface Wheel { x: number; y: number; vx: number; vy: number; omega: number; rot: number; grounded: boolean; nx: number; ny: number; loop: boolean }
export type Status = 'riding' | 'out' | 'won';
export type Ev =
  | { t: 'hop' | 'splash' | 'lift' | 'jelly' | 'strip' | 'turn' | 'allfish' | 'needfish' | 'won' | 'out' }
  | { t: 'fish'; n: number; x: number; y: number }
  | { t: 'crash'; why: 'urchin' | 'head'; x: number; y: number }
  | { t: 'flip'; back: boolean }
  | { t: 'land'; hard: number; high: number };

interface Seg { ax: number; ay: number; tx: number; ty: number; nx: number; ny: number; len: number; kind: 0 | 1 | 2; loop: number; side: 0 | 1 }
const CELL = 4;

/** A stage turned into straight bits, filed by where they are along x. */
export class Track {
  private cells = new Map<number, Seg[]>();
  constructor(readonly stage: Stage) {
    const add = (pts: readonly (readonly [number, number])[], kind: 0 | 1 | 2, loop = -1, cx = 0) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay);
        if (len < 1e-4) continue;
        const tx = (bx - ax) / len, ty = (by - ay) / len;
        const seg: Seg = { ax, ay, tx, ty, nx: ty, ny: -tx, len, kind, loop, side: (ax + bx) / 2 >= cx ? 1 : 0 };
        for (let c = Math.floor((Math.min(ax, bx) - 1) / CELL); c <= Math.floor((Math.max(ax, bx) + 1) / CELL); c++) {
          const list = this.cells.get(c);
          if (list) list.push(seg); else this.cells.set(c, [seg]);
        }
      }
    };
    add(stage.ground, 0);
    for (const d of stage.decks) add(d, 1);
    stage.loops.forEach((l, i) => add(loopPoints(l), 2, i, l[0]));
  }
  near(x: number): readonly Seg[] { return this.cells.get(Math.floor(x / CELL)) ?? []; }
}

/** A loop is [middle x, middle y, radius]: a full ring, its lowest point just under the ground so wheels roll onto it. */
export function loopPoints([cx, cy, r]: readonly [number, number, number]): [number, number][] {
  return Array.from({ length: 49 }, (_, i) => { const a = Math.PI / 2 - (i / 48) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
}

const low = (w: World): number => Math.max(w.rear.y, w.front.y, w.y);
const wheel = (x: number, y: number): Wheel => ({ x, y, vx: 0, vy: 0, omega: 0, rot: 0, grounded: false, nx: 0, ny: -1, loop: false });

export class World {
  x: number; y: number; vx = 0; vy = 0; angle = 0; omega = 0; dir = 1;
  rear: Wheel; front: Wheel;
  head = { x: 0, y: 0 };
  /** 0 to 1: how much of a run-up is built up, and how much flap is left in the wings. */
  momentum = 0; wings = 1;
  time = 0; status: Status = 'riding';
  helmets: number;
  fish: boolean[]; caught = 0;
  flips = 0; crashes = 0; lifts = 0; best = 0;
  airTime = 0; airHigh = 0;
  flapping = false; throttle = false; braking = false; wet = 0;
  /** Seconds left of not being hurt again (after a crash). */
  safeFor = 0;
  /** Super wings from a right answer: they fill twice as fast. */
  superWings = false;
  /** The Fish Rush: nobody runs out of helmets and there is no nest. */
  endless = false;
  on: (e: Ev) => void = () => {};
  readonly track: Track;
  private leanWas = 0; private wingWas = false; private hopWait = 0; private wingHeld = 0;
  private takeY = 0; private takeAngle = 0; private safe = { x: 0, y: 0, dir: 1 }; private steady = 0;
  private solid: (0 | 1 | 2)[];
  private padWait = 0; private nag = 0; private seaWas = false; private fallV = 0;

  constructor(readonly stage: Stage, track?: Track, helmets = HELMETS) {
    this.track = track ?? new Track(stage);
    this.helmets = helmets;
    [this.x, this.y] = stage.start;
    this.rear = wheel(this.x - P.wheelBaseHalf, this.y + P.suspRestY);
    this.front = wheel(this.x + P.wheelBaseHalf, this.y + P.suspRestY);
    this.fish = stage.fish.map(() => false);
    this.solid = stage.loops.map(() => 2);
    this.safe = { x: this.x, y: this.y, dir: 1 };
    this.takeY = this.y;
    this.placeHead();
  }

  get grounded(): boolean { return this.rear.grounded || this.front.grounded; }
  get speed(): number { return Math.hypot(this.vx, this.vy); }

  step(k: Keys): void {
    if (this.status !== 'riding') return;
    const dt = STEP;
    this.time += dt;
    this.hopWait = Math.max(0, this.hopWait - dt);
    this.safeFor = Math.max(0, this.safeFor - dt);
    this.padWait = Math.max(0, this.padWait - dt);
    this.nag = Math.max(0, this.nag - dt);

    // Drive keys: pointing the other way brakes first, then the pelican turns the bike round.
    const want = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    this.throttle = false;
    this.braking = false;
    if (want !== 0) {
      if (want === this.dir) this.throttle = true;
      else if (this.grounded && this.vx * this.dir > 2.6) this.braking = true;
      else { this.turn(); this.throttle = true; }
    } else if (this.grounded && this.speed < 1.4 && Math.abs(this.angle) < 0.5) this.braking = true;

    if (this.throttle) this.momentum = Math.min(1, this.momentum + dt * (this.grounded ? 0.42 : 0.15));
    else this.momentum = Math.max(0, this.momentum - dt * (this.braking ? 1.5 : 0.4));

    // One wing key: a tap hops, holding it flaps.
    if (k.wing && !this.wingWas) this.hop();
    this.wingHeld = k.wing ? this.wingHeld + dt : 0;
    this.wingWas = k.wing;
    this.flapping = k.wing && this.wingHeld > 0.1 && this.wings > 0.02;
    if (this.flapping) {
      this.wings = Math.max(0, this.wings - dt * 0.45);
      this.momentum = Math.min(1, this.momentum + dt * 0.65);
    } else if (!k.wing) this.wings = Math.min(1, this.wings + dt * (this.grounded ? 0.3 : 0.1) * (this.superWings ? 2 : 1));

    const lean = (k.leanR ? 1 : 0) - (k.leanL ? 1 : 0);
    if (lean !== 0 && lean !== this.leanWas) this.omega += lean * P.leanSnap * P.pitch;
    this.leanWas = lean;

    this.loopSides();
    this.fallV = this.vy;
    for (let s = 0; s < SUBSTEPS && this.status === 'riding'; s++) this.sub(dt / SUBSTEPS, lean);
    if (this.status !== 'riding') return;

    if (this.rear.grounded && this.front.grounded && this.y < SEA_Y - 1.5 && Math.abs(this.angle) < 0.75 && !this.rear.loop && !this.nearUrchin(3.5)) {
      this.steady += dt;
      if (this.steady > 0.12) this.safe = { x: this.x, y: this.y, dir: this.dir };
    } else this.steady = 0;

    this.gadgets(dt);
    this.sea(dt);
    this.air(dt);
    this.fishAndNest();
  }

  private turn(): void {
    this.dir *= -1;
    [this.rear, this.front] = [this.front, this.rear];
    this.on({ t: 'turn' });
  }

  private hop(): void {
    if (this.y > SEA_Y - 1.2) { this.lift(); return; }
    if (this.hopWait > 0 || !(this.grounded || this.airTime < 0.16)) return;
    const w = this.rear.grounded ? this.rear : this.front.grounded ? this.front : null;
    const nx = w ? w.nx : 0, ny = w ? Math.min(w.ny, -0.35) : -1;
    const push = 10.2 * P.rebound * (1 + this.momentum * 0.2);
    for (const [b, f] of [[this, 1], [this.rear, 0.95], [this.front, 0.98]] as const) {
      b.vx += nx * push * 0.45;
      b.vy = Math.min(b.vy, 0) + ny * push * f;
    }
    this.hopWait = 0.4;
    this.on({ t: 'hop' });
  }

  /** Which half of each loop is solid: the far one on the way in, the near one once you are over the top. 2: neither (too slow, ride straight through). */
  private loopSides(): void {
    this.stage.loops.forEach(([cx, cy, r], i) => {
      const dx = this.x - cx, dy = this.y - cy, out = Math.abs(dx) > r + 2 || dy < -r - 1.5;
      if (out) { this.solid[i] = 2; return; }
      if (this.solid[i] === 2) {
        // Rolling in along the ground, fast enough to make it round.
        if (dy > r * 0.55 && Math.abs(this.vx) > 9.5 && this.grounded && dx * this.vx < 0 && Math.abs(dx) < 3) this.solid[i] = this.vx > 0 ? 1 : 0;
      } else if (dy < -r * 0.2 && Math.abs(dx) < 2.2) this.solid[i] = this.vx < 0 ? 0 : 1;
      else if (!this.rear.loop && !this.front.loop && dy > r * 0.6 && Math.abs(this.vx) < 4) this.solid[i] = 2;
    });
  }
  /** Is this side of the loop see-through just now? */
  loopOpen(loop: number, side: 0 | 1): boolean { return this.solid[loop] !== side; }

  private sub(dt: number, lean: number): void {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    let fx = 0, fy = P.chassisMass * P.gravity, tq = 0;
    if (this.flapping) {
      const ahead = (this.vx * c + this.vy * s) * this.dir;
      const push = P.wingThrust * Math.max(0, 1 - ahead / P.maxSpeed) * P.chassisMass;
      fx += c * this.dir * push;
      fy += s * this.dir * push - P.wingLift * P.rebound * P.chassisMass;
    }
    // A little steering in the air, so nobody hangs in the wind or lands beside a deck.
    if (this.throttle && !this.grounded && this.vx * this.dir < 7) fx += this.dir * 4.5 * P.chassisMass;
    const onLoop = this.rear.loop || this.front.loop;
    if (lean !== 0) tq += lean * P.lean * P.pitch * P.chassisInertia * (onLoop ? 0.3 : 1);
    else if (!onLoop) {
      const err = this.angle - Math.round(this.angle / (Math.PI * 2)) * Math.PI * 2;
      tq += (-err * 7.5 - this.omega * 2.2) * P.chassisInertia;
    }

    for (const w of [this.rear, this.front]) {
      const isRear = w === this.rear, side = isRear ? -this.dir : this.dir;
      const rx = w.x - this.x, ry = w.y - this.y, lx = rx * c + ry * s, ly = -rx * s + ry * c;
      const rvx = w.vx - (this.vx - this.omega * ry), rvy = w.vy - (this.vy + this.omega * rx);
      const vlx = rvx * c + rvy * s, vly = -rvx * s + rvy * c;
      let kY: number = P.springKY, dampY: number = P.springDampY;
      if (ly < P.suspRestY) {
        const squash = (P.suspRestY - ly) / (P.suspRestY - P.suspMinY);
        if (squash > 0.55) kY *= 1 + (squash - 0.55) * 2.2 * P.rebound;
        if (vly > 0) dampY /= 1.012;
      }
      const flx = -P.springKX * (lx - side * P.wheelBaseHalf) - P.springDampX * vlx;
      const fly = -kY * (ly - P.suspRestY) - dampY * vly;
      const wx = flx * c - fly * s, wy = flx * s + fly * c;
      fx -= wx;
      fy -= wy;
      tq += -lx * fly + 0.12 * flx;

      if (this.braking) w.omega *= Math.max(0, 1 - 26 * dt);
      else if (this.throttle && isRear) {
        const top = (P.motorBaseOmega + (P.motorMaxOmega - P.motorBaseOmega) * this.momentum) * (this.flapping ? 1.15 : 1);
        w.omega += (this.dir * top - w.omega) * Math.min(1, P.motorTorqueRate * dt);
      } else w.omega *= 1 - 0.8 * dt;

      w.vx += (wx / P.wheelMass) * dt;
      w.vy += (wy / P.wheelMass + P.gravity) * dt;
      if (w.loop) { w.vx -= w.nx * 9 * dt; w.vy -= w.ny * 9 * dt; }
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      this.touch(w, isRear, dt);
      w.rot += w.omega * dt;
    }

    this.vx += (fx / P.chassisMass) * dt;
    this.vy += (fy / P.chassisMass) * dt;
    if (onLoop) { const w = this.rear.loop ? this.rear : this.front; this.vx -= w.nx * 7 * dt; this.vy -= w.ny * 7 * dt; }
    const v = this.speed, top = P.maxSpeed * (this.flapping ? 1.15 : 1) + (this.padWait > 0 ? 8 : 0);
    this.vx *= Math.max(0, 1 - (P.airDrag + (v > top ? (v - top) * 0.25 : 0)) * dt);
    this.vy *= Math.max(0, 1 - P.airDrag * dt);
    this.omega = (this.omega + (tq / P.chassisInertia) * dt) * (1 - 1.15 * dt);
    this.omega = Math.max(-P.maxOmega, Math.min(P.maxOmega, this.omega));
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.angle += this.omega * dt;
    this.placeHead();
    this.hazards();
  }

  private placeHead(): void {
    const c = Math.cos(this.angle), s = Math.sin(this.angle), lx = -this.dir * 0.12, ly = -1.28;
    this.head.x = this.x + lx * c - ly * s;
    this.head.y = this.y + lx * s + ly * c;
  }

  private touch(w: Wheel, isRear: boolean, dt: number): void {
    w.grounded = false;
    w.loop = false;
    let deep = 0, nx = 0, ny = -1;
    for (const g of this.track.near(w.x)) {
      if (g.kind === 2 && this.solid[g.loop] !== g.side) continue;
      const at = Math.max(0, Math.min(g.len, (w.x - g.ax) * g.tx + (w.y - g.ay) * g.ty));
      const dx = w.x - g.ax - g.tx * at, dy = w.y - g.ay - g.ty * at, d2 = dx * dx + dy * dy;
      if (d2 >= WHEEL_R * WHEEL_R || d2 < 1e-9) continue;
      let ux: number, uy: number, pen: number;
      if (g.kind === 1) {
        // Decks are one way: up through them, down onto them.
        const above = dx * g.nx + dy * g.ny;
        if (above < 0 || w.vx * g.nx + w.vy * g.ny > 0.8) continue;
        pen = WHEEL_R - above; ux = g.nx; uy = g.ny;
      } else {
        const d = Math.sqrt(d2);
        pen = WHEEL_R - d; ux = dx / d; uy = dy / d;
      }
      if (pen <= 0) continue;
      w.x += ux * pen;
      w.y += uy * pen;
      w.grounded = true;
      if (g.kind === 2) w.loop = true;
      if (pen > deep) { deep = pen; nx = ux; ny = uy; }
    }
    if (!w.grounded) return;
    w.nx = nx;
    w.ny = ny;
    const tx = -ny, ty = nx, vn = w.vx * nx + w.vy * ny;
    if (vn < 0) { w.vx -= nx * vn * 1.02; w.vy -= ny * vn * 1.02; }
    const vt = w.vx * tx + w.vy * ty;
    if (this.braking) {
      const j = -vt * Math.min(1, 22 * dt);
      w.vx += tx * j; w.vy += ty * j;
      this.vx += tx * j * 0.35; this.vy += ty * j * 0.35;
    } else if (isRear && this.throttle) {
      const j = (w.omega * WHEEL_R - vt) * Math.min(1, P.traction * dt);
      w.vx += tx * j; w.vy += ty * j;
      this.vx += tx * j * 0.32; this.vy += ty * j * 0.32;
      // A run-up lifts you off a ramp a little higher.
      const up = -ty * this.dir;
      if (up > 0.18 && Math.abs(vt) > 3.5 && !w.loop) {
        const lift = up * Math.min(12, Math.abs(vt)) * 0.22 * P.rebound * (1 + this.momentum * 0.55) * dt;
        this.vy -= lift;
        w.vy -= lift * 0.7;
      }
    } else {
      w.omega = vt / WHEEL_R;
      w.vx *= 1 - 0.15 * dt;
      w.vy *= 1 - 0.15 * dt;
    }
  }

  private nearUrchin(r: number): boolean { return this.stage.urchins.some(([x, y]) => Math.hypot(this.x - x, this.y - y) < r); }

  private hazards(): void {
    if (this.safeFor <= 0) {
      for (const [ux, uy] of this.stage.urchins) {
        if (Math.abs(ux - this.x) > 4) continue;
        if (Math.hypot(this.x - ux, this.y - uy) < 0.9 || Math.hypot(this.rear.x - ux, this.rear.y - uy) < 0.8 || Math.hypot(this.front.x - ux, this.front.y - uy) < 0.8) {
          this.crash('urchin', ux, uy);
          return;
        }
      }
    }
    const { x: hx, y: hy } = this.head, upX = Math.sin(this.angle), upY = -Math.cos(this.angle);
    for (const g of this.track.near(hx)) {
      if (g.kind === 1 || (g.kind === 2 && this.solid[g.loop] !== g.side)) continue;
      const at = Math.max(0, Math.min(g.len, (hx - g.ax) * g.tx + (hy - g.ay) * g.ty));
      const dx = hx - g.ax - g.tx * at, dy = hy - g.ay - g.ty * at, d = Math.hypot(dx, dy);
      if (d >= HEAD_R || d < 1e-5) continue;
      const nx = dx / d, ny = dy / d, vn = this.vx * nx + this.vy * ny, upright = upX * nx + upY * ny;
      // Landing hard on your helmet is a crash; a small bonk just bounces you the right way up.
      if (upright < -0.35 && vn < -5.5 && this.safeFor <= 0) { this.crash('head', hx, hy); return; }
      this.x += nx * (HEAD_R - d) * 1.1;
      this.y += ny * (HEAD_R - d) * 1.1;
      if (vn < 0) { this.vx -= nx * vn * 1.35; this.vy -= ny * vn * 1.35; }
      if (upright < 0) {
        const err = this.angle - Math.round(this.angle / (Math.PI * 2)) * Math.PI * 2;
        this.omega -= Math.sign(err) * 0.45;
        this.angle -= err * 0.02;
      }
    }
  }

  private crash(why: 'urchin' | 'head', x: number, y: number): void {
    this.crashes++;
    if (!this.endless) this.helmets--;
    this.on({ t: 'crash', why, x, y });
    if (this.helmets <= 0) {
      this.status = 'out';
      this.on({ t: 'out' });
    } else this.back();
  }

  /** Carry on after running out (a right answer): two helmets, back at the last safe spot. */
  revive(): void {
    this.helmets = 2;
    this.status = 'riding';
    this.back();
  }

  /** Back to the last safe spot, with the fish you have. */
  back(): void {
    const { x, y, dir } = this.safe, at = y - 1.2;
    Object.assign(this, { x, y: at, vx: 0, vy: -2.5, angle: 0, omega: 0, dir, momentum: 0, wet: 0, airTime: 0, airHigh: 0 });
    this.rear = { ...wheel(x - dir * P.wheelBaseHalf, at + P.suspRestY), vy: -2.5 };
    this.front = { ...wheel(x + dir * P.wheelBaseHalf, at + P.suspRestY), vy: -2.5 };
    this.takeY = y;
    this.seaWas = false;
    this.safeFor = 1.6;
    this.solid.fill(2);
    this.placeHead();
  }

  private lift(): void { this.lifts++; this.on({ t: 'lift' }); this.back(); }

  private gadgets(dt: number): void {
    const all = [this, this.rear, this.front];
    for (const [jx, jy] of this.stage.jellies) {
      if (Math.abs(jx - this.x) > 4 || this.vy < -6) continue;
      if (all.some((b) => Math.abs(b.x - jx) < 1.7 && b.y - jy > -1.1 && b.y - jy < 0.9)) {
        for (const b of all) b.vy = -17.5;
        this.wings = Math.min(1, this.wings + 0.4);
        this.airTime = Math.max(this.airTime, 0.2);
        this.on({ t: 'jelly' });
      }
    }
    for (const [fx, fy, w, h] of this.stage.winds) {
      if (Math.abs(this.x - fx) > w / 2 || this.y > fy + 1 || this.y < fy - h) continue;
      // Wind pushes hardest low down and holds you up near the top.
      const want = -11 * Math.min(1, (this.y - (fy - h)) / 5);
      for (const b of all) if (b.vy > want) b.vy += Math.max(-34 * dt, (want - b.vy) * 0.2);
    }
    for (const [sx, sy, d] of this.stage.strips) {
      if (this.padWait > 0 || Math.abs(this.x - sx) > 1.6 || Math.abs(this.y - sy) > 2.4 || !this.grounded || this.vx * d < 1) continue;
      for (const b of all) b.vx = d * Math.max(Math.abs(b.vx), 21);
      this.momentum = 1;
      this.padWait = 1.1;
      this.on({ t: 'strip' });
    }
  }

  private sea(dt: number): void {
    const all = [this, this.rear, this.front];
    if (this.x < this.stage.minX) for (const b of all) b.vx += (this.stage.minX - this.x) * 14 * dt;
    else if (this.x > this.stage.maxX) for (const b of all) b.vx -= (this.x - this.stage.maxX) * 14 * dt;
    const deep = low(this);
    if (deep <= SEA_Y) { this.seaWas = false; if (this.grounded) this.wet = 0; return; }
    if (!this.seaWas) { this.seaWas = true; this.on({ t: 'splash' }); }
    this.wet += dt;
    const up = Math.min(4, deep - SEA_Y) * 26 * dt;
    for (const b of all) b.vy -= up;
    this.vx *= 1 - 2.2 * dt;
    this.vy *= 1 - 3.5 * dt;
    this.omega += (-this.angle * 12 - this.omega * 5) * dt;
    if (this.wet > 0.9) this.lift();
  }

  private air(dt: number): void {
    if (!this.grounded && low(this) <= SEA_Y) {
      this.airTime += dt;
      this.airHigh = Math.max(this.airHigh, this.takeY - this.y);
      this.best = Math.max(this.best, this.airHigh);
      const spin = this.angle - this.takeAngle;
      if (Math.abs(spin) >= Math.PI * 1.75) {
        this.takeAngle = this.angle;
        this.flips++;
        this.wings = Math.min(1, this.wings + 0.45);
        this.momentum = Math.min(1, this.momentum + 0.35);
        this.on({ t: 'flip', back: spin * this.dir < 0 });
      }
      return;
    }
    if (this.airTime > 0.3) this.on({ t: 'land', hard: Math.max(0, this.fallV), high: this.airHigh });
    this.airTime = 0;
    this.airHigh = 0;
    this.takeY = Math.max(this.rear.y, this.front.y) - P.suspRestY;
    this.takeAngle = this.angle;
  }

  private fishAndNest(): void {
    const { fish, goal } = this.stage;
    const near = (x: number, y: number, r: number) => Math.hypot(this.x - x, this.y - y) < r + 0.25 || Math.hypot(this.rear.x - x, this.rear.y - y) < r
      || Math.hypot(this.front.x - x, this.front.y - y) < r || Math.hypot(this.head.x - x, this.head.y - y) < r + 0.1;
    for (let i = 0; i < fish.length; i++) {
      if (this.fish[i] || Math.abs(fish[i][0] - this.x) > 5 || !near(fish[i][0], fish[i][1], 1.85)) continue;
      this.fish[i] = true;
      this.caught++;
      this.wings = Math.min(1, this.wings + 0.35);
      this.on({ t: 'fish', n: this.caught, x: fish[i][0], y: fish[i][1] });
      if (this.caught === fish.length && !this.endless) this.on({ t: 'allfish' });
    }
    if (this.endless || !near(goal[0], goal[1], 1.95)) return;
    if (this.caught >= fish.length) { this.status = 'won'; this.on({ t: 'won' }); }
    else if (this.nag <= 0) { this.nag = 3; this.on({ t: 'needfish' }); }
  }
}
