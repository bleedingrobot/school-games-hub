/**
 * One go at a job, with no page in it, so scripts/toybox-play.mjs can play every job without a browser. Each kind of job has
 * its own class beside this one; stage.js draws them and turns touches into calls on them.
 *
 * What the page uses:
 *   update(s)              a bit of time goes by
 *   state                  'play', 'won' or 'lost' ('push' for a domino run waiting to be pushed)
 *   have / need / left     the goal, and the seconds left (null: no clock)
 *   chances()              what's left to lose, as text, or ''
 *   zones(thing)           where a held block or builder may be let go: [{ x, z, r, ... }]
 *   put(thing, zone)       it was let go there
 *   tap(ray)               a tap; true if the job used it
 *   boost() / rescue()     what a right maths answer does
 *   bonus()                whether the job's bonus goal was met
 *   labels()               little words over things: [{ x, y, z, text, colour }]
 *   cues                   what just happened, for sounds and pop-up words; the page empties it
 */
import { Site } from '../crew/site.js';
import { Build, slotTurn } from '../crew/build.js';

export const rnd = (low, high) => low + Math.random() * (high - low);
export const BOOST_LONG = 20; // seconds of Power Tea for the jobs that have a clock on it

export class Run {
  /** `fails`: how often this job was missed before, so it gets a little easier. */
  constructor(job, { fails = 0, stock = false, work = false, crew = job.crew ?? 5, landed = null } = {}) {
    this.job = job;
    this.ease = Math.min(5, fails);
    this.site = new Site(job.place, crew, null, { stock, work, landed });
    this.left = job.time ? Math.round(job.time * (1 + 0.14 * this.ease)) : null;
    this.time = 0;
    this.state = 'play';
    this.have = 0;
    this.need = job.need ?? 1;
    this.hand = 0; // blocks the pupil put in place
    this.misses = 0;
    this.boostLeft = 0;
    this.cues = [];
    this.view = { yaw: this.site.place.view.yaw, pitch: 0.78, half: 3, x: 0, z: 0, ...job.view };
    this.look = 0.6; // how high the camera looks
    this.site.onHelp = () => { this.hand++; this.cue('laid'); };
    this.site.props.push((p, s, t) => this.draw(p, s, t));
  }

  cue(what, at = null, text = '') { if (this.cues.length < 40) this.cues.push({ what, at, text }); }

  /** A spot in the job's own frame: x to the right and z towards the camera, as the job's view sees it. */
  spot(x, z) {
    const { yaw } = this.view, c = Math.cos(yaw), s = Math.sin(yaw);
    return { x: x * c + z * s, z: -x * s + z * c };
  }

  /** Stands a build up with `part` of it (0 to 1) already done; `skip(i)` leaves blocks out. */
  stand(name, x, z, part = 0, skip = null) {
    const { site } = this, build = new Build(name, x, z);
    build.yaw = this.view.yaw;
    site.builds.push(build);
    const size = site.size, total = build.plan.blocks.length, first = Math.floor(total * part), left = new Set();
    if (skip) for (let i = 0; i < total; i++) if (skip(i)) left.add(i);
    for (let n = 0; n < first; n++) {
      const slot = build.next(size, left);
      if (!slot) break;
      const block = site.addBlock(slot.x, slot.y + 0.001, slot.z, 0), q = slotTurn(slot);
      block.setTurn(q.qw, q.qx, q.qy, q.qz);
      build.add(block, slot.index);
      // A prebuilt one stands asleep, so it costs nothing until something touches it.
      block.asleep = true;
      block.island = 1e6 + site.builds.length;
    }
    if (build.done) { build.finished = true; build.flag = '#f78154'; }
    return build;
  }

  update(seconds) {
    this.site.update(seconds);
    if (this.state !== 'play') return;
    this.time += seconds;
    if (this.boostLeft > 0 && (this.boostLeft -= seconds) <= 0) this.boostEnds();
    this.tick(seconds);
    if (this.state !== 'play') return;
    if (this.have >= this.need) return this.end(true);
    if (this.left !== null) {
      this.left -= seconds;
      if (this.left <= 0) { this.left = 0; this.end(false); }
    }
  }

  end(won) {
    this.state = won ? 'won' : 'lost';
    this.cue(won ? 'won' : 'lost');
    this.site.crew.forEach((b, i) => { if (won) b.cheer(i === 0 ? 'allDone' : null); else b.glance(this.site.viewer, 'sad', 3); });
  }

  /** Back in the go after a miss. */
  rescue() {
    if (this.left !== null) this.left += 20;
    this.state = 'play';
  }

  boost() { this.boostLeft = BOOST_LONG; }
  boostEnds() {}
  bonus() { return this.job.bonus.left ? this.left >= this.job.bonus.left : this.misses <= (this.job.bonus.misses ?? 0); }
  chances() { return ''; }
  tick() {}
  zones() { return []; }
  put() {}
  tap() { return false; }
  labels() { return []; }
  draw() {}
}

/** Where a line from the eye meets the flat at height `y`, no further out than `most`. */
export function onFlat(ray, y, most = 9) {
  const t = ray.along.y < -1e-3 ? (y - ray.from.y) / ray.along.y : 40;
  const p = { x: ray.from.x + ray.along.x * t, y, z: ray.from.z + ray.along.z * t }, r = Math.hypot(p.x, p.z);
  if (r > most) { p.x *= most / r; p.z *= most / r; }
  return p;
}

/** How far a point is from a line from the eye. */
export function offLine(ray, p) {
  const dx = p.x - ray.from.x, dy = p.y - ray.from.y, dz = p.z - ray.from.z;
  const t = dx * ray.along.x + dy * ray.along.y + dz * ray.along.z;
  return Math.hypot(dx - ray.along.x * t, dy - ray.along.y * t, dz - ray.along.z * t);
}
