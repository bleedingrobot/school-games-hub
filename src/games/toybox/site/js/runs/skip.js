/** Clean-up jobs: rubble into the skip (carry it or throw it in), or toy blocks into the bin of their own colour. */
import { chain, translation, scaling, rotationY } from '../crew/matrix.js';
import { solid } from '../crew/solid.js';
import { EASE } from '../crew/maths.js';
import { Run, rnd } from './run.js';

const HIGH = 0.34; // metres: a bin's sides
const DROP = 0.4; // seconds to drop in
/** The colours sorted, in the order they turn up (the same as the toy blocks'). */
export const COLOURS = [
  { name: 'Yellow', hex: '#f2c14e', mark: '★' },
  { name: 'Orange', hex: '#f78154', mark: '▲' },
  { name: 'Blue', hex: '#5d9cec', mark: '●' },
  { name: 'Green', hex: '#4d9078', mark: '■' },
  { name: 'Pink', hex: '#b4436c', mark: '♥' },
];

export class SkipRun extends Run {
  constructor(job, opts = {}) {
    super(job, { crew: 3, ...opts });
    this.sort = job.kind === 'sort';
    this.need = job.need;
    this.falling = []; // { block, bin, from, t }
    this.toCome = job.need;
    this.nextIn = 0;
    const list = this.sort ? COLOURS.slice(0, job.colours).map((c, i) => ({ ...c, tint: i })) : [{ name: 'Skip', hex: '#f2c14e', tint: -1 }];
    const wide = this.sort ? 0.46 : 0.8, deep = this.sort ? 0.4 : 0.52;
    this.bins = list.map((c, i) => {
      const at = this.sort ? this.spot((i - (list.length - 1) / 2) * 1.45, -2.4) : this.spot(0, -2.1);
      const { yaw } = this.view, cos = Math.cos(yaw), sin = Math.sin(yaw);
      for (const [lx, lz, w, d] of [[0, deep, wide * 2, 0.06], [0, -deep, wide * 2, 0.06], [wide, 0, 0.06, deep * 2], [-wide, 0, 0.06, deep * 2]])
        solid(this.site.world, [w, HIGH, d], at.x + lx * cos + lz * sin, HIGH / 2, at.z - lx * sin + lz * cos, yaw);
      return { ...c, ...at, wide, deep, r: 0.75, in: 0 };
    });
    for (let i = 0; i < Math.ceil(job.need * 0.45); i++) this.drop(0.3);
  }

  /** One more piece from above. */
  drop(from = 2.6) {
    if (this.toCome <= 0) return;
    this.toCome--;
    let at = null;
    for (let i = 0; i < 40 && !at; i++) {
      const p = this.spot(rnd(-2.3, 2.3), rnd(-1.1, 2.6));
      if (this.site.world.bodies.every((b) => Math.hypot(b.x - p.x, b.z - p.z) > 0.42 + (b.kind === 'prop' ? Math.max(b.hx, b.hz) : 0))) at = p;
    }
    at ??= this.spot(rnd(-1.5, 1.5), rnd(-0.5, 2));
    const tint = this.sort ? Math.floor(Math.random() * this.bins.length) : undefined;
    const block = this.site.addPiece({ ...at, y: from, turn: rnd(0, 6), ...(this.sort ? { tint, style: 'toy', look: 'plain', size: [0.34, 0.24, 0.24] } : { size: [0.38, 0.22, 0.24] }) });
    block.vy = -0.5;
    block.wx = rnd(-2, 2);
  }

  loose() { return this.site.blocks.filter((b) => !b.held && !b.binned); }
  zones(block) { return block.kind === 'block' ? this.bins : []; }

  /** Let go over a bin: it drops in. */
  put(block, bin) {
    if (block.binned) return;
    block.binned = true;
    block.held = true;
    block.stop();
    this.falling.push({ block, bin, from: { x: block.x, y: block.y, z: block.z }, t: 0 });
  }

