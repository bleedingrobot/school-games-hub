/** Build jobs: help the crew finish everything before the clock runs out. Domino jobs: fill the gaps, then push. */
import { Run } from './run.js';

export class BuildRun extends Run {
  constructor(job, opts = {}) {
    super(job, { ...opts, stock: true, work: true });
    this.builds = job.builds.map(([name, x, z, part = 0]) => { const at = this.spot(x, z); return this.stand(name, at.x, at.z, part); });
    this.start = this.builds.reduce((n, b) => n + b.height, 0);
    this.need = this.builds.reduce((n, b) => n + b.plan.blocks.length, 0);
    this.have = this.start;
  }
  tick() {
    // A build with a gap nobody can reach any more counts as whole once it says it's done.
    this.have = this.builds.reduce((n, b) => n + (b.done ? b.plan.blocks.length : b.height), 0);
  }
  boost() { super.boost(); this.site.hurry = 2.4; }
  boostEnds() { this.site.hurry = 1; }
}

export class DominoRun extends Run {
  constructor(job, opts = {}) {
    super(job, { crew: 3, ...opts, stock: true, work: true });
    this.builds = job.builds.map(([name, x, z, gaps]) => {
      const at = this.spot(x, z), every = Math.max(2, Math.round(1 / gaps));
      return this.stand(name, at.x, at.z, 1, (i) => i % every === every - 1);
    });
    this.need = this.builds.reduce((n, b) => n + b.plan.blocks.length, 0);
    this.pushed = 0;
    this.site.onEvent = (what) => { if (what === 'toppled') this.next(); };
  }
  tick() {
    this.have = Math.min(this.need - 1, this.builds.reduce((n, b) => n + b.height, 0));
    if (this.builds.every((b) => b.done)) { this.have = this.need; this.state = 'push'; this.cue('ready'); }
  }
  /** The pupil's push. */
  push() {
    if (this.state !== 'push' || this.going) return;
    this.going = true;
    this.cue('push');
    this.next();
  }
  next() {
    const build = this.builds[this.pushed++];
    if (!build) return this.end(true);
    this.site.wrecks.topple(build, null, 0);
  }
  update(seconds) {
    super.update(seconds);
    // Someone knocked it early: it counts as the push.
    if (this.state === 'push' && !this.going && this.site.wrecks.toppling) { this.going = true; this.pushed = 1; }
  }
  tap() { if (this.state !== 'push') return false; this.push(); return true; }
  boost() { super.boost(); this.site.hurry = 2.4; }
  boostEnds() { this.site.hurry = 1; }
}
