/** Crane jobs and Sky High: a slab swings on the hook. Tap to let it go. Stack it straight, or lose one of your chances. */
import { chain, translation, scaling, rotationY } from '../crew/matrix.js';
import { Run } from './run.js';

const SLAB = [0.78, 0.24, 0.56];
const OVER = 0.95; // metres the hook hangs over the top
const PERFECT = 0.05; // metres off the middle that still counts as perfect

export class CraneRun extends Run {
  /** `job.endless`: Sky High, where it only ends when the chances are gone. */
  constructor(job, opts = {}) {
    super(job, { crew: 3, ...opts });
    this.need = job.endless ? Infinity : job.need;
    this.lives = 3 + Math.ceil(this.ease / 2);
    this.at = this.spot(0, 0);
    this.stack = []; // slabs that landed, bottom first
    this.t = 0;
    this.drops = 0;
    this.perfect = 0;
    this.row = 0; // perfect ones one after another
    this.slow = 0;
    this.falling = null;
    this.high = 0;
    this.site.crew.forEach((b, i) => { const p = this.spot([-1.9, 1.9, -2.5][i % 3], [0.9, 0.7, -0.4][i % 3]); b.x = p.x; b.z = p.z; });
    const base = this.slab(SLAB[1] / 2, 0);
    base.asleep = true;
    this.stack.push(base);
    this.hang();
    this.have = 0;
  }

  /** A slab at height y, `off` metres to the right of the middle. */
  slab(y, off) {
    const p = this.along(off);
    const b = this.site.addPiece({ ...p, y, turn: this.view.yaw, size: [this.wide(), SLAB[1], SLAB[2]], mass: 2, tint: this.drops });
    b.built = true; // held a little steadier, like the crew's own builds
    return b;
  }
  /** In Sky High the slabs get narrower as the tower grows, so everyone's tower ends somewhere. */
  wide() { return this.job.endless ? Math.max(0.26, SLAB[0] * 0.965 ** this.drops) : SLAB[0]; }
  along(off) { const r = this.spot(off, 0); return { x: r.x, z: r.z }; }
  offOf(b) { const { yaw } = this.view; return b.x * Math.cos(yaw) - b.z * Math.sin(yaw); }

  get top() { return (this.stack.length ? this.stack.at(-1).y + SLAB[1] / 2 : 0); }

  /** How far out and how quick the hook swings: more as the tower grows. */
  swing() {
    const n = this.stack.length, { wind = 0 } = this.job;
    return { wide: 0.95 + 0.4 * Math.min(1, n / 26), rate: (1.55 + (this.job.endless ? 0.06 : 0.045) * n + wind * 0.25) * (1 - this.ease * 0.06) * (this.slow > 0 ? 0.5 : 1), gust: wind * 0.16 * Math.sin(this.time * 0.9) };
  }

  hang() {
    this.drops++;
    this.hung = this.slab(this.top + OVER, 0);
    this.hung.held = true;
    this.ready = 0.25;
  }

  tap() { return this.drop(); }

  drop() {
    if (!this.hung || this.ready > 0 || this.state !== 'play') return false;
    const b = this.hung;
    this.hung = null;
    b.held = false;
    b.stop();
    b.wake();
    b.vy = -1.2;
    this.falling = { b, t: 0, want: this.top + SLAB[1] / 2 };
    if (this.slow > 0) this.slow--;
    this.cue('drop', b);
    return true;
  }