  tick(seconds) {
    this.nextIn -= seconds;
    if (this.toCome > 0 && (this.nextIn <= 0 || this.loose().length < 3)) { this.nextIn = this.job.every; this.drop(); }
    for (const f of this.falling) {
      f.t += seconds / DROP;
      const k = EASE.inOut(Math.min(1, f.t)), b = f.block;
      b.x = f.from.x + (f.bin.x - f.from.x) * k;
      b.z = f.from.z + (f.bin.z - f.from.z) * k;
      b.y = f.from.y + (0.2 - f.from.y) * k + Math.sin(k * Math.PI) * 0.7;
      if (f.t >= 1) this.landed(b, f.bin);
    }
    this.falling = this.falling.filter((f) => f.t < 1);
    // Thrown in, too.
    const { yaw } = this.view, c = Math.cos(yaw), s = Math.sin(yaw), grabbed = this.site.grabbed;
    for (const b of [...this.site.blocks]) {
      if (b.held || b === grabbed || b.y > HIGH) continue;
      const bin = this.bins.find((o) => {
        const dx = b.x - o.x, dz = b.z - o.z;
        return Math.abs(dx * c - dz * s) < o.wide && Math.abs(dx * s + dz * c) < o.deep;
      });
      if (bin) { if (!this.sort || b.tint === bin.tint) this.cue('throw', b); this.landed(b, bin); }
      else if (Math.hypot(b.x, b.z) > this.site.place.plot - 0.3 || b.y < -0.5) this.back(b);
    }
  }

  /** Off the edge, or the wrong bin: it drops back in the middle. */
  back(b) {
    const at = this.spot(rnd(-1.6, 1.6), rnd(-0.4, 1.8));
    [b.x, b.y, b.z] = [at.x, 1.6, at.z];
    b.held = b.binned = false;
    b.stop();
    b.wake();
  }

  landed(block, bin) {
    if (this.sort && block.tint !== bin.tint) {
      this.misses++;
      this.left = Math.max(0.5, this.left - 2);
      this.cue('wrong', bin, `That one is ${COLOURS[block.tint].name.toLowerCase()}!`);
      return this.back(block);
    }
    this.site.takeAway(block);
    bin.in++;
    this.have++;
    this.hand++;
    this.cue('in', bin);
  }

  /** The magnet: six pieces go where they belong by themselves. */
  boost() {
    const grabbed = this.site.grabbed;
    while (this.loose().length < 6 && this.toCome > 0) this.drop(1);
    this.loose().filter((b) => b !== grabbed).slice(0, 6).forEach((b) => this.put(b, this.bins.find((o) => o.tint === b.tint) ?? this.bins[0]));
  }

  labels() { return this.sort ? this.bins.map((b) => ({ x: b.x, y: 0.62, z: b.z, text: `${b.mark} ${b.name}`, colour: b.hex })) : []; }

  draw(p, s) {
    const { yaw } = this.view;
    for (const b of this.bins) {
      const base = chain(translation(b.x, 0, b.z), rotationY(yaw)), w = b.wide, d = b.deep;
      p.add(s.cube, chain(base, translation(0, 0.03, 0), scaling(w * 2, 0.06, d * 2)), '#4b5068');
      const full = Math.min(0.26, b.in * (this.sort ? 0.03 : 0.012));
      if (full) p.add(s.cube, chain(base, translation(0, 0.05 + full / 2, 0), scaling(w * 1.85, full, d * 1.8)), this.sort ? b.hex : '#c78b51', false);
      for (const [x, z, a, c] of [[0, d, w * 2 + 0.08, 0.07], [0, -d, w * 2 + 0.08, 0.07], [w, 0, 0.07, d * 2 + 0.08], [-w, 0, 0.07, d * 2 + 0.08]])
        p.add(s.cube, chain(base, translation(x, HIGH / 2, z), scaling(a, HIGH, c)), b.hex);
    }
  }
}
