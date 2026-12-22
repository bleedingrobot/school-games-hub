/** Smash jobs: pull the iron ball back and let go. Knock enough blocks down with the balls you have. */
import { chain, translation, scaling, rotationY } from '../crew/matrix.js';
import { Run } from './run.js';

export const PULL = 1.3; // metres back for the hardest shot
const LIFT = 0.33; // radians up it flies
const SLOWEST = 5.2, FASTEST = 11.5; // metres a second on ordinary ground
const PAD_Y = 0.42;

export class SmashRun extends Run {
  constructor(job, opts = {}) {
    super(job, { crew: 4, ...opts });
    this.builds = job.builds.map(([name, x, z]) => { const at = this.spot(x, z); return this.stand(name, at.x, at.z, 1); });
    this.total = this.builds.reduce((n, b) => n + b.height, 0);
    this.need = Math.ceil(this.total * (job.share - 0.04 * this.ease));
    this.shots = job.shots + Math.ceil(this.ease / 2);
    this.pad = this.spot(0, 2.7);
    this.pull = null; // { x, z, power }: which way and how hard, while the pupil aims
    this.flying = 0; // seconds the ball has been going
    this.giant = false;
    // The crew stands well back to watch.
    this.site.crew.forEach((b, i) => { const at = this.spot(i % 2 ? 2.9 + (i >> 1) * 0.5 : -2.9 - (i >> 1) * 0.5, 1.6); b.x = at.x; b.z = at.z; });
    this.load();
  }

  load() {
    const [size, mass] = this.job.ball ?? [0.3, 7], big = this.giant ? 0.52 : size;
    this.ball = this.site.addPiece({ ...this.pad, y: PAD_Y + big / 2, size: [big, big, big], mass: this.giant ? mass * 3 : mass, look: 'iron' });
    this.ball.held = true;
    this.flying = 0;
  }

  /** Speed the ball leaves with, for a pull of `power` (0 to 1) towards (x, z). Slower on the moon, but just as far. */
  speed({ x, z, power }) {
    const v = (SLOWEST + (FASTEST - SLOWEST) * power) * Math.sqrt(this.site.world.gravity / 13);
    return { x: x * Math.cos(LIFT) * v, y: Math.sin(LIFT) * v, z: z * Math.cos(LIFT) * v };
  }

  /** The pupil's finger is at (x, z) on the ground: the ball goes the other way. */
  aim(x, z) {
    const dx = this.pad.x - x, dz = this.pad.z - z, l = Math.hypot(dx, dz);
    this.pull = l < 0.15 || this.flying ? null : { x: dx / l, z: dz / l, power: Math.min(1, l / PULL) };
    if (this.ball.held) {
      const k = this.pull ? this.pull.power * 0.45 : 0;
      this.ball.x = this.pad.x - (this.pull ? this.pull.x * k : 0);
      this.ball.z = this.pad.z - (this.pull ? this.pull.z * k : 0);
    }
  }

  fire(pull = this.pull) {
    this.pull = null;
    if (!pull || this.flying || this.shots <= 0 || this.state !== 'play') return false;
    const { ball } = this, v = this.speed(pull);
    ball.held = false;
    ball.wake();
    [ball.vx, ball.vy, ball.vz] = [v.x, v.y, v.z];
    this.shots--;
    this.flying = 1e-3;
    this.before = this.have;
    this.giant = false;
    this.cue('fire');
    return true;
  }

  tick(seconds) {
    this.have = this.total - this.builds.reduce((n, b) => n + b.height, 0);
    if (!this.flying) return;
    this.flying += seconds;
    // Still moving things? Up to six seconds a ball.
    const busy = this.flying < 1.2 || (this.flying < 6 && this.site.blocks.some((b) => !b.asleep && !b.held && b.motion > 0.35));
    if (busy || this.have >= this.need) return;
    if (this.have - this.before >= 12) this.cue('great', null, `${this.have - this.before} down!`);
    this.site.takeAway(this.ball);
    if (this.shots <= 0) return this.end(false);
    this.load();
  }

  chances() { return `${this.shots} ${this.shots === 1 ? 'ball' : 'balls'}`; }
  bonus() { return this.shots >= this.job.bonus.shots; }
  rescue() { this.shots += 2; this.state = 'play'; this.load(); }
  boost() {
    this.giant = true;
    if (this.ball.held) { this.site.takeAway(this.ball); this.load(); }
  }

  draw(p, s) {
    const { pad } = this;
    p.add(s.disc, chain(translation(pad.x, PAD_Y / 2, pad.z), scaling(0.3, PAD_Y, 0.3)), '#f78154');
    p.add(s.disc, chain(translation(pad.x, PAD_Y - 0.03, pad.z), scaling(0.33, 0.06, 0.33)), '#fff7e6', false);
    const { pull } = this;
    if (!pull) return;
    // Dots along the way it will fly, and an arrow on the ground.
    const v = this.speed(pull), g = this.site.world.gravity;
    for (let i = 1; i < 16; i++) {
      const t = i * 0.05 * Math.sqrt(13 / g), y = this.ball.y + v.y * t - (g * t * t) / 2;
      if (y < 0.03) break;
      p.add(s.ball, chain(translation(this.ball.x + v.x * t, y, this.ball.z + v.z * t), scaling(0.055 - i * 0.002)), pull.power > 0.85 ? '#f78154' : '#ffffff', false);
    }
    p.add(s.cube, chain(translation(pad.x - pull.x * 0.5, 0.02, pad.z - pull.z * 0.5), rotationY(Math.atan2(pull.x, pull.z)), scaling(0.08, 0.02, pull.power * PULL)), '#f2c14e', false);
  }
}
