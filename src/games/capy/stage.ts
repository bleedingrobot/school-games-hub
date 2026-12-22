/**
 * What the pupil sees of a fight: takes the room's pictures (shared/capy/duo.ts `view`, 20 a second), moves the pupil's own
 * capybara at once and corrects it gently when the room's picture comes, and draws it all 60 times a second. After
 * capyduel's predictor.js, anim.js, fx.js and renderer.js (Benjamin Shi, MIT, ./LICENSE).
 */
import { FIGHT, KINDS, ORANGE, STEPS, islandOf, type IslandId, type Look } from '../../../shared/capy/config';
import type { CapyMove, CapyView } from '../../../shared/capy/duo';
import { STILL, grassNow, newFight, packFighter, step, unpackFighter, type Fight, type Input } from '../../../shared/capy/sim';
import { drawArenaBase, drawArenaShore, drawArenaWater, setIsland } from './draw/arena.js';
import { drawFighter, drawFighterShadow, type Pose } from './draw/capybara.js';
import type { Controls } from './controls';

const TAU = Math.PI * 2;
/** Our own moves the room may not have seen yet: never guess further ahead than this many steps. */
const AHEAD = 24;
const SNAP = 80;
const SMOOTH = 0.1 ** (1 / 6);
/** The stick is read this often (steps), so 20 messages a second at most. */
const READ = 3;
const HELLO = 15;

type Seat = 0 | 1;
export type StageSound = 'swish' | 'whack' | 'power' | 'juice' | 'roll' | 'splash' | 'orange' | 'count' | 'go' | 'dizzy';

interface Bit { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; life: number; age: number; colour: string; feather: boolean }
interface Words { x: number; y: number; text: string; colour: string; size: number; age: number }

export interface StageOptions {
  canvas: HTMLCanvasElement;
  controls: Controls;
  send: (move: CapyMove) => void;
  sound: (s: StageSound) => void;
  calm: boolean;
}

export class Stage {
  private o: StageOptions;
  private ctx: CanvasRenderingContext2D;
  private base = document.createElement('canvas');
  private shore = document.createElement('canvas');
  private baseKey = '';
  private frame = 0;
  private last = 0;
  private spare = 0;
  private time = 0;
  private seat: Seat = 0;
  private looks: [Look, Look] | null = null;
  private names: [string, string] = ['', ''];
  private island: IslandId = 'meadow';
  private view: CapyView | null = null;
  private fight: Fight | null = null;
  private bout = 0;
  /** My own steps since this match opened, and what my hands did in each. */
  private clock = 0;
  private hands: Input[] = [];
  private now: Input = STILL;
  private whacks = 0;
  private rolls = 0;
  private off = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  private was = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  private walk = [{ move: 0, cycle: 0, facing: 1 }, { move: 0, cycle: 0, facing: -1 }];
  private heard = 0;
  private counted = -1;
  private bits: Bit[] = [];
  private words: Words[] = [];
  private splashes: { x: number; y: number; age: number }[] = [];
  private puffs: { x: number; y: number; age: number }[] = [];
  private shake = 0;
  private scale = 1;
  private w = 0;
  private h = 0;
  private watch: ResizeObserver;

  constructor(o: StageOptions) {
    this.o = o;
    this.ctx = o.canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D;
    this.watch = new ResizeObserver(() => this.size());
    this.watch.observe(o.canvas);
    this.size();
    this.frame = requestAnimationFrame(this.loop);
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.watch.disconnect();
  }

  /** Who is fighting, from the match. */
  players(seat: Seat, looks: [Look, Look], names: [string, string], island: IslandId) {
    this.seat = seat;
    this.looks = looks;
    this.names = names;
    this.island = island;
    if (!this.fight) this.fight = newFight(island, [looks[0].kind, looks[1].kind], [0, 0]);
  }

  /** A new match: forget the last one. */
  reset() {
    this.view = this.fight = this.looks = null;
    this.bout = this.heard = 0;
    this.counted = -1;
    this.bits = [];
    this.words = [];
    this.splashes = [];
  }