  tick(seconds) {
    const { wide, rate, gust } = this.swing();
    this.t += seconds * rate;
    this.ready -= seconds;
    if (this.hung) {
      const p = this.along(Math.sin(this.t) * wide + gust);
      [this.hung.x, this.hung.z] = [p.x, p.z];
      this.hung.y += (this.top + OVER - this.hung.y) * Math.min(1, seconds * 6);
    }
    this.look += (Math.max(0.6, this.top + 0.1) - this.look) * Math.min(1, seconds * 3);
    if (this.falling) this.settle(seconds);
    // Did it lean too far? Everything from the lowest one that slipped is lost.
    const slipped = this.stack.findIndex((b, i) => i > 0 && b.y - this.stack[i - 1].y < SLAB[1] * 0.6);
    if (slipped > 0) {
      const gone = this.stack.splice(slipped);
      for (const b of gone) { b.built = false; b.lostAt = this.time; }
      // One topple costs one heart, however many come down with it.
      if (this.time > (this.safe ?? 0)) { this.cue('crash', gone[0], 'Timber!'); this.miss(); }
      this.safe = this.time + 2.5;
    }
    for (const b of [...this.site.blocks]) if (b.lostAt !== undefined && this.time - b.lostAt > 2.5) this.site.takeAway(b);
    this.have = this.stack.length - 1;
    this.high = Math.max(this.high, this.have);
  }

  settle(seconds) {
    const f = this.falling, { b } = f, under = this.stack.at(-1);
    f.t += seconds;
    const down = b.y < f.want - 0.15, level = Math.abs(b.y - f.want) < 0.05 && Math.abs(b.r[4]) > 0.985;
    if (!down && !(level && b.motion < 0.45) && f.t < 2.2) return;
    this.falling = null;
    if (down || !level) {
      b.built = false;
      b.lostAt = this.time;
      this.row = 0;
      this.cue('miss', b, 'Missed!');
      this.miss();
    } else {
      const off = this.offOf(b) - this.offOf(under);
      if (Math.abs(off) < PERFECT) {
        // Right on: it clicks into line and stops dead.
        const p = this.along(this.offOf(under));
        [b.x, b.z] = [p.x, p.z];
        b.setTurn(Math.cos(this.view.yaw / 2), 0, Math.sin(this.view.yaw / 2), 0);
        b.stop();
        this.perfect++;
        this.row++;
        this.cue('perfect', b, this.row > 1 ? `Perfect ×${this.row}!` : 'Perfect!');
      } else { this.row = 0; this.cue('laid', b); }
      this.stack.push(b);
      // The mortar sets: only the top four can still topple, so a tall tower is down to a steady hand.
      const set = this.stack.at(-5);
      if (set?.moves) { set.stop(); set.setMass(0); set.asleep = false; }
      this.hand++;
    }
    if (this.state === 'play') this.hang();
  }

  miss() {
    this.lives--;
    this.misses++;
    if (this.lives <= 0) this.end(false);
  }

  bonus() { return this.job.bonus.perfect ? this.perfect >= this.job.bonus.perfect : super.bonus(); }
  chances() { return '❤'.repeat(Math.max(0, this.lives)); }
  rescue() { this.lives = 2; this.state = 'play'; if (!this.hung && !this.falling) this.hang(); }
  boost() { this.slow = 6; } // the next six swing at half the speed

  draw(p, s) {
    const { yaw } = this.view, y = this.top + 2.6, post = this.spot(-2.3, -0.9);
    const arm = chain(translation(this.at.x, y, this.at.z), rotationY(yaw));
    p.add(s.cube, chain(arm, scaling(3.6, 0.09, 0.09)), '#f2c14e');
    p.add(s.pill, chain(translation(post.x, 0, post.z), scaling(0.16, y + 0.1, 0.16)), '#f2c14e');
    p.add(s.cube, chain(translation((post.x + this.along(-1.8).x) / 2, y, (post.z + this.along(-1.8).z) / 2), rotationY(yaw + Math.atan2(0.5, 0.9)), scaling(1.1, 0.08, 0.08)), '#d8a53a');
    const b = this.hung;
    if (!b) return;
    const long = y - b.y - SLAB[1] / 2;
    p.add(s.pill, chain(translation(b.x, b.y + SLAB[1] / 2, b.z), scaling(0.025, long, 0.025)), '#4b5068', false);
    p.add(s.ball, chain(translation(b.x, b.y + SLAB[1] / 2 + 0.05, b.z), scaling(0.06)), '#4b5068');
  }
}
