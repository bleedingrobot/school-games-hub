/**
 * The garden on the screen: a plain 2D canvas. What never moves is painted once on a second canvas; everything else is drawn each
 * frame from the pupil's own rabbit and the room's newest pictures (run.ts). Shapes are in draw.ts.
 */
import { EV, type Shown } from '../../../shared/heist/duo';
import { FULL, moverAt } from '../../../shared/heist/field';
import { GROUND, H, W } from '../../../shared/heist/levels';
import type { Seat } from '../../../shared/duo/types';
import {
  box, carrot, door, giantCarrot, magpie, oval, planted, possum, present, rabbit, sail, scarecrow, scenery, splat, star, toadstool, wind, type Ctx, type Pose,
} from './draw';
import type { Heard, Runner, Spot } from './run';

const PLACES = import.meta.glob<string>(['./art/places/*.webp', '!./art/places/*-800.webp'], { eager: true, query: '?url', import: 'default' });
const PLACE_IDS = ['garden', 'windmill', 'farm', 'woods', 'market'];

interface Bit { x: number; y: number; vx: number; vy: number; life: number; full: number; r: number; fill: string; kind: 'dot' | 'star' | 'leaf' }
interface Word { x: number; y: number; text: string; life: number; fill: string; big: boolean }
interface Toss { x: number; y: number; tx: number; ty: number; at: number; n: number; gold: boolean }
interface Mover { stride: number; x: number; y: number; vx: number; vy: number; squash: number; air: boolean; happy: number; dir: number }

const fresh = (): Mover => ({ stride: 0, x: 0, y: 0, vx: 0, vy: 0, squash: 0, air: false, happy: 0, dir: 1 });
const SKIN = ['#e2620f', '#2b8a50'] as const;

export class Stage {
  names: [string, string] = ['You', 'Thistle'];
  private c: Ctx;
  private back = document.createElement('canvas');
  private laid = '';
  private view = { s: 1, x: 0, y: 0, dpr: 1, w: 0, h: 0 };
  private bits: Bit[] = [];
  private words: Word[] = [];
  private tosses: Toss[] = [];
  private grown: number[] = [];
  private springs: number[] = [];
  private look: [Mover, Mover] = [fresh(), fresh()];
  private poss: { x: number; dir: number }[] = [];
  private up = 0;
  private shake = 0;
  private now = 0;
  private font: string;
  private pictures = new Map<number, HTMLImageElement>();

  constructor(private o: { canvas: HTMLCanvasElement; run: Runner; touch: () => boolean; calm: boolean }) {
    this.c = o.canvas.getContext('2d') as Ctx;
    this.font = getComputedStyle(o.canvas).fontFamily || 'system-ui, sans-serif';
  }

  private picture(world: number): HTMLImageElement | null {
    const url = PLACES[`./art/places/${PLACE_IDS[world]}.webp`];
    if (!url) return null;
    let img = this.pictures.get(world);
    if (!img) {
      img = new Image();
      img.src = url;
      img.onload = () => (this.laid = '');
      this.pictures.set(world, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  }

  /** Fits the garden to the window and paints what never moves. Room is left under the ground for thumbs. */
  private lay() {
    const { canvas, run } = this.o;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const touch = this.o.touch();
    const key = `${w}x${h}@${dpr}:${touch}:${run.v?.gd}`;
    if (key === this.laid || !run.f || !w || !h) return;
    this.laid = key;
    canvas.width = this.back.width = Math.round(w * dpr);
    canvas.height = this.back.height = Math.round(h * dpr);
    const s = Math.min(w / W, touch ? (h - 104) / GROUND : h / H);
    const spare = h - H * s;
    this.view = { s, x: (w - W * s) / 2, y: touch ? Math.max(0, Math.min(spare * 0.4, h - 104 - GROUND * s)) : Math.max(0, spare * 0.45), dpr, w, h };
    const v = this.view;
    const b = this.back.getContext('2d') as Ctx;
    b.setTransform(v.s * dpr, 0, 0, v.s * dpr, v.x * dpr, v.y * dpr);
    scenery(b, run.f.l, { x0: -v.x / v.s - 2, y0: -v.y / v.s - 2, x1: (w - v.x) / v.s + 2, y1: (h - v.y) / v.s + 2 }, this.picture(run.f.l.world));
  }

  /** A new garden: nothing left over from the last. */
  reset() {
    this.bits = [];
    this.words = [];
    this.tosses = [];
    this.grown = [];
    this.springs = [];
    this.poss = [];
    this.up = 0;
    this.look = [fresh(), fresh()];
  }

  private burst(x: number, y: number, n: number, fill: string, kind: Bit['kind'] = 'dot', fast = 200) {
    for (let i = 0; i < (this.o.calm ? Math.min(4, n) : n) && this.bits.length < 120; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = fast * (0.4 + Math.random() * 0.7);
      const life = 0.4 + Math.random() * 0.4;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - fast * 0.5, life, full: life, r: 3 + Math.random() * 4, fill, kind });
    }
  }
  private word(x: number, y: number, text: string, fill: string, big = false) {
    this.words.push({ x: Math.max(90, Math.min(W - 90, x)), y: Math.max(70, y), text, life: big ? 1.9 : 1.2, fill, big });
    if (this.words.length > 8) this.words.shift();
  }