  /** A picture from the room. */
  show(v: CapyView) {
    const fresh = v.b !== this.bout;
    this.view = v;
    if (v.p === 'snack') {
      if (fresh && this.looks) this.fight = newFight(this.island, [this.looks[0].kind, this.looks[1].kind], [0, 0]);
      this.bout = v.b;
      if (fresh) this.settle();
      return;
    }
    if (!v.f || v.t === undefined) return;
    const before = this.fight?.f.map((f) => ({ x: f.x, y: f.y }));
    this.fight = {
      island: this.island, at: v.t, countdown: v.c ?? 0, f: [unpackFighter(v.f[0]), unpackFighter(v.f[1])],
      orange: v.g ? { x: v.g[0], y: v.g[1] } : null, nextOrange: 0, result: v.r ?? null,
    };
    // Play my own moves the room hasn't seen yet on top of its picture.
    const [told, since] = v.k ?? [0, 0];
    const waiting = told ? Math.min(AHEAD, Math.max(0, this.clock - (told + since) + 1)) : 0;
    for (const mine of waiting ? this.hands.slice(-waiting) : []) this.guess(mine);
    if (fresh || !before) this.settle();
    else {
      this.fight.f.forEach((f, i) => {
        const o = this.off[i];
        o.x += before[i].x - f.x;
        o.y += before[i].y - f.y;
        if (Math.hypot(o.x, o.y) > SNAP) o.x = o.y = 0;
      });
    }
    this.bout = v.b;
    this.happened(v);
  }

  private settle() {
    for (const o of this.off) o.x = o.y = 0;
    this.fight?.f.forEach((f, i) => (this.was[i] = { x: f.x, y: f.y }));
  }

  private guess(mine: Input) {
    if (!this.fight) return;
    const h = this.view?.h?.[this.seat ? 0 : 1] ?? [0, 0, 0];
    const theirs: Input = { mx: h[0] / 100, my: h[1] / 100, hold: h[2] === 1, whack: false, roll: false };
    step(this.fight, this.seat ? [theirs, mine] : [mine, theirs], null);
  }

  private happened(v: CapyView) {
    for (const [n, ...e] of v.e ?? []) {
      if (n <= this.heard) continue;
      this.heard = n;
      if (e[0] === 'whack') {
        const [, by, power, soaked, hurt, x, y] = e;
        const pillow = this.looks?.[by].kind === 'pillow';
        this.burst(x, y - 40, pillow ? (power ? 22 : 9) : 6, pillow ? '#FFFDF4' : '#BFE2FF', pillow);
        if (soaked) this.burst(x, y - 95, 9, '#FF9A2E', false);
        this.say(x, y - 104, power ? 'POWER!' : soaked && !hurt ? 'Squish!' : hurt > 0 ? `-${hurt}` : '', power ? '#FFD84D' : soaked && !hurt ? '#FFB55A' : '#FFFFFF', power ? 40 : 26);
        this.o.sound(power ? 'power' : soaked && !hurt ? 'juice' : 'whack');
        if (power) this.shake = 1;
      } else if (e[0] === 'roll') {
        const f = this.fight?.f[e[1]];
        if (f) this.puffs.push({ x: f.x, y: f.y, age: 0 });
        this.o.sound('roll');
      } else if (e[0] === 'splash') {
        const d = Math.hypot(e[2], e[3]) || 1;
        const r = (grassNow(this.island, this.fight?.at ?? 0) + FIGHT.shore) / 2;
        this.splashes.push({ x: (e[2] / d) * r, y: (e[3] / d) * r, age: 0 });
        this.say((e[2] / d) * r, (e[3] / d) * r - 90, 'SPLASH!', '#9BE8FF', 44);
        this.o.sound('splash');
      } else {
        const f = this.fight?.f[e[1]];
        if (f) this.say(f.x, f.y - 104, 'Orange!', '#FFB55A', 28);
        this.o.sound('orange');
      }
    }
    if (v.r && v.r.how === 'puff' && this.counted !== -2) {
      this.counted = -2;
      this.o.sound('dizzy');
    }
  }

