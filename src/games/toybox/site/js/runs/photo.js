/** Photo jobs: pick each builder up and stand them on the mat of their own colour. When all are on: click! */
import { chain, translation, scaling } from '../crew/matrix.js';
import { react } from '../crew/builder-mishaps.js';
import { Run, rnd } from './run.js';

const SNAP = 0.9; // seconds everyone holds still before the flash

export class PhotoRun extends Run {
  constructor(job, opts = {}) {
    super(job, { crew: job.crew, ...opts, landed: null });
    this.site.job.landed = (b) => this.down(b);
    this.need = job.need;
    this.click = 0;
    this.slow = 0;
    this.lay();
  }

  /** New mats for the next picture, and everyone wanders off them. */
  lay() {
    const spots = [];
    for (const b of this.site.crew) {
      let at = null;
      for (let i = 0; i < 80 && !at; i++) {
        const p = this.spot(rnd(-2.5, 2.5), rnd(-1.9, 2));
        if (spots.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > 0.95) && this.site.world.bodies.every((o) => o.kind !== 'prop' || Math.hypot(o.x - p.x, o.z - p.z) > 0.6 + Math.max(o.hx, o.hz)) && Math.hypot(b.x - p.x, b.z - p.z) > 1) at = p;
      }
      at ??= this.spot(rnd(-2, 2), rnd(-1.5, 1.5));
      spots.push({ ...at, builder: b, r: 0.55, way: rnd(0, 6), home: at });
    }
    this.mats = spots;
    for (const b of this.site.crew) {
      b.mat = null;
      if (b.state === 'pose') b.state = 'think';
    }
  }

  zones(builder) { return builder.mat === undefined && builder.kind === 'block' ? [] : this.mats.filter((m) => !m.builder.mat); }

  /** Let go over a mat. */
  put(builder, mat) {
    if (mat.builder !== builder) {
      this.misses++;
      this.cue('wrong', mat, `That is ${mat.builder.name}’s mat!`);
      builder.dropped();
      return;
    }
    builder.mat = mat;
    [builder.x, builder.z] = [mat.x, mat.z];
    builder.dropped();
    builder.fallSpeed.x = builder.fallSpeed.z = 0;
    this.hand++;
    this.cue('laid', mat);
  }

  /** A builder touched the ground: on a mat he holds a pose; true if he did. */
  down(b) {
    if (!b.mat) return false;
    b.state = 'pose';
    b.mood = 'happy';
    b.pose = ['cheer', 'hips', 'wave'][this.site.crew.indexOf(b) % 3];
    b.stateTime = 0;
    b.gaze = null;
    b.yaw = this.view.yaw;
    return true;
  }

  tick(seconds) {
    if (this.slow > 0) { this.slow -= seconds; this.left += seconds; }
    for (const m of this.mats) {
      if (this.job.drift) {
        m.way += seconds * 0.9;
        m.x = m.home.x + Math.sin(m.way) * this.job.drift;
        m.z = m.home.z + Math.cos(m.way * 0.8) * this.job.drift;
      }
      const b = m.builder;
      if (b.mat !== m) continue;
      if (b.state === 'pose') { [b.x, b.z] = [m.x, m.z]; b.yaw = this.view.yaw; }
      else if (b.state !== 'fall') b.mat = null; // picked up again, or poked
    }
    const ready = this.site.crew.every((b) => b.mat && b.state === 'pose');
    if (!ready) { this.click = 0; return; }
    this.click += seconds;
    if (this.click < SNAP) return;
    this.click = 0;
    this.have++;
    this.cue('photo');
    for (const b of this.site.crew) react(b, 0.8, 'happy', 'jump');
    if (this.have < this.need) this.lay();
  }

  boost() { this.slow = 15; } // the clock holds its breath

  labels() {
    return [
      ...this.mats.filter((m) => !m.builder.mat).map((m) => ({ x: m.x, y: 0.05, z: m.z, text: m.builder.name, colour: m.builder.style.vest })),
      ...this.site.crew.filter((b) => !b.mat).map((b) => ({ x: b.x, y: b.lift + 1.05, z: b.z, text: b.name, colour: b.style.vest })),
    ];
  }

  draw(p, s) {
    for (const m of this.mats) {
      p.add(s.disc, chain(translation(m.x, 0.012, m.z), scaling(0.42, 0.024, 0.42)), '#fff7ea', false);
      p.add(s.disc, chain(translation(m.x, 0.02, m.z), scaling(0.35, 0.03, 0.35)), m.builder.style.vest, false);
    }
  }
}