  /** My own rabbit did something. */
  did(h: Heard) {
    const b = this.o.run.body;
    const me = this.look[this.o.run.seat];
    if (h === 'land') {
      me.squash = 1;
      this.burst(b.x, b.y - 2, 3, 'rgb(230 215 180 / 80%)', 'dot', 60);
    } else if (h === 'pull') this.burst(b.x, b.y - 8, 5, '#6b4225', 'dot', 140);
    else if (h === 'spring' && this.o.run.f) {
      this.o.run.f.l.springs.forEach(([x], i) => { if (Math.abs(x - b.x) < 60) this.springs[i] = 1; });
      this.burst(b.x, b.y, 6, '#fff');
    } else if (h === 'zoom') this.burst(b.x, b.y - 20, 12, '#ffe26b', 'star', 260);
  }

  /** The room says something happened. */
  event([, kind, x, y, n, whose, tx, ty]: Shown) {
    const me = this.o.run.seat;
    if (kind === EV.bank || kind === EV.full) {
      this.word(x, y - 10, kind === EV.full ? `Full basket! +${n}` : `+${n}`, '#ffe26b', kind === EV.full);
      this.burst(x, y + 20, kind === EV.full ? 20 : 10, '#ff9a3d', kind === EV.full ? 'star' : 'dot', 260);
      if (whose >= 0) this.look[whose as Seat].happy = 0.8;
    } else if (kind === EV.steal) {
      this.word(x, y, whose === me ? `Hey! ${n} carrots grabbed. Bop that possum!` : `The possum has ${n} carrots!`, '#fff');
      if (whose === me) this.shake = 0.25;
    } else if (kind === EV.bonk) {
      this.word(x, y - 14, 'Bop!', '#ffe26b');
      this.burst(x, y, 10, '#ffd94a', 'star');
    } else if (kind === EV.away) this.word(x, y - 20, 'The possum got away!', '#fff');
    else if (kind === EV.toss) this.tosses.push({ x, y, tx: tx ?? x, ty: ty ?? y, at: this.now, n, gold: false });
    else if (kind === EV.caught) {
      this.word(x, y, 'Great catch!', '#b7ffce');
      this.burst(x, y + 20, 8, '#ff9a3d');
    } else if (kind === EV.giant) this.word(x, y - 50, 'A giant golden carrot!', '#ffe26b', true);
    else if (kind === EV.pull) {
      this.word(x, y - 50, 'Pop! Now carry it home!', '#ffe26b', true);
      this.burst(x, y, 24, '#ffd23f', 'star', 320);
      this.shake = 0.3;
    } else if (kind === EV.gold) {
      this.word(x, y, 'Golden carrot home!', '#ffe26b', true);
      this.burst(x, y, 30, '#ffd23f', 'star', 340);
    } else if (kind === EV.sip) this.word(x, y, n ? `Zoom juice and +${n} seconds!` : 'Zoom juice!', '#b7ffce');
    else if (kind === EV.gift) this.word(x, y, n ? 'Double carrots!' : 'Quick boots!', '#fff');
    else if (kind === EV.splat) {
      if (whose === me) this.shake = 0.25;
      this.burst(x, y + 20, 10, '#fff');
    } else if (kind === EV.reached) {
      this.word(W / 2, 190, 'The hamper is full!', '#ffe26b', true);
      for (let i = 0; i < 4; i++) this.burst(200 + i * 240, 160, 10, ['#ff7bb0', '#ffd23f', '#5ab4ff', '#7fe07a'][i], 'star', 300);
    } else if (kind === EV.hamper) this.word(W / 2, 190, `Hamper ${n} full! More time!`, '#ffe26b', true);
  }

