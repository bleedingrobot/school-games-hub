/**
 * Draws a level of Tied Together on a 2D canvas: the far view, the ground (drawn once for each room), what moves, the rope and the
 * two players. It reads the runner (run.ts) and changes nothing in it.
 */
import type { TiedView } from '../../../shared/tied/duo';
import { RUSH, worldOf } from '../../../shared/tied/levels';
import { beat, CRUMBLE_AT, ferryX, ROPE, T } from '../../../shared/tied/physics';
import type { Role, Sim, World } from '../../../shared/tied/types';
import { drawHero, drawRope, HERO, STAND, type Pose } from './heroes';
import { LOOKS, type Look } from './looks';
import type { Happened, Runner } from './run';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const PAINTED = import.meta.glob<string>('./art/worlds/*.webp', { query: '?url', import: 'default' });
export const WORLD_IDS = ['garden', 'toyshop', 'frost', 'treetops', 'fair'];
const COLOUR = { D: ['#ffd23f', '#8a5a00'], E: ['#b06cf0', '#4a1d80'] } as const;

interface Bit { x: number; y: number; vx: number; vy: number; left: number; life: number; size: number; colour: string; kind: 'dot' | 'star' | 'paper' | 'ring'; spin: number }
interface Knot { x: number; y: number; px: number; py: number }

const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
function star(g: G, x: number, y: number, r: number, turn = 0) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = turn - Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.48 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
}

export class Stage {
  /** By seat. */
  names: [string, string] = ['', ''];
  private g: G;
  private key = '';
  private w: World | null = null;
  private look: Look = LOOKS[0];
  private painted: HTMLImageElement | null = null;
  private paintedOf = -1;
  private rooms = new Map<number, HTMLCanvasElement>();
  /** Screen pixels to a level pixel, and the middle of the picture in the level. */
  private scale = 1.5;
  private cam = { x: 0, y: 0, ok: false };
  private size = { w: 0, h: 0, dpr: 1 };
  private bits: Bit[] = [];
  private knots: Knot[] = [];
  private walk: [number, number] = [0, 0];
  private squash: [number, number] = [0, 0];
  private time = 0;
  private started = 0;
  private springs = new Map<number, number>();
  private happy = 0;
  private shake = 0;
  private beads = new Map<number, number>();

  constructor(private canvas: HTMLCanvasElement, private run: Runner, private calm: boolean) {
    const g = canvas.getContext('2d', { alpha: false });
    if (!g) throw new Error('no canvas');
    this.g = g;
  }

  close() {
    this.rooms.clear();
    this.bits = [];
  }