  private burst(x: number, y: number, n: number, colour: string, feather: boolean) {
    for (let i = 0; i < (this.o.calm ? n / 3 : n); i++) {
      const a = ((i + Math.random()) * TAU) / n;
      const v = 90 + Math.random() * 150;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, turn: a, spin: (Math.random() - 0.5) * 9, size: feather ? 7 + Math.random() * 5 : 3 + Math.random() * 3, life: feather ? 0.9 + Math.random() * 0.5 : 0.4 + Math.random() * 0.2, age: 0, colour, feather });
    }
  }

  private say(x: number, y: number, text: string, colour: string, size: number) {
    if (text) this.words.push({ x, y: Math.max(-300, y), text, colour, size, age: 0 });
  }

  private size() {
    const { canvas } = this.o;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    this.h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = this.w;
    canvas.height = this.h;
    // The whole island and room for heads above it; the far shore may go off a short screen.
    this.scale = Math.min(this.w / 700, this.h / 640);
    this.baseKey = '';
  }

  private world(ctx: CanvasRenderingContext2D, dx = 0, dy = 0) {
    ctx.setTransform(this.scale, 0, 0, this.scale, this.w / 2 + dx, this.h * 0.52 + dy);
  }

  private layers(grass: number) {
    const key = `${this.island}:${this.w}x${this.h}:${Math.round(grass)}`;
    if (key === this.baseKey) return;
    this.baseKey = key;
    setIsland(this.island);
    const arena = { grassRadius: Math.round(grass), waterWidth: FIGHT.shore - Math.round(grass) };
    const x = this.w / 2 / this.scale;
    const y = this.h / this.scale;
    for (const c of [this.base, this.shore]) {
      c.width = this.w;
      c.height = this.h;
    }
    const b = this.base.getContext('2d') as CanvasRenderingContext2D;
    this.world(b);
    drawArenaBase(b, arena, { left: -x, right: x, top: -y * 0.52, bottom: y * 0.48 });
    for (const p of islandOf(this.island).puddles) this.puddle(b, p);
    const s = this.shore.getContext('2d') as CanvasRenderingContext2D;
    this.world(s);
    drawArenaShore(s, arena);
  }

  private puddle(c: CanvasRenderingContext2D, p: { x: number; y: number; r: number }) {
    const blob = (r: number, colour: string) => {
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * TAU;
        const d = r * (1 + 0.05 * Math.sin(a * 3 + p.x) + 0.03 * Math.sin(a * 5 + p.y));
        c.lineTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.94);
      }
      c.fillStyle = colour;
      c.fill();
    };
    blob(p.r + 5, '#5B3E25');
    blob(p.r, '#8A6240');
    blob(p.r * 0.72, '#7A5435');
    c.beginPath();
    c.ellipse(p.x - p.r * 0.3, p.y - p.r * 0.35, p.r * 0.3, p.r * 0.1, -0.3, 0, TAU);
    c.fillStyle = 'rgba(255,240,214,.4)';
    c.fill();
  }

  private loop = (at: number) => {
    this.frame = requestAnimationFrame(this.loop);
    const gone = Math.min(0.1, this.last ? (at - this.last) / 1000 : 0);
    this.last = at;
    this.time += gone;
    this.spare += gone * STEPS;
    while (this.spare >= 1) {
      this.spare--;
      this.tick();
    }
    this.draw();
  };

  private tick() {
    const { fight, view, seat } = this;
    if (!fight) return;
    this.was = fight.f.map((f, i) => ({ x: f.x + this.off[i].x, y: f.y + this.off[i].y }));
    const playing = view && view.p !== 'snack';
    if (playing) {
      this.clock++;
      const press = this.o.controls.presses();
      if (press.whack || press.roll || this.clock % READ === 0) {
        const c = this.o.controls.read();
        const mx = Math.round(c.x * 100);
        const my = Math.round(c.y * 100);
        const next: Input = { mx: mx / 100, my: my / 100, hold: c.hold, whack: press.whack, roll: press.roll };
        const same = next.mx === this.now.mx && next.my === this.now.my && next.hold === this.now.hold && !press.whack && !press.roll;
        this.whacks += press.whack ? 1 : 0;
        this.rolls += press.roll ? 1 : 0;
        if (!same || this.clock % HELLO === 0) this.o.send([this.clock, mx, my, c.hold ? 1 : 0, this.whacks, this.rolls]);
        this.now = next;
      }
      const swings = fight.f[seat].swings;
      this.hands.push(this.now);
      if (this.hands.length > AHEAD * 2) this.hands.shift();
      this.guess(this.now);
      if (this.now.whack || this.now.roll) this.now = { ...this.now, whack: false, roll: false };
      if (fight.f[seat].swings > swings) this.o.sound('swish');
      const left = Math.ceil(fight.countdown / STEPS);
      if (!fight.result && left !== this.counted && fight.at < FIGHT.countdown + 10) {
        if (this.counted > 0 && left === 0) this.o.sound('go');
        else if (left > 0) this.o.sound('count');
        this.counted = left;
      }
    }
    for (const o of this.off) {
      o.x *= SMOOTH;
      o.y *= SMOOTH;
    }
    fight.f.forEach((f, i) => {
      const w = this.walk[i];
      const c = Math.cos(f.aim);
      if (Math.abs(c) > 0.1) w.facing = c > 0 ? 1 : -1;
      w.move = Math.max(0, Math.min(1, w.move + (f.moving ? 1 / 6 : -1 / 6)));
      if (f.moving) w.cycle = (w.cycle + Math.hypot(f.vx, f.vy) / 56) % 1;
    });
    const dt = 1 / STEPS;
    for (const list of [this.bits, this.words, this.splashes, this.puffs]) for (const e of list) e.age += dt;
    this.bits = this.bits.filter((b) => b.age < b.life);
    this.words = this.words.filter((b) => b.age < 1);
    this.splashes = this.splashes.filter((b) => b.age < 0.8);
    this.puffs = this.puffs.filter((b) => b.age < 0.4);
    this.shake = Math.max(0, this.shake - dt * 5);
  }

  private pose(i: Seat): Pose {
    const f = (this.fight as Fight).f[i];
    const k = KINDS[f.kind];
    const w = this.walk[i];
    const look = this.looks?.[i];
    const swing = f.swing < 0 ? null
      : f.swing < k.windup ? { phase: 'windup' as const, t: f.swing / k.windup, angle: f.swingAim }
        : f.swing < k.windup + k.active ? { phase: 'active' as const, t: (f.swing - k.windup) / k.active, angle: f.swingAim }
          : { phase: 'recover' as const, t: (f.swing - k.windup - k.active) / (k.cooldown - k.windup - k.active), angle: f.swingAim };
    const down = (this.fight as Fight).at - f.downAt;
    const snack = this.view?.p === 'snack' ? 0 : Math.ceil(f.soft / ORANGE);
    return {
      time: this.time + i * 0.7, facing: w.facing, aim: f.aim, move: w.move, walkCycle: w.cycle, swing, hit: f.react / FIGHT.react, hitAngle: f.hitAim, flash: this.o.calm ? 0 : f.flash / FIGHT.flash,
      defeat: f.up || f.wet ? 0 : Math.min(1, down / 54), water: f.wet ? Math.min(1, down / FIGHT.plunge) : 0, roll: f.roll >= 0 ? { t: f.roll / k.rollTime, angle: f.rollAim } : null,
      charge: k.combo ? Math.min(1, f.streak / (k.combo.hits - 1)) : 0, hat: look?.hat, colour: look?.colour, oranges: snack,
    };
  }

  private draw() {
    const { ctx, fight } = this;
    const grass = fight ? grassNow(this.island, fight.at) : FIGHT.grass;
    // The tide is redrawn a couple of times a second, not every frame.
    this.layers(this.island === 'tide' ? Math.ceil(grass / 2) * 2 : grass);
    const jolt = this.o.calm ? 0 : this.shake * 5 * this.scale;
    const dx = Math.round(Math.sin(this.time * 90) * jolt);
    const dy = Math.round(Math.cos(this.time * 77) * jolt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.base, dx, dy);
    this.world(ctx, dx, dy);
    drawArenaWater(ctx, { grassRadius: Math.round(grass), waterWidth: FIGHT.shore - Math.round(grass) }, this.time);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    ctx.drawImage(this.shore, dx, dy);
    this.world(ctx, dx, dy);
    if (!fight || !this.looks) return;

    const at = fight.f.map((f, i) => {
      const x = f.x + this.off[i].x;
      const y = f.y + this.off[i].y;
      const t = this.spare;
      return { x: this.was[i].x + (x - this.was[i].x) * t, y: this.was[i].y + (y - this.was[i].y) * t };
    });
    for (const p of this.puffs) this.dust(p);
    for (const s of this.splashes) this.rings(s);
    if (this.island === 'spring') this.steam();
    const me = fight.f[this.seat];
    if (me.up && this.view) {
      const p = at[this.seat];
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 38, 17, 0, 0, TAU);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(70,40,15,.55)';
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#FFB52E';
      ctx.stroke();
      const rest = me.roll >= 0 ? 0 : 1 - me.rollRest / KINDS[me.kind].rollRest;
      if (rest < 1) {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 38, 17, 0, Math.PI / 2, Math.PI / 2 + TAU * rest);
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      }
    }
    const poses = [this.pose(0), this.pose(1)] as const;
    at.forEach((p, i) => this.put(p.x, p.y, () => drawFighterShadow(ctx, poses[i])));
    if (fight.orange) this.fruit(fight.orange);
    const order: Seat[] = at[0].y <= at[1].y ? [0, 1] : [1, 0];
    for (const i of order) this.put(at[i].x, at[i].y, () => drawFighter(ctx, fight.f[i].kind, poses[i], { shadow: false }));
    for (const s of this.splashes) this.drops(s);
    for (const b of this.bits) this.bit(b);
    for (const i of order) if (!fight.f[i].wet) this.bar(i, at[i], at[i ? 0 : 1], poses[i].oranges ?? 0);
    for (const w of this.words) this.word(w);
    if (this.view?.p === 'fight' && fight.countdown > 0) this.big(String(Math.ceil(fight.countdown / STEPS)), 1 - ((fight.countdown / STEPS) % 1));
    else if (this.view?.p === 'fight' && fight.at < FIGHT.countdown + STEPS * 0.7) this.big('Whack!', (fight.at - FIGHT.countdown) / (STEPS * 0.7));
  }

  private put(x: number, y: number, draw: () => void) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    draw();
    ctx.restore();
  }

  private bar(i: Seat, p: { x: number; y: number }, foe: { x: number }, oranges: number) {
    const { ctx } = this;
    const f = (this.fight as Fight).f[i];
    const share = f.puff / KINDS[f.kind].puff;
    // Two bars side by side never cover each other.
    const near = Math.abs(p.x - foe.x) < 84 ? (84 - Math.abs(p.x - foe.x)) / 2 : 0;
    const side = p.x < foe.x || (p.x === foe.x && i === 0) ? -1 : 1;
    const high = 30;
    const y = Math.max(-318, p.y - 112 - (oranges ? 14 + oranges * 9 : 6));
    ctx.save();
    ctx.translate(p.x + side * near, y);
    ctx.fillStyle = '#4A2E18';
    ctx.beginPath();
    ctx.roundRect(-high - 3, -6, high * 2 + 6, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#FFF3DC';
    ctx.beginPath();
    ctx.roundRect(-high, -3.5, high * 2, 7, 3.5);
    ctx.fill();
    if (share > 0) {
      ctx.fillStyle = share > 0.5 ? '#5DBB45' : share > 0.25 ? '#F2A92D' : '#E5533D';
      ctx.beginPath();
      ctx.roundRect(-high, -3.5, Math.max(6, high * 2 * share), 7, 3.5);
      ctx.fill();
    }
    ctx.font = '700 15px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#4A2E18';
    ctx.fillStyle = i === this.seat ? '#FFD98A' : '#FFFFFF';
    const name = i === this.seat ? 'You' : this.names[i];
    ctx.strokeText(name, 0, -11);
    ctx.fillText(name, 0, -11);
    ctx.restore();
  }

  private word(w: Words) {
    const { ctx } = this;
    const pop = w.age < 0.15 ? 0.6 + w.age * 3.4 : 1.1 - Math.min(0.1, (w.age - 0.15) * 0.5);
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - w.age) * 3);
    ctx.translate(w.x, w.y - w.age * 34);
    ctx.scale(pop, pop);
    ctx.font = `800 ${w.size}px Fredoka, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#4A2E18';
    ctx.strokeText(w.text, 0, 0);
    ctx.fillStyle = w.colour;
    ctx.fillText(w.text, 0, 0);
    ctx.restore();
  }

  private big(text: string, t: number) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - t) * 3);
    ctx.translate(0, -30);
    ctx.scale(1.25 - t * 0.35, 1.25 - t * 0.35);
    ctx.font = '800 110px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#4A2E18';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = '#FFD84D';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  private bit(b: Bit) {
    const { ctx } = this;
    const slow = b.feather ? 1 - Math.exp(-3 * b.age) : b.age * 3;
    ctx.save();
    ctx.translate(b.x + (b.vx * slow) / 3 + (b.feather ? Math.sin(b.age * 8 + b.turn) * 8 : 0), b.y + (b.vy * slow) / 3 + (b.feather ? 60 : 300) * b.age * b.age);
    ctx.rotate(b.turn + b.spin * b.age);
    ctx.globalAlpha = Math.min(1, (b.life - b.age) * 4);
    ctx.fillStyle = b.colour;
    ctx.beginPath();
    if (b.feather) {
      ctx.moveTo(-b.size, 0);
      ctx.quadraticCurveTo(0, -b.size * 0.6, b.size, 0);
      ctx.quadraticCurveTo(0, b.size * 0.35, -b.size, 0);
    } else ctx.ellipse(0, 0, b.size, b.size * 0.75, 0, 0, TAU);
    ctx.fill();
    if (b.feather) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(120,100,80,.5)';
      ctx.stroke();
    }
    ctx.restore();
  }

  private dust(p: { x: number; y: number; age: number }) {
    const { ctx } = this;
    const t = p.age / 0.4;
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - t);
    ctx.fillStyle = '#FFF6E0';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.ellipse(p.x + Math.cos(a) * (14 + 26 * t), p.y + Math.sin(a) * (7 + 13 * t), 9 * (1 - t) + 2, 6 * (1 - t) + 2, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  private rings(s: { x: number; y: number; age: number }) {
    const { ctx } = this;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const t = s.age / 0.8 - i * 0.15;
      if (t <= 0) continue;
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, 20 + 80 * t, 11 + 44 * t, 0, 0, TAU);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#F1FFFF';
      ctx.stroke();
    }
    ctx.restore();
  }

  private drops(s: { x: number; y: number; age: number }) {
    const { ctx } = this;
    const t = s.age / 0.8;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - t) * 2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const far = 18 + t * (60 + (i % 3) * 18);
      const up = (90 + 60 * Math.sin(7 * i) ** 2) * 4 * t * (1 - t);
      ctx.beginPath();
      ctx.ellipse(s.x + Math.cos(a) * far, s.y + Math.sin(a) * far * 0.5 - up, 5 + (i % 3), 7 + (i % 4), 0, 0, TAU);
      ctx.fillStyle = i % 2 ? '#F1FFFF' : '#8FDCE8';
      ctx.fill();
    }
    ctx.restore();
  }

  private steam() {
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 9; i++) {
      const t = (this.time * 0.16 + i * 0.37) % 1;
      const a = i * 2.4;
      const d = 250 + (i % 3) * 32;
      ctx.globalAlpha = 0.2 * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * d + Math.sin(this.time + i) * 8, Math.sin(a) * d - t * 70, 26 + 22 * t, 16 + 12 * t, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  private fruit(o: { x: number; y: number }) {
    const { ctx } = this;
    const lift = 6 + 4 * Math.sin(this.time * 4);
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.fillStyle = 'rgba(40,50,30,.25)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(this.time * 5);
    ctx.fillStyle = '#FFE27A';
    ctx.beginPath();
    ctx.arc(0, -8 - lift, 24, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, -8 - lift, 13, 0, TAU);
    ctx.fillStyle = '#FF9426';
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#A44A08';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, -22 - lift, 6, 3, -0.5, 0, TAU);
    ctx.fillStyle = '#62B846';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /** For the two-browser check and the playtest script. */
  peek() {
    return { clock: this.clock, seat: this.seat, view: this.view, f: this.fight?.f.map(packFighter), off: this.off };
  }
}