  private pose(seat: Seat, at: Spot, o: { dir: number; air: boolean; dt: number }): Mover {
    const m = this.look[seat];
    const dx = at.x - m.x;
    const jumped = Math.abs(dx) > 90 || Math.abs(at.y - m.y) > 130;
    if (!jumped && o.dt > 0) {
      m.vx += (dx / o.dt - m.vx) * Math.min(1, o.dt * 14);
      m.vy += ((at.y - m.y) / o.dt - m.vy) * Math.min(1, o.dt * 18);
      m.stride += Math.abs(dx) / 17;
    }
    if (m.air && !o.air && !jumped) m.squash = Math.max(m.squash, 0.8);
    m.air = o.air;
    m.squash = Math.max(0, m.squash - o.dt * 6);
    m.happy = Math.max(0, m.happy - o.dt);
    [m.x, m.y, m.dir] = [at.x, at.y, o.dir];
    return m;
  }
  private write(text: string, x: number, y: number, size: number, fill: string, edge = 'rgb(30 24 40 / 88%)') {
    const c = this.c;
    c.font = `800 ${size}px ${this.font}`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.strokeStyle = edge;
    c.lineWidth = size / 4.2;
    c.strokeText(text, x, y);
    c.fillStyle = fill;
    c.fillText(text, x, y);
  }

  draw(dt: number) {
    this.lay();
    const { run, calm } = this.o;
    const v = run.v;
    const f = run.f;
    const c = this.c;
    if (!v || !f || !this.laid) return;
    this.now += dt * 1000;
    const now = this.now;
    const l = f.l;
    const t = run.t;
    const { s, x: ox, y: oy, dpr } = this.view;
    this.shake = Math.max(0, this.shake - dt);
    const sh = calm ? 0 : this.shake * 26;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.back, 0, 0);
    c.setTransform(s * dpr, 0, 0, s * dpr, (ox + Math.sin(now / 17) * sh) * dpr, (oy + Math.cos(now / 13) * sh) * dpr);
    // Words keep a readable size on small screens.
    const big = Math.max(1, 0.8 / s);
    const mine = run.seat;
    const theirs = run.mateSeat;
    const me = v.s[mine];
    const them = v.s[theirs];
    const bag = run.bag();
    const gold = run.gold();

    for (const [x1, x2, top] of l.winds) wind(c, x1, x2, top, t);
    const tomato = v.h.find((h) => h[1] === 0 && h[4] > t);
    const crow = l.tomatoes ? l.burrows[l.burrows.length - 1] - 118 : 0;
    if (crow) scarecrow(c, crow, GROUND - 2, now, !!tomato && tomato[4] - t > 850);
    l.movers.forEach((_, i) => { const m = moverAt(l, i, t); sail(c, m.x, m.y, m.w, now); });
    l.springs.forEach(([x, y], i) => {
      this.springs[i] = Math.max(0, (this.springs[i] ?? 0) - dt * 4);
      toadstool(c, x, y, Math.max(0, Math.sin(this.springs[i] * 9) * this.springs[i]));
    });
    if (l.shed) {
      this.up += (v.d - this.up) * Math.min(1, dt * 10);
      door(c, l.shed, this.up, now);
    }