  /** Something happened: a puff, a sparkle. */
  did(h: Happened, role: Role) {
    const s = this.run.sim;
    if (!s) return;
    const p = this.run.at(role);
    if (h === 'land') {
      this.squash[role] = 1;
      this.puff(p.x, p.y, 5, '#ffffff');
    } else if (h === 'jump' || h === 'jump2') {
      this.squash[role] = -0.9;
      this.puff(p.x, p.y, 3, '#ffffff');
    } else if (h === 'spring') {
      this.squash[role] = -1.2;
      this.springs.set(Math.floor(p.x / T), this.time);
      this.puff(p.x, p.y, 8, '#fff2a8');
    } else if (h === 'flag' || h === 'lift') {
      const f = this.w?.rooms[this.run.v?.at ?? 0];
      if (f) this.burst((f.x0 + 0.9) * T, f.floor * T - 60, 16);
      this.happy = 1.1;
    } else if (h === 'oops' && !this.calm) this.shake = 0.25;
    else if (h === 'finish') {
      this.happy = 99;
      for (const r of [0, 1] as const) this.burst(this.run.at(r).x, this.run.at(r).y - 60, 34);
    } else if (h === 'lock') this.burst(p.x + 30, p.y - 20, 12);
  }
  private puff(x: number, y: number, n: number, colour: string) {
    if (this.calm) return;
    for (let i = 0; i < n; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 18, y: y - 2, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 40, left: 0.4, life: 0.4, size: 2.5 + Math.random() * 3, colour, kind: 'dot', spin: 0 });
  }
  private burst(x: number, y: number, n: number) {
    const colours = ['#ff5d7a', '#ffd23f', '#3fbf57', '#2f8fe8', '#b06cf0', '#ffffff'];
    for (let i = 0; i < (this.calm ? 5 : n); i++) {
      const a = Math.random() * TAU;
      const v = 60 + Math.random() * 190;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, left: 1.1, life: 1.1, size: 3 + Math.random() * 3, colour: colours[i % 6], kind: i % 3 ? 'paper' : 'star', spin: Math.random() * 6 });
    }
  }

  draw(dt: number) {
    const { run } = this;
    const { v, sim, w } = run;
    this.fit();
    const g = this.g;
    if (!v || !sim || !w) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#8fd0ff';
      g.fillRect(0, 0, this.canvas.width, this.canvas.height);
      return;
    }
    this.time += dt;
    if (run.key !== this.key) this.lay(v, w);
    const pos = [run.at(0), run.at(1)];
    this.follow(pos, w, v, dt);
    const k = this.scale * this.size.dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    this.backdrop(g);
    const jolt = this.shake > 0 ? Math.sin(this.time * 70) * 5 * this.shake * this.size.dpr : 0;
    this.shake = Math.max(0, this.shake - dt);
    const ox = Math.round(this.canvas.width / 2 - this.cam.x * k + jolt);
    const oy = Math.round(this.canvas.height / 2 - this.cam.y * k);
    const seen = { l: (0 - ox) / k, r: (this.canvas.width - ox) / k, t: (0 - oy) / k, b: (this.canvas.height - oy) / k };
    g.setTransform(k, 0, 0, k, ox, oy);
    this.gates(g, w, sim, seen);
    this.ground(g, w, seen, k, ox, oy);
    g.setTransform(k, 0, 0, k, ox, oy);
    this.things(g, w, sim, v, seen);
    this.pair(g, sim, v, pos, dt);
    this.sparks(g, dt);
  }

  private fit() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (r.width === this.size.w && r.height === this.size.h && dpr === this.size.dpr) return;
    this.size = { w: r.width, h: r.height, dpr };
    this.canvas.width = Math.max(1, Math.round(r.width * dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    // About 11 tiles high, and never so near that a rope's length ahead is out of sight.
    this.scale = Math.max(0.8, Math.min(2.2, Math.min(r.height / (11.2 * T), r.width / (16 * T))));
    this.rooms.clear();
  }

  private lay(v: TiedView, w: World) {
    this.key = this.run.key;
    this.w = w;
    const world = v.lv === RUSH ? v.sd % LOOKS.length : worldOf(v.lv);
    this.look = LOOKS[world];
    this.rooms.clear();
    this.springs.clear();
    this.beads.clear();
    this.bits = [];
    this.knots = [];
    this.cam.ok = false;
    this.happy = 0;
    this.started = this.time;
    if (this.paintedOf !== world) {
      this.paintedOf = world;
      this.painted = null;
      const wide = this.size.w * this.size.dpr > 1000;
      const file = PAINTED[`./art/worlds/${WORLD_IDS[world]}${wide ? '' : '-800'}.webp`] ?? PAINTED[`./art/worlds/${WORLD_IDS[world]}.webp`];
      void file?.().then((url) => {
        const img = new Image();
        img.onload = () => { if (this.paintedOf === world) this.painted = img; };
        img.src = url;
      });
    }
  }

  private follow(pos: { x: number; y: number }[], w: World, v: TiedView, dt: number) {
    const me = pos[this.run.role];
    const mate = pos[this.run.role ? 0 : 1];
    const halfW = this.size.w / 2 / this.scale;
    const halfH = this.size.h / 2 / this.scale;
    const x = Math.max(halfW - T, Math.min(w.w * T - halfW + T, me.x * 0.55 + mate.x * 0.45 + 1.6 * T));
    const room = w.rooms[Math.min(v.at, w.rooms.length - 1)];
    // Look a little above the pair; down a hole, down with them.
    const y = Math.min((me.y + mate.y) / 2 - 1.5 * T, room.low - halfH + 2 * T);
    if (!this.cam.ok) Object.assign(this.cam, { x, y, ok: true });
    const kx = 1 - Math.exp(-dt * 6);
    this.cam.x += (x - this.cam.x) * kx;
    this.cam.y += (y - this.cam.y) * (1 - Math.exp(-dt * 4));
  }

  private backdrop(g: G) {
    const { width: W, height: H } = this.canvas;
    const shift = this.cam.x * this.scale * this.size.dpr;
    const img = this.painted;
    if (img) {
      const s = Math.max(H / img.height, (W * 0.8) / img.width) * 1.08;
      const iw = img.width * s;
      const lift = Math.max(-0.08, Math.min(0, -0.04 - this.cam.y / 60000)) * H;
      let x = -((shift * 0.16) % (iw * 2));
      if (x > 0) x -= iw * 2;
      // Every other one the other way round, so the edges meet.
      for (let i = 0; x < W; x += iw, i++) {
        if (x + iw < 0) continue;
        g.save();
        g.translate(i % 2 ? x + iw : x, lift);
        if (i % 2) g.scale(-1, 1);
        g.drawImage(img, 0, 0, iw + 1, img.height * s);
        g.restore();
      }
      return;
    }
    const L = this.look;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, L.sky[0]);
    sky.addColorStop(1, L.sky[1]);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    if (L.far === 'tents') {
      g.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 46; i++) g.fillRect(noise(i, 1) * W, noise(i, 2) * H * 0.6, 2 * this.size.dpr, 2 * this.size.dpr);
    } else {
      g.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 6; i++) {
        const cx = ((noise(i, 3) * W * 1.6 - shift * 0.05 + i * 5000) % (W * 1.4)) - W * 0.2;
        const cy = H * (0.08 + noise(i, 4) * 0.28);
        const r = H * (0.03 + noise(i, 5) * 0.025);
        g.beginPath();
        for (const [dx, q] of [[-1.3, 0.8], [0, 1.2], [1.3, 0.85]]) g.ellipse(cx + dx * r, cy, r * q * 1.2, r * q, 0, 0, TAU);
        g.fill();
      }
    }
    L.hills.forEach((colour, row) => {
      g.fillStyle = colour;
      const span = H * (row ? 0.42 : 0.6);
      const off = shift * (row ? 0.22 : 0.1);
      const base = H * (row ? 0.86 : 0.74);
      for (let i = Math.floor(off / span) - 1; i * span - off < W + span; i++) {
        const x = i * span - off;
        const tall = span * (0.35 + noise(i, row + 9) * 0.4);
        g.beginPath();
        if (L.far === 'round') g.ellipse(x + span / 2, base + tall * 0.5, span * 0.75, tall * 1.1, 0, 0, TAU);
        else if (L.far === 'peaks') {
          g.moveTo(x - span * 0.25, base + span);
          g.lineTo(x + span / 2, base - tall);
          g.lineTo(x + span * 1.25, base + span);
        } else if (L.far === 'boxes') g.roundRect(x + span * 0.1, base - tall, span * 0.8, H, span * 0.08);
        else if (L.far === 'trees') {
          g.ellipse(x + span / 2, base - tall * 0.7, span * 0.55, span * 0.42, 0, 0, TAU);
          g.rect(x + span * 0.42, base - tall * 0.7, span * 0.16, H);
        } else {
          g.moveTo(x, base);
          g.lineTo(x + span / 2, base - tall);
          g.lineTo(x + span, base);
          g.lineTo(x + span * 0.9, H);
          g.lineTo(x + span * 0.1, H);
        }
        g.fill();
      }
      g.fillRect(0, base + span * 0.45, W, H);
    });
  }

  // ---------------------------------------------------------------- the ground

  private ground(g: G, w: World, seen: { l: number; r: number; t: number; b: number }, k: number, ox: number, oy: number) {
    const px = Math.max(8, Math.round(T * k));
    g.setTransform(1, 0, 0, 1, 0, 0);
    w.rooms.forEach((r, i) => {
      if (r.x1 * T < seen.l || r.x0 * T > seen.r) return;
      let c = this.rooms.get(i);
      if (!c) {
        if (this.rooms.size > 4) this.rooms.delete(this.rooms.keys().next().value as number);
        c = this.paintRoom(w, i, px);
        this.rooms.set(i, c);
      }
      const [x0, x1] = [Math.round(r.x0 * T * k + ox), Math.round(r.x1 * T * k + ox)];
      const [y0, y1] = [Math.round(-6 * T * k + oy), Math.round((w.h + 8) * T * k + oy)];
      g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
    });
    // Before the start and after the end there is wall.
    const L = this.look;
    g.fillStyle = L.body;
    const left = Math.round(ox);
    if (left > 0) g.fillRect(0, 0, left, this.canvas.height);
    const right = Math.round(w.w * T * k + ox);
    if (right < this.canvas.width) g.fillRect(right, 0, this.canvas.width - right, this.canvas.height);
  }

  /** A room's ground, once: from 6 rows above the level to 8 below. */
  private paintRoom(w: World, i: number, px: number): HTMLCanvasElement {
    const r = w.rooms[i];
    const L = this.look;
    const c = document.createElement('canvas');
    const rows = w.h + 14;
    c.width = (r.x1 - r.x0) * px;
    c.height = rows * px;
    const g = c.getContext('2d') as G;
    const at = (x: number, y: number) => (x < 0 || x >= w.w ? '#' : w.rows[Math.max(0, Math.min(w.h - 1, y))][x]);
    const hard = (x: number, y: number) => '#~'.includes(at(x, y));
    const u = px / T;
    for (let y = -6; y < w.h + 8; y++) {
      for (let x = r.x0; x < r.x1; x++) {
        const t = at(x, y);
        const X = (x - r.x0) * px;
        const Y = (y + 6) * px;
        if (hard(x, y)) {
          const ice = t === '~';
          const [up, left, right, down] = [!hard(x, y - 1), !hard(x - 1, y), !hard(x + 1, y), !hard(x, y + 1)];
          const q = px * 0.28;
          g.fillStyle = L.body;
          g.beginPath();
          g.roundRect(X, Y, px + 0.5, px + 0.5, [up && left ? q : 0, up && right ? q : 0, down && right ? q : 0, down && left ? q : 0]);
          g.fill();
          g.save();
          g.clip();
          g.fillStyle = L.mark;
          for (let j = 0; j < 3; j++) {
            const n = noise(x * 3 + j, y * 7);
            g.beginPath();
            if (L.far === 'boxes') g.rect(X, Y + px * (0.31 * j + 0.3), px, 1.5 * u);
            else g.ellipse(X + noise(n, x + j) * px, Y + (0.3 + noise(y, n) * 0.7) * px, (2 + n * 3) * u, (1.5 + n * 2) * u, 0, 0, TAU);
            g.fill();
          }
          // Darker the deeper it goes, and at a wall's foot.
          let deep = 0;
          while (deep < 5 && hard(x, y - deep - 1)) deep++;
          g.fillStyle = L.dark;
          g.globalAlpha = Math.min(0.5, deep * 0.1);
          g.fillRect(X, Y, px + 1, px + 1);
          g.globalAlpha = 0.55;
          const e = 2.6 * u;
          if (left) g.fillRect(X, Y, e, px + 1);
          if (right) g.fillRect(X + px - e, Y, e + 1, px + 1);
          if (down) g.fillRect(X, Y + px - e, px + 1, e + 1);
          g.globalAlpha = 1;
          if (up) {
            const high = px * (ice ? 0.42 : 0.3);
            g.fillStyle = ice ? '#7fd0f7' : L.edge;
            g.fillRect(X, Y, px + 1, high + 2.5 * u);
            g.fillStyle = ice ? '#c8f0ff' : L.top;
            g.fillRect(X, Y, px + 1, high);
            if (!ice) {
              g.fillStyle = L.top;
              for (let j = 0; j < 3; j++) {
                g.beginPath();
                g.ellipse(X + (j + 0.5) * (px / 3), Y + high, px / 6, (3 + noise(x, j) * 3.5) * u, 0, 0, TAU);
                g.fill();
              }
            }
            g.fillStyle = 'rgba(255,255,255,.5)';
            g.fillRect(X, Y, px + 1, 2 * u);
            if (ice) {
              g.strokeStyle = 'rgba(255,255,255,.95)';
              g.lineWidth = 2 * u;
              g.beginPath();
              const s = noise(x, 5) * 0.5;
              g.moveTo(X + px * (0.15 + s), Y + px * 0.33);
              g.lineTo(X + px * (0.33 + s), Y + px * 0.12);
              g.stroke();
            }
          }
          g.restore();
          // Tufts and flowers on top, only for looks.
          if (up && !ice && y >= 0 && at(x, y - 1) === '.' && noise(x, y + 40) > 0.62) this.sprig(g, X + px * (0.25 + noise(x, 8) * 0.5), Y + 2 * u, u * (0.8 + noise(x, 9) * 0.5), noise(x, 11));
        } else if (t === '^') {
          g.lineJoin = 'round';
          for (let j = 0; j < 2; j++) {
            g.fillStyle = '#eef1f8';
            g.strokeStyle = '#3c4463';
            g.lineWidth = 2 * u;
            g.beginPath();
            g.moveTo(X + (j * 0.5 + 0.03) * px, Y + px + 2);
            g.lineTo(X + (j * 0.5 + 0.25) * px, Y + px * 0.42);
            g.lineTo(X + (j * 0.5 + 0.47) * px, Y + px + 2);
            g.closePath();
            g.fill();
            g.stroke();
            g.fillStyle = '#e8453c';
            g.beginPath();
            g.moveTo(X + (j * 0.5 + 0.17) * px, Y + px * 0.63);
            g.lineTo(X + (j * 0.5 + 0.25) * px, Y + px * 0.42);
            g.lineTo(X + (j * 0.5 + 0.33) * px, Y + px * 0.63);
            g.fill();
          }
        } else if (t === '=') {
          g.fillStyle = L.wood;
          g.strokeStyle = L.dark;
          g.lineWidth = 2 * u;
          g.beginPath();
          g.roundRect(X + u, Y + u, px - 2 * u, 10 * u, 4 * u);
          g.fill();
          g.stroke();
          g.fillStyle = 'rgba(255,255,255,.4)';
          g.fillRect(X + 4 * u, Y + 3 * u, px - 8 * u, 2 * u);
        }
      }
    }
    return c;
  }
  private sprig(g: G, x: number, y: number, u: number, n: number) {
    const L = this.look;
    g.lineCap = 'round';
    g.strokeStyle = L.edge;
    g.lineWidth = 2 * u;
    const tall = (7 + n * 6) * u;
    if (L.far === 'peaks') {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(x, y, 7 * u, 4 * u, 0, 0, TAU);
      g.fill();
      return;
    }
    g.beginPath();
    for (const d of [-4, 0, 4]) {
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (d * u) / 2, y - tall / 2, x + d * u, y - tall * (d ? 0.75 : 1));
    }
    g.stroke();
    if (n > 0.35) {
      g.fillStyle = ['#ff7aa8', '#ffffff', '#ffd23f', '#c79bff'][Math.floor(n * 17) % 4];
      g.beginPath();
      g.arc(x, y - tall, 3.4 * u, 0, TAU);
      g.fill();
    }
  }

  // ---------------------------------------------------------------- what moves

  /** Doors go behind the ground's edge, so they seem to slide into it. */
  private gates(g: G, w: World, s: Sim, seen: { l: number; r: number; t: number; b: number }) {
    w.rooms.forEach((r, i) => {
      if (r.x1 * T < seen.l || r.x0 * T > seen.r) return;
      for (const letter of ['D', 'E', 'L'] as const) {
        for (let x = r.x0; x < r.x1; x++) {
          let top = -1;
          let bottom = -1;
          for (let y = 0; y < w.h; y++) {
            if (w.rows[y][x] !== letter) continue;
            if (top < 0) top = y;
            bottom = y;
          }
          if (top < 0) continue;
          const open = letter === 'L' ? s.keys[r.key] === 9 : (s.open[i] & (letter === 'D' ? 1 : 2)) > 0;
          const X = x * T;
          const [Y, B] = [(top === 0 ? -8 : top) * T, (bottom + 1) * T];
          const [light, dark] = letter === 'L' ? ['#ffb52e', '#7a4a00'] : COLOUR[letter];
          g.lineWidth = 2.5;
          if (open) {
            // Only its frame is left.
            g.globalAlpha = 0.55;
            g.strokeStyle = light;
            g.setLineDash([6, 6]);
            g.strokeRect(X + 5, Y, T - 10, B - Y);
            g.setLineDash([]);
            g.globalAlpha = 1;
            continue;
          }
          g.fillStyle = light;
          g.strokeStyle = dark;
          g.fillRect(X + 4, Y, T - 8, B - Y);
          g.fillStyle = 'rgba(255,255,255,.35)';
          g.fillRect(X + 7, Y, 4, B - Y);
          g.strokeRect(X + 4, Y, T - 8, B - Y);
          g.fillStyle = dark;
          if (letter === 'L') {
            const cy = B - 1.4 * T;
            g.beginPath();
            g.arc(X + T / 2, cy, 6.5, 0, TAU);
            g.moveTo(X + T / 2 - 3, cy);
            g.lineTo(X + T / 2 + 3, cy);
            g.lineTo(X + T / 2 + 5, cy + 16);
            g.lineTo(X + T / 2 - 5, cy + 16);
            g.fill();
          } else {
            for (let y = B - T / 2; y > Y; y -= T) {
              g.beginPath();
              if (letter === 'D') g.arc(X + T / 2, y, 5, 0, TAU);
              else {
                g.moveTo(X + T / 2, y - 6);
                g.lineTo(X + T / 2 + 6, y + 5);
                g.lineTo(X + T / 2 - 6, y + 5);
              }
              g.fill();
            }
          }
        }
      }
    });
  }

  private things(g: G, w: World, s: Sim, v: TiedView, seen: { l: number; r: number; t: number; b: number }) {
    const L = this.look;
    const vis = (x: number) => x > seen.l - 3 * T && x < seen.r + 3 * T;
    // Flags at each room's start: down until both have passed.
    w.rooms.forEach((r, i) => {
      const x = (r.x0 + 0.9) * T;
      if (!vis(x)) return;
      const y = r.floor * T;
      const up = i <= v.at;
      g.strokeStyle = '#5b3a1c';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y - 58);
      g.stroke();
      g.strokeStyle = '#f6e2bd';
      g.lineWidth = 2;
      g.stroke();
      const fy = up ? y - 56 : y - 26;
      const wave = Math.sin(this.time * 4 + i) * 3;
      g.fillStyle = up ? '#3fbf57' : '#c9ced9';
      g.strokeStyle = up ? '#14602a' : '#6b7388';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 2, fy);
      g.quadraticCurveTo(x + 14, fy - 4 + wave, x + 27, fy + 3 + wave);
      g.lineTo(x + 22, fy + 10 + wave);
      g.lineTo(x + 27, fy + 18 + wave);
      g.quadraticCurveTo(x + 14, fy + 12 + wave, x + 2, fy + 18);
      g.closePath();
      g.fill();
      g.stroke();
    });
    // Tiles that change.
    const [x0, x1] = [Math.max(0, Math.floor(seen.l / T)), Math.min(w.w - 1, Math.ceil(seen.r / T))];
    for (let y = 0; y < w.h; y++) {
      const row = w.rows[y];
      for (let x = x0; x <= x1; x++) {
        const t = row[x];
        const X = x * T;
        const Y = y * T;
        if (t === 'B') {
          const on = (s.open[w.col[x]] & 1) > 0;
          g.globalAlpha = on ? 1 : 0.3;
          g.fillStyle = on ? '#ffd23f' : '#ffffff';
          g.strokeStyle = '#8a5a00';
          g.lineWidth = 2;
          g.setLineDash(on ? [] : [5, 5]);
          g.beginPath();
          g.roundRect(X + 1, Y + 1, T - 2, 14, 4);
          g.fill();
          g.stroke();
          g.setLineDash([]);
          g.globalAlpha = 1;
        } else if (t === 'P' || t === 'Q') {
          const b = beat(t === 'P' ? 0 : 1, s.n);
          const [light, dark] = t === 'P' ? ['#ff7ab8', '#8a1f57'] : ['#46d0c0', '#0d5f57'];
          // Going soon: it blinks. Coming soon: its outline fills up.
          const soon = b.on && b.left < 50 && Math.floor(b.left / 8) % 2 === 0;
          g.strokeStyle = dark;
          g.lineWidth = 2.5;
          g.globalAlpha = b.on ? (soon ? 0.55 : 1) : 0.4;
          g.beginPath();
          g.roundRect(X + 1.5, Y + 1.5, T - 3, T - 3, 7);
          if (b.on) {
            g.fillStyle = light;
            g.fill();
          } else {
            g.setLineDash([5, 5]);
            g.save();
            g.clip();
            g.fillStyle = light;
            const full = Math.max(0, 1 - b.left / 110) * T;
            g.fillRect(X, Y + T - full, T, full);
            g.restore();
          }
          g.stroke();
          g.setLineDash([]);
          g.fillStyle = dark;
          if (b.on) {
            star(g, X + T / 2, Y + T / 2, 7);
            g.fill();
          }
          g.globalAlpha = 1;
        } else if (t === '%') {
          const at = s.crumbs.find((c) => c[0] === y * w.w + x);
          const age = at ? s.n - at[1] : 0;
          if (at && age >= CRUMBLE_AT) {
            const drop = age - CRUMBLE_AT;
            if (drop > 26) continue;
            g.globalAlpha = 1 - drop / 26;
            this.cracked(g, X, Y + drop * drop * 0.12, L, 1);
            g.globalAlpha = 1;
          } else this.cracked(g, X + (at ? Math.sin(age * 1.9) * 1.6 : 0), Y, L, at ? age / CRUMBLE_AT : 0);
        } else if (t === 'S') {
          const since = this.time - (this.springs.get(x) ?? -9);
          const push = since < 0.35 ? Math.sin((since / 0.35) * Math.PI) * 14 : 0;
          const top = Y + 16 - push;
          g.strokeStyle = '#6b7388';
          g.lineWidth = 3;
          g.beginPath();
          for (let j = 0; j <= 4; j++) g.lineTo(X + (j % 2 ? 24 : 8), Y + T - ((Y + T - top) * j) / 4);
          g.stroke();
          g.fillStyle = '#ff5d5d';
          g.strokeStyle = '#7d1414';
          g.lineWidth = 2.5;
          g.beginPath();
          g.roundRect(X + 1, top - 7, T - 2, 9, 4);
          g.fill();
          g.stroke();
        } else if (t === 'G') this.arch(g, X + T / 2, Y + T);
      }
    }
    // Buttons.
    for (const b of w.buttons) {
      const X = b.x * T;
      if (!vis(X)) continue;
      const Y = (b.y + 1) * T;
      const [light, dark] = b.group ? COLOUR.E : COLOUR.D;
      const down = (s.open[b.room] & (1 << b.group)) > 0 && this.over(s, X, Y);
      const high = down || (b.sticky && s.stuck[b.room] & (1 << b.group)) ? 3 : 9;
      g.fillStyle = '#e8ebf4';
      g.strokeStyle = '#3c4463';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(X - 1, Y - 4, T + 2, 5, 2);
      g.fill();
      g.stroke();
      g.fillStyle = light;
      g.strokeStyle = dark;
      g.beginPath();
      g.roundRect(X + (b.heavy ? 1 : 5), Y - 4 - high, T - (b.heavy ? 2 : 10), high, [6, 6, 0, 0]);
      g.fill();
      g.stroke();
      // What it is: a dot or a triangle to match its door, and a weight on Noodle's.
      if (!down) {
        const bob = Math.sin(this.time * 3 + b.x) * 2;
        const cy = Y - 32 + bob;
        g.fillStyle = 'rgba(255,255,255,.9)';
        g.strokeStyle = dark;
        g.beginPath();
        g.roundRect(X + T / 2 - 12, cy - 11, 24, 21, 8);
        g.fill();
        g.stroke();
        g.fillStyle = dark;
        g.beginPath();
        if (b.heavy) {
          g.moveTo(X + 9, cy + 6);
          g.lineTo(X + 12, cy - 3);
          g.lineTo(X + 20, cy - 3);
          g.lineTo(X + 23, cy + 6);
          g.moveTo(X + 19, cy - 5);
          g.arc(X + 16, cy - 5, 3, 0, TAU);
        } else if (b.group) {
          g.moveTo(X + 16, cy - 6);
          g.lineTo(X + 22, cy + 5);
          g.lineTo(X + 10, cy + 5);
        } else g.arc(X + 16, cy - 0.5, 5, 0, TAU);
        g.fill();
      }
    }
    // Ferries.
    for (const f of w.ferries) {
      const X = ferryX(f, s.n);
      if (!vis(X)) continue;
      const Y = f.y * T;
      g.strokeStyle = 'rgba(255,255,255,.6)';
      g.lineWidth = 3;
      g.setLineDash([3, 9]);
      g.beginPath();
      g.moveTo(f.x0 * T + (f.n * T) / 2, Y + 12);
      g.lineTo(f.x1 * T - (f.n * T) / 2, Y + 12);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = L.wood;
      g.strokeStyle = L.dark;
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(X + 1, Y, f.n * T - 2, 17, 7);
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fillRect(X + 8, Y + 3, f.n * T - 16, 3);
      g.fillStyle = '#4a5578';
      for (const q of [0.2, 0.8]) {
        g.save();
        g.translate(X + f.n * T * q, Y + 21);
        g.rotate(X / 9);
        g.beginPath();
        g.arc(0, 0, 7, 0, TAU);
        g.fill();
        g.fillStyle = '#c9d1e6';
        g.fillRect(-1, -5, 2, 10);
        g.fillStyle = '#4a5578';
        g.restore();
      }
    }
    // Boxes.
    s.c.forEach((c) => {
      if (!vis(c.x)) return;
      const [X, Y] = [c.x - 14, c.y - 32];
      g.fillStyle = '#d99a4e';
      g.strokeStyle = '#5b3410';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(X, Y, 28, 32, 4);
      g.fill();
      g.stroke();
      g.strokeStyle = '#a86a26';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(X + 6, Y + 7);
      g.lineTo(X + 22, Y + 25);
      g.moveTo(X + 22, Y + 7);
      g.lineTo(X + 6, Y + 25);
      g.stroke();
      g.strokeStyle = '#5b3410';
      g.lineWidth = 1.5;
      g.strokeRect(X + 4, Y + 4, 20, 24);
    });
    // Keys and beads.
    w.keys.forEach(([x, y], i) => {
      const k = s.keys[i];
      if (k === 9) return;
      const at = k < 0 ? { x: (x + 0.5) * T, y: (y + 0.5) * T + Math.sin(this.time * 3) * 3 } : { x: this.run.at(k as Role).x, y: this.run.at(k as Role).y - HERO[k as Role].h - 16 };
      if (vis(at.x)) this.goldKey(g, at.x, at.y);
    });
    w.beads.forEach(([x, y], i) => {
      const got = (s.beads >> i) & 1;
      if (got && !this.beads.has(i)) this.beads.set(i, this.time);
      const since = got ? this.time - (this.beads.get(i) ?? 0) : 0;
      const X = (x + 0.5) * T;
      if ((got && since > 0.5) || !vis(X)) return;
      const Y = (y + 0.5) * T + Math.sin(this.time * 2.6 + x) * 3 - since * 60;
      if (got && since < 0.05) this.burst(X, Y, 14);
      g.globalAlpha = got ? 1 - since * 2 : 1;
      const shine = g.createRadialGradient(X - 3, Y - 4, 1, X, Y, 12);
      shine.addColorStop(0, '#fffbe0');
      shine.addColorStop(0.45, '#ffcf2e');
      shine.addColorStop(1, '#e08a00');
      g.fillStyle = 'rgba(255,225,90,.35)';
      g.beginPath();
      g.arc(X, Y, 15 + Math.sin(this.time * 4) * 1.5, 0, TAU);
      g.fill();
      g.fillStyle = shine;
      g.strokeStyle = '#8a4b00';
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(X, Y, 10.5, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = '#8a4b00';
      g.beginPath();
      g.arc(X, Y, 2.8, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    });
  }
  private over(s: Sim, X: number, Y: number) {
    return [...s.p, ...s.c].some((b) => Math.abs(b.x - X - T / 2) < 28 && Math.abs(b.y - Y) < 14);
  }
  private cracked(g: G, X: number, Y: number, L: Look, bad: number) {
    g.fillStyle = L.wood;
    g.strokeStyle = L.dark;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(X + 1, Y + 1, T - 2, T - 6, 6);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(X + 8, Y + 2);
    g.lineTo(X + 13, Y + 10);
    g.lineTo(X + 9, Y + 17);
    g.moveTo(X + 22, Y + 25);
    g.lineTo(X + 19, Y + 16);
    g.lineTo(X + 25, Y + 9);
    if (bad > 0.3) {
      g.moveTo(X + 13, Y + 10);
      g.lineTo(X + 19, Y + 16);
    }
    g.stroke();
  }
  private goldKey(g: G, x: number, y: number) {
    g.save();
    g.translate(x, y);
    g.rotate(-0.5);
    for (const [colour, wide] of [['#7a4a00', 8], ['#ffc72e', 4]] as const) {
      g.strokeStyle = colour;
      g.lineWidth = wide;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(-7, 0, 6, 0, TAU);
      g.moveTo(-1, 0);
      g.lineTo(14, 0);
      g.moveTo(9, 0);
      g.lineTo(9, 6);
      g.moveTo(14, 0);
      g.lineTo(14, 6);
      g.stroke();
    }
    g.restore();
  }
  private arch(g: G, x: number, y: number) {
    const [wide, high] = [66, 104];
    g.lineCap = 'butt';
    for (const [colour, line] of [['#5b1a2c', 15], ['#ffffff', 11]] as const) {
      g.strokeStyle = colour;
      g.lineWidth = line;
      g.beginPath();
      g.moveTo(x - wide, y);
      g.lineTo(x - wide, y - high + 40);
      g.quadraticCurveTo(x, y - high - 34, x + wide, y - high + 40);
      g.lineTo(x + wide, y);
      g.stroke();
    }
    g.setLineDash([12, 12]);
    g.strokeStyle = '#ff5d7a';
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#ffd23f';
    g.strokeStyle = '#8a5a00';
    g.lineWidth = 2.5;
    star(g, x, y - high + 2, 17, Math.sin(this.time * 2) * 0.12);
    g.fill();
    g.stroke();
  }

  // ---------------------------------------------------------------- the two

  private pair(g: G, s: Sim, v: TiedView, pos: { x: number; y: number }[], dt: number) {
    const mid = ([0, 1] as const).map((r) => ({ x: pos[r].x, y: pos[r].y - HERO[r].tie }));
    const far = Math.hypot(mid[1].x - mid[0].x, mid[1].y - mid[0].y);
    const pull = Math.max(0, Math.min(1, (far - ROPE * 0.72) / (ROPE * 0.26)));
    this.hang(mid[0], mid[1], dt);
    const seat = (r: Role) => (v.w === r ? 0 : 1);
    this.happy = Math.max(0, this.happy - dt);
    const order: Role[] = this.run.role ? [0, 1] : [1, 0];
    const ropes: [number, number] = [v.s[seat(0)][4], v.s[seat(1)][4]];
    for (const r of order) {
      const b = s.p[r];
      const p = pos[r];
      const speed = Math.min(1, Math.abs(b.vx) / 150);
      this.walk[r] += speed * dt * 15;
      this.squash[r] *= Math.exp(-dt * 9);
      const pose: Pose = {
        ...STAND, face: b.face || 1, walk: this.walk[r], speed: b.g ? speed : 0, air: !b.g || b.out > 0, vy: b.vy, brace: b.br > 0, squash: this.squash[r],
        strain: pull > 0.9 && !b.out && (b.br > 0 || (b.g > 0 && b.dir !== 0 && speed < 0.75)), happy: this.happy > 0, blink: (this.time * 0.37 + r * 0.4) % 1.6 < 0.05,
      };
      g.save();
      if (b.out) {
        // On a balloon.
        const sway = Math.sin(this.time * 5) * 4;
        g.strokeStyle = '#ffffff';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(p.x, p.y - HERO[r].h);
        g.lineTo(p.x + sway, p.y - HERO[r].h - 26);
        g.stroke();
        this.balloon(g, p.x + sway, p.y - HERO[r].h - 46, r ? '#ff7a6b' : '#5fb0ff');
      }
      g.translate(p.x, p.y);
      if (v.s[seat(r)][3] && this.run.away) g.globalAlpha = 0.7;
      drawHero(g, r, pose);
      g.restore();
    }
    drawRope(g, this.knots, ropes, pull);
    // Names, and who I am while it is new.
    g.textAlign = 'center';
    for (const r of [0, 1] as const) {
      const mine = r === this.run.role;
      const p = pos[r];
      const top = p.y - HERO[r].h - (s.p[r].out ? 78 : s.keys.includes(r) ? 34 : 14);
      const early = this.time - this.started < 9;
      if (mine && !early) {
        g.fillStyle = '#ffffff';
        g.strokeStyle = HERO[r].line;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(p.x - 6, top - 4);
        g.lineTo(p.x + 6, top - 4);
        g.lineTo(p.x, top + 4);
        g.closePath();
        g.fill();
        g.stroke();
        continue;
      }
      const words = mine ? 'You' : this.names[seat(r)];
      if (!words) continue;
      const size = Math.max(11, 13 / this.scale);
      g.font = `700 ${size}px "Baloo 2", system-ui, sans-serif`;
      const wide = g.measureText(words).width + size;
      g.fillStyle = HERO[r].dark;
      g.beginPath();
      g.roundRect(p.x - wide / 2, top - size * 1.1, wide, size * 1.5, size * 0.75);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = mine ? 2 : 1;
      g.stroke();
      g.fillStyle = '#fff';
      g.fillText(words, p.x, top);
    }
  }
  private balloon(g: G, x: number, y: number, colour: string) {
    g.fillStyle = colour;
    g.strokeStyle = 'rgba(40,20,40,.6)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, 17, 21, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.beginPath();
    g.ellipse(x - 6, y - 8, 4, 6, 0.5, 0, TAU);
    g.fill();
  }

  /** The rope as 13 knots that hang and swing between the two (only for looks: the pull is in the shared steps). */
  private hang(a: { x: number; y: number }, b: { x: number; y: number }, dt: number) {
    const n = 12;
    if (this.knots.length !== n + 1 || Math.hypot(this.knots[0].x - a.x, this.knots[0].y - a.y) > 4 * T) {
      this.knots = Array.from({ length: n + 1 }, (_, i) => {
        const [x, y] = [a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n];
        return { x, y, px: x, py: y };
      });
    }
    const k = this.knots;
    const fall = 700 * Math.min(dt, 0.03) ** 2;
    for (let i = 1; i < n; i++) {
      const p = k[i];
      const [vx, vy] = [(p.x - p.px) * 0.94, (p.y - p.py) * 0.94];
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + fall;
    }
    const long = (ROPE * 0.98) / n;
    // The lowest it may hang: the ground under each half.
    const floor = [a.y + HERO[0].tie - 3, b.y + HERO[1].tie - 3];
    for (let q = 0; q < 10; q++) {
      Object.assign(k[0], a);
      Object.assign(k[n], b);
      for (let i = 0; i < n; i++) {
        const [p, r] = [k[i], k[i + 1]];
        const [dx, dy] = [r.x - p.x, r.y - p.y];
        const d = Math.hypot(dx, dy) || 0.01;
        if (d <= long) continue;
        const f = ((d - long) / d) * 0.5;
        if (i) {
          p.x += dx * f;
          p.y += dy * f;
        }
        if (i < n - 1) {
          r.x -= dx * f;
          r.y -= dy * f;
        }
      }
      for (let i = 1; i < n; i++) {
        const low = Math.max(floor[0], floor[1]);
        const mine = i <= n / 3 ? floor[0] : i >= (2 * n) / 3 ? floor[1] : low;
        if (k[i].y > mine) k[i].y = mine;
      }
    }
  }

  private sparks(g: G, dt: number) {
    this.bits = this.bits.filter((b) => (b.left -= dt) > 0);
    for (const b of this.bits) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += (b.kind === 'dot' ? 60 : 320) * dt;
      b.spin += dt * 6;
      g.globalAlpha = Math.min(1, (b.left / b.life) * 1.6);
      g.fillStyle = b.colour;
      if (b.kind === 'star') star(g, b.x, b.y, b.size * 1.5, b.spin);
      else if (b.kind === 'paper') {
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.spin);
        g.fillRect(-b.size, -b.size / 2, b.size * 2, b.size * Math.abs(Math.cos(b.spin)) + 0.5);
        g.restore();
        continue;
      } else {
        g.beginPath();
        g.arc(b.x, b.y, b.size, 0, TAU);
      }
      g.fill();
    }
    g.globalAlpha = 1;
  }

  /** For tests: where the two are drawn on the screen. */
  onScreen(role: Role) {
    const p = this.run.at(role);
    return { x: (p.x - this.cam.x) * this.scale + this.size.w / 2, y: (p.y - this.cam.y) * this.scale + this.size.h / 2 };
  }
}
