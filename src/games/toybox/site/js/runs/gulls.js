/** Seagull jobs: cheeky gulls come to pinch blocks off the builds. Tap one to shoo it, before or after it grabs. */
import { chain, translation, scaling, rotationX, rotationY, rotationZ } from '../crew/matrix.js';
import { EASE } from '../crew/maths.js';
import { Run, offLine, rnd } from './run.js';

const TAP = 0.42; // metres off a gull a tap may be

export class GullRun extends Run {
  constructor(job, opts = {}) {
    super(job, { crew: 4, ...opts });
    this.builds = job.builds.map(([name, x, z]) => { const at = this.spot(x, z); return this.stand(name, at.x, at.z, 1); });
    this.need = job.need;
    this.lose = job.lose + this.ease;
    this.gulls = [];
    this.lost = 0;
    this.nextIn = 1.2;
    this.scared = 0; // seconds the whistle keeps them away
    this.seen = 0;
  }

  /** The top block of a build nobody is after. */
  prize() {
    const taken = new Set(this.gulls.map((g) => g.block)), all = [];
    for (const build of this.builds) {
      const top = build.blocks.filter((b) => !taken.has(b)).sort((a, b) => b.y - a.y)[0];
      if (top) all.push(top);
    }
    return all[Math.floor(Math.random() * all.length)] ?? null;
  }

  come() {
    const block = this.prize();
    if (!block) return;
    const a = this.view.yaw + rnd(-1.5, 1.5) + Math.PI, r = 6, quick = Math.min(1, this.seen / this.need);
    this.seen++;
    this.gulls.push({
      from: { x: Math.sin(a) * r, y: rnd(2, 3.2), z: Math.cos(a) * r }, x: 0, y: 3, z: 0, block, t: 0, state: 'come', flap: rnd(0, 6), yaw: 0,
      long: (this.job.long ?? 4) * (1.15 - quick * 0.35) * rnd(0.9, 1.15) * (1 + this.ease * 0.08),
      taps: this.job.tough && Math.random() < this.job.tough ? 2 : 1,
    });
  }

  tick(seconds) {
    this.scared -= seconds;
    this.nextIn -= seconds;
    if (this.nextIn <= 0 && this.scared <= 0 && this.seen < this.need + 40) {
      const quick = Math.min(1, this.have / this.need);
      this.nextIn = this.job.every * (1.2 - quick * 0.45) * (1 + this.ease * 0.08) * rnd(0.75, 1.25);
      this.come();
    }
    for (const g of this.gulls) this.fly(g, seconds);
    this.gulls = this.gulls.filter((g) => g.state !== 'gone');
    if (this.lost > this.lose) this.end(false);
  }

  fly(g, seconds) {
    const was = { x: g.x, z: g.z }, b = g.block;
    g.t += seconds;
    if (g.state === 'come') {
      const k = Math.min(1, g.t / g.long), e = EASE.out(k), side = Math.sin(k * Math.PI) * 0.9;
      const to = { x: b.x, y: b.y + b.hy + 0.16, z: b.z };
      g.x = g.from.x + (to.x - g.from.x) * e + side * Math.cos(g.flap);
      g.y = g.from.y + (to.y - g.from.y) * e * e;
      g.z = g.from.z + (to.z - g.from.z) * e + side * Math.sin(g.flap);
      if (k >= 1) {
        if (b.gone || b.held) { g.state = 'flee'; g.t = 0; return; }
        g.state = 'carry';
        g.t = 0;
        b.held = true;
        b.stop();
        this.site.world.wakeIsland(b);
        g.away = this.view.yaw + (Math.random() < 0.5 ? 1 : -1) * rnd(0.9, 1.6);
        this.cue('grab', g);
      }
    } else {
      // Off again: slow with a block, quick when shooed.
      const v = g.state === 'carry' ? 0.75 + g.t * 0.9 : 5;
      g.away ??= Math.atan2(g.x, g.z);
      g.x += Math.sin(g.away) * v * seconds;
      g.z += Math.cos(g.away) * v * seconds;
      g.y += (g.state === 'carry' ? 0.55 : 1.6) * seconds;
      if (g.state === 'carry') {
        [b.x, b.y, b.z] = [g.x, g.y - 0.2, g.z];
        if (Math.hypot(g.x, g.z) > 4.6) {
          g.state = 'gone';
          b.gone = true;
          this.site.takeAway(b);
          this.lost++;
          this.misses++;
          this.cue('lost-block', g, 'It got one!');
        }
      } else if (Math.hypot(g.x, g.z) > 7) g.state = 'gone';
    }
    if (g.x !== was.x || g.z !== was.z) g.yaw = Math.atan2(g.x - was.x, g.z - was.z);
  }

  /** A tap on a gull: off it goes (some need two). */
  shoo(g) {
    if (g.state === 'flee' || g.state === 'gone') return;
    if (--g.taps > 0) { g.t = Math.max(0, g.t - 0.8); this.cue('bonk', g); return; }
    if (g.state === 'carry') { g.block.held = false; g.block.wake(); this.cue('saved', g, 'Saved!'); }
    g.state = 'flee';
    g.t = 0;
    g.away = Math.atan2(g.x, g.z);
    this.have++;
    this.hand++;
    this.cue('shoo', g);
  }

  tap(ray) {
    let best = null, miss = TAP;
    for (const g of this.gulls) {
      if (g.state !== 'come' && g.state !== 'carry') continue;
      const d = offLine(ray, g);
      if (d < miss) [best, miss] = [g, d];
    }
    if (best) this.shoo(best);
    return !!best;
  }

  /** The big whistle: every gull off, and none for a while. */
  boost() {
    for (const g of [...this.gulls]) { g.taps = 1; this.shoo(g); }
    this.scared = 7;
  }
  rescue() { this.lose += 3; this.state = 'play'; for (const g of this.gulls) if (g.state !== 'carry') g.t = 0; }
  chances() { const n = Math.max(0, this.lose - this.lost + 1); return `${n} to lose`; }

  draw(p, s, time) {
    const moon = !!this.site.place.pod;
    for (const g of this.gulls) {
      const base = chain(translation(g.x, g.y, g.z), rotationY(g.yaw));
      p.add(s.ball, chain(base, scaling(0.13, 0.11, 0.22)), '#fbf8f2');
      p.add(s.ball, chain(base, translation(0, 0.11, 0.19), scaling(0.1)), '#fbf8f2');
      p.add(s.cone, chain(base, translation(0, 0.09, 0.27), rotationX(Math.PI / 2), scaling(0.035, 0.14, 0.035)), '#f78154');
      p.add(s.cube, chain(base, translation(0, 0.02, -0.24), scaling(0.13, 0.03, 0.14)), '#cfd6e4');
      const w = Math.sin(time * 14 + g.flap) * 0.7;
      for (const side of [-1, 1]) {
        p.add(s.cube, chain(base, translation(side * 0.08, 0.04, 0), rotationZ(side * w), translation(side * 0.2, 0, 0), scaling(0.4, 0.03, 0.18)), '#cfd6e4');
        p.add(s.ball, chain(base, translation(side * 0.05, 0.15, 0.26), scaling(0.02)), '#2b2433', false);
      }
      if (moon) p.add(s.disc, chain(base, translation(0, 0.05, 0.16), rotationX(0.6), scaling(0.12, 0.03, 0.12)), '#8f86c9', false);
      if (g.taps > 1) p.add(s.dome, chain(base, translation(0, 0.15, 0.17), scaling(0.11, 0.1, 0.12)), '#f6c445');
    }
  }
}