    // Carrots growing, lying about, and the giant one.
    l.beds.forEach(([x, y], i) => {
      const on = run.bed(i);
      this.grown[i] = on ? Math.min(1, (this.grown[i] ?? 1) + dt * 3) : 0;
      if (on) planted(c, x, y, Math.sin(now / 600 + x) * 0.07, this.grown[i]);
      else oval(c, x, y + 1, 10, 3, 'rgb(60 34 18 / 55%)');
    });
    for (const [id, x, y, g] of v.o) {
      if (run.has(`l${id}`)) continue;
      const hop = Math.abs(Math.sin(now / 260 + id)) * 4;
      if (g) {
        oval(c, x, y - 18, 40, 34, `rgb(255 236 130 / ${0.4 + 0.15 * Math.sin(now / 200)})`);
        carrot(c, x, y - 24 - hop, 1.9, 0.5, true);
      } else carrot(c, x, y - 11 - hop, 0.95, 1.1);
    }
    if (v.g[0] === 1) {
      const [gx, gy] = l.giant;
      const held = v.g[1];
      giantCarrot(c, gx, gy, held / 10, now, held);
      // On the top ledge the words go underneath, clear of the clock.
      const wy = gy < 220 ? gy + 48 : gy - 136;
      if (held) {
        box(c, gx - 40, wy + 10, 80, 13, 6.5, 'rgb(30 24 40 / 80%)');
        box(c, gx - 37, wy + 13, 74 * (held / 10), 7, 3.5, '#ffd23f');
      }
      const here = Math.abs(run.body.x - gx) < 74 && Math.abs(run.body.y - gy) < 8;
      this.write(held ? 'Pull!' : here ? 'Wait for your mate!' : 'Both together!', gx, wy, 19 * big, '#ffe26b');
    }
    for (const [id, k, x, y, at] of v.u) {
      if (run.has(`u${id}`)) continue;
      const left = at - t;
      present(c, k, x, left > 0 ? y - (y + 60) * Math.min(1, left / 2200) : y, left > 0, now, left < -8500);
    }

    // Possums.
    l.dens.forEach((dx, i) => {
      const p = run.other(i + 1);
      if (!p || !v.p[i]) return;
      const was = (this.poss[i] ??= { x: p.x, dir: 1 });
      const vx = dt > 0 ? (p.x - was.x) / dt : 0;
      if (Math.abs(vx) > 14) was.dir = Math.sign(vx);
      was.x = p.x;
      const loot = v.p[i][3];
      possum(c, p.x, p.y, was.dir, { t: now, stun: run.stunned(i), loot, run: Math.min(1, Math.abs(vx) / 60) });
      if (loot && !run.stunned(i)) {
        this.write('!', p.x, p.y - 52, 26 * big, '#ff6f61');
        c.setLineDash([5, 7]);
        c.strokeStyle = 'rgb(255 255 255 / 55%)';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(p.x, GROUND + 14);
        c.lineTo(dx, GROUND + 14);
        c.stroke();
        c.setLineDash([]);
      }
    });

    // The rabbits, mine in front.
    const mate = run.other(0);
    const pose = (seat: Seat, m: Mover, o: Partial<Pose>): Pose => ({
      x: m.x, y: m.y, dir: m.dir, stride: m.stride, vx: m.vx, vy: m.vy, air: m.air, squash: m.squash, bag: 0, gold: 0, hat: v.s[seat][11], t: now + seat * 700, happy: m.happy > 0 || v.end === 1, ...o,
    });
    const trail = (m: Mover, on: boolean) => {
      if (!on || calm) return;
      this.bits.push({ x: m.x - m.dir * 14, y: m.y - 8 - Math.random() * 28, vx: -m.dir * 60, vy: 0, life: 0.3, full: 0.3, r: 5, fill: Math.random() < 0.5 ? '#ffe26b' : '#fff', kind: 'star' });
    };
    if (mate) {
      const m = this.pose(theirs, mate, { dir: them[2], air: !(them[3] & 1), dt });
      trail(m, them[7] > 0);
      rabbit(c, theirs, pose(theirs, m, { bag: them[4], gold: them[5], faded: them[10] > 0 && !them[7], hide: !!(them[3] & 2) }));
      this.write(this.names[theirs], m.x, m.y - 74 - (them[11] ? 18 : 0), 15 * big, '#fff', SKIN[theirs]);
    }
    const b = run.body;
    const m = this.pose(mine, b, { dir: b.dir, air: b.on === -2, dt });
    m.vx = b.vx;
    m.vy = b.vy;
    trail(m, run.zooming());
    rabbit(c, mine, pose(mine, m, { bag, gold, faded: me[10] > 0 && !run.zooming(), hide: run.hiding }));
    if (!run.hiding && !v.end) {
      const y = Math.max(68, b.y - 76 - (me[11] ? 18 : 0));
      if (bag >= FULL) this.write('Full! Take them home', Math.max(110, Math.min(W - 110, b.x)), y, 16 * big, '#ffe26b');
      else if (bag) this.write(`${bag}/${FULL}`, b.x, y, 16 * big, '#fff');
      else {
        c.fillStyle = SKIN[mine];
        c.strokeStyle = '#fff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(b.x, y + 4);
        c.lineTo(b.x - 8, y - 7);
        c.lineTo(b.x + 8, y - 7);
        c.closePath();
        c.stroke();
        c.fill();
      }
      // The way home, once there is something worth taking.
      if (bag >= 7 || gold) {
        const x = [...l.burrows].sort((p, q) => Math.abs(p - b.x) - Math.abs(q - b.x))[0];
        const dy = Math.sin(now / 160) * 6;
        c.fillStyle = '#ffd23f';
        c.strokeStyle = '#4a2d00';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, GROUND - 108 + dy);
        c.lineTo(x - 20, GROUND - 134 + dy);
        c.lineTo(x - 8, GROUND - 134 + dy);
        c.lineTo(x - 8, GROUND - 158 + dy);
        c.lineTo(x + 8, GROUND - 158 + dy);
        c.lineTo(x + 8, GROUND - 134 + dy);
        c.lineTo(x + 20, GROUND - 134 + dy);
        c.closePath();
        c.stroke();
        c.fill();
      }
    }

    // Baskets in the air.
    this.tosses = this.tosses.filter((a) => now - a.at < 480);
    for (const a of this.tosses) {
      const k = (now - a.at) / 480;
      const toMate = mate && Math.abs(a.tx - mate.x) < 160 && Math.abs(a.ty + 30 - mate.y) < 160 ? mate : null;
      const x = a.x + ((toMate?.x ?? a.tx) - a.x) * k;
      const y = a.y + ((toMate ? toMate.y - 30 : a.ty) - a.y) * k - Math.sin(k * Math.PI) * 90;
      for (let i = 0; i < Math.min(5, a.n); i++) carrot(c, x + Math.cos(i * 2.4) * 9, y + Math.sin(i * 2.4) * 9, 0.85, now / 120 + i);
    }
    for (const [, k, x, y, at] of v.h) {
      const left = at - t;
      if (k === 1 && left > 0) magpie(c, x - (left - 650) * 0.4, 52, now, left > 650);
      if (left > -700) splat(c, k, x, y, left, now, k ? { x, y: 74 } : { x: crow - 32, y: GROUND - 86 });
    }

    for (const p of this.bits) {
      p.life -= dt;
      p.vy += (p.kind === 'star' ? 260 : 620) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.globalAlpha = Math.max(0, p.life / p.full);
      if (p.kind === 'star') star(c, p.x, p.y, p.r * 1.3, p.fill);
      else oval(c, p.x, p.y, p.r, p.r, p.fill);
    }
    c.globalAlpha = 1;
    this.bits = this.bits.filter((p) => p.life > 0);
    this.words.forEach((w, i) => {
      w.life -= dt;
      w.y -= dt * (w.big ? 14 : 30);
      // Two at once don't sit on each other.
      for (const o of this.words.slice(0, i)) if (Math.abs(o.y - w.y) < 26 * big && Math.abs(o.x - w.x) < 230) w.y = o.y + 28 * big;
      c.globalAlpha = Math.min(1, w.life * 6);
      const size = (w.big ? 32 : 20) * big;
      c.font = `800 ${size}px ${this.font}`;
      const half = c.measureText(w.text).width / 2 + 10;
      this.write(w.text, Math.max(half, Math.min(W - half, w.x)), w.y, size, w.fill);
    });
    c.globalAlpha = 1;
    this.words = this.words.filter((w) => w.life > 0);
  }
}
