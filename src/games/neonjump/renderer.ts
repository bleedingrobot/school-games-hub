/**
 * Draws a Neon Jump run on a Canvas 2D (docs/NEONJUMP-PLAN.md section 6). Drawing never changes the physics: it reads the
 * engine's state and the drawing helpers in shared/neonjump/engine.ts.
 *
 * Layers, back to front: the level's painting (cover, drifting slowly), a drawn mid layer of neon circuit towers, the
 * level's tiles as glowing neon outlines, moving things, doors and signs, stations, the portal, items, enemies and the
 * boss, Bit Bot, the effects, and a near layer of glowing cables. Level 9 is dark apart from a circle round the visor.
 *
 * Kept quick on Chromebooks: the tiles are drawn once into cached chunks (that is where shadowBlur is used), the mid and
 * near layers are cached strips, and every glow is a pre-made sprite drawn with 'lighter'.
 */
import { CRUMBLE_STEPS, FALL_DELAY, ROWS } from '../../../shared/neonjump/config';
import { bossAt, boltsAt, crumbleBroken, enemyAt, fallerTop, floorLit, laserOn, moverAt, portalOpen, type RunState } from '../../../shared/neonjump/engine';
import { tileAt, type Course } from '../../../shared/neonjump/levels';
import { artUrl, BACKDROPS, picture } from './art';
import type { Fx, ToScreen } from './effects';
import { drawBot, glow, tintOf, type BotLook, type BotPose } from './look';

const CH = (s: string) => s.charCodeAt(0);
const SOLID = new Set([CH('#'), CH('<'), CH('>'), CH('T')]);
const C = { oneway: CH('='), spike: CH('^'), laser: CH('L'), lbelt: CH('<'), rbelt: CH('>'), spring: CH('T'), fan: CH('F'), crumble: CH('%') };
/** Columns in one cached chunk of tiles. */
const CW = 12;

/** A small stable hash of a cell (for the circuit traces inside blocks). */
const hash = (c: number, r: number) => {
  let h = (c * 374761393 + r * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return (h ^ (h >>> 16)) >>> 0;
};

export interface BotDraw {
  pose: BotPose;
  /** Squash and stretch. */
  sx: number;
  sy: number;
  alpha: number;
  /** Extra size (the portal swallowing him) and turn. */
  scale: number;
  spin: number;
  /** Where he is drawn (normally the state's x and y). */
  x: number;
  y: number;
  hidden: boolean;
  /** 0 → 1 while beaming in after a bump. */
  beam: number;
}

export interface SceneInput {
  state: RunState;
  /** Real seconds (cosmetic animation only). */
  time: number;
  /** The camera's left edge (tiles) and zoom (1 = normal), zooming about the robot. */
  camX: number;
  zoom: number;
  shakeX: number;
  shakeY: number;
  bot: BotDraw;
  look: BotLook;
  /** Each door group's numbers (top lane first), or null when maths is off (the doors show arrows). */
  labels: ReadonlyArray<readonly (number | string)[]> | null;
  /** Each door group's question, shown on its floating sign. */
  signs: Array<string | null>;
  /** Right (true), wrong (false) or not known yet (null) for each picked door group. */
  doorRight: Array<boolean | null>;
  /** 0 → 1 the charge-up ring while docked at a station, or null. */
  charge: number | null;
  /** A glowing arrow at this column (the guided first go), or null. */
  arrow: number | null;
  /** 0 → 1 the boss's white hit flash. */
  bossFlash: number;
  fx: Fx;
  reduced: boolean;
  /** A full-screen colour flash: colour and strength 0 → 1. */
  flash: { colour: string; alpha: number } | null;
  /** 0 → 1 a screen-wide pulse from the robot (a right answer), or null. */
  pulse: number | null;
}

export class Scene {
  w = 1;
  h = 1;
  dpr = 1;
  /** One tile in CSS pixels, and the screen y of row 0. */
  T = 32;
  oy = 0;
  private tint;
  private chunks = new Map<number, HTMLCanvasElement>();
  private mid: HTMLCanvasElement | null = null;
  private near: HTMLCanvasElement | null = null;
  private dark: HTMLCanvasElement | null = null;
  private broken = new Set<number>();
  private small = false;

  constructor(readonly course: Course) {
    this.tint = tintOf(course.def.id);
  }

  resize(w: number, h: number, dpr: number): void {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = dpr;
    // The whole level height always shows (14 rows and a band for the clock), at least 16 columns across.
    this.T = Math.max(12, Math.min(this.h / 15.2, this.w / 16));
    this.oy = this.h - ROWS * this.T;
    this.small = this.w * dpr < 1100;
    this.chunks.clear();
    this.mid = this.near = this.dark = null;
  }

  /** How many columns fit across. */
  get cols(): number {
    return this.w / this.T;
  }

  private make(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const ctx = c.getContext('2d');
    return ctx ? [c, ctx] : null;
  }

  /* ---------------------------------------------------------------------------------------------- cached layers -- */

  /** The level's tiles for columns k·CW … as glowing neon outlines, drawn once. */
  private chunk(k: number): HTMLCanvasElement | null {
    const hit = this.chunks.get(k);
    if (hit) return hit;
    const q = Math.min(this.dpr, 1.5);
    const T = this.T;
    const made = this.make(CW * T * q + 2 * T * q, ROWS * T * q);
    if (!made) return null;
    const [cv, ctx] = made;
    ctx.scale(q, q);
    ctx.translate(T, 0);
    const course = this.course;
    const { a, b, fill } = this.tint;
    const c0 = k * CW;
    const solid = (c: number, r: number) => SOLID.has(tileAt(course, c, r));
    // Fills, and circuit traces inside the blocks.
    for (let c = c0 - 1; c <= c0 + CW; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (!solid(c, r)) continue;
        const x = (c - c0) * T;
        const y = r * T;
        ctx.fillStyle = 'rgba(6, 4, 22, 0.9)';
        ctx.fillRect(x, y, T + 0.5, T + 0.5);
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, T + 0.5, T + 0.5);
        const h = hash(c, r);
        if (solid(c, r - 1) && h % 3 === 0) {
          ctx.strokeStyle = b;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 1;
          ctx.beginPath();
          const px = x + T * (0.2 + (h % 5) * 0.12);
          ctx.moveTo(px, y);
          ctx.lineTo(px, y + T * 0.5);
          ctx.lineTo(px + T * 0.3 * (h % 2 ? 1 : -1), y + T * 0.75);
          ctx.stroke();
          ctx.fillStyle = b;
          ctx.fillRect(px + T * 0.3 * (h % 2 ? 1 : -1) - 2, y + T * 0.75 - 2, 4, 4);
          ctx.globalAlpha = 1;
        }
      }
    }
    // Outlines: every block edge that faces open space.
    const edges = new Path2D();
    const tops = new Path2D();
    for (let c = c0 - 1; c <= c0 + CW; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (!solid(c, r)) continue;
        const x = (c - c0) * T;
        const y = r * T;
        if (!solid(c, r - 1)) {
          tops.moveTo(x, y + 1);
          tops.lineTo(x + T, y + 1);
        }
        if (!solid(c, r + 1) && r < ROWS - 1) {
          edges.moveTo(x, y + T - 1);
          edges.lineTo(x + T, y + T - 1);
        }
        if (!solid(c - 1, r)) {
          edges.moveTo(x + 1, y);
          edges.lineTo(x + 1, y + T);
        }
        if (!solid(c + 1, r)) {
          edges.moveTo(x + T - 1, y);
          edges.lineTo(x + T - 1, y + T);
        }
      }
    }
    ctx.lineCap = 'round';
    ctx.shadowColor = a;
    ctx.shadowBlur = T * 0.35;
    ctx.strokeStyle = a;
    ctx.lineWidth = Math.max(1.5, T * 0.07);
    ctx.globalAlpha = 0.8;
    ctx.stroke(edges);
    ctx.globalAlpha = 1;
    ctx.lineWidth = Math.max(2, T * 0.1);
    ctx.stroke(tops);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1, T * 0.03);
    ctx.stroke(tops);
    // One-way platforms, spikes and laser emitters.
    for (let c = c0 - 1; c <= c0 + CW; c++) {
      for (let r = 0; r < ROWS; r++) {
        const t = tileAt(course, c, r);
        const x = (c - c0) * T;
        const y = r * T;
        if (t === C.oneway) {
          ctx.fillStyle = 'rgba(10, 6, 30, 0.85)';
          ctx.fillRect(x, y, T, T * 0.22);
          ctx.shadowColor = b;
          ctx.shadowBlur = T * 0.3;
          ctx.strokeStyle = b;
          ctx.lineWidth = Math.max(1.5, T * 0.08);
          ctx.beginPath();
          ctx.moveTo(x, y + 1);
          ctx.lineTo(x + T, y + 1);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let i = 0; i < 3; i++) {
            ctx.moveTo(x + T * (0.15 + i * 0.3), y + T * 0.22);
            ctx.lineTo(x + T * (0.25 + i * 0.3), y + T * 0.38);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else if (t === C.spike) {
          ctx.shadowColor = '#ff3e6c';
          ctx.shadowBlur = T * 0.3;
          ctx.fillStyle = 'rgba(80, 6, 30, 0.9)';
          ctx.strokeStyle = '#ff4d7a';
          ctx.lineWidth = Math.max(1.5, T * 0.06);
          ctx.beginPath();
          for (let i = 0; i < 3; i++) {
            const sx = x + T * (0.05 + i * 0.3);
            ctx.moveTo(sx, y + T);
            ctx.lineTo(sx + T * 0.15, y + T * 0.42);
            ctx.lineTo(sx + T * 0.3, y + T);
          }
          ctx.fill();
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else if (t === C.laser) {
          const up = tileAt(course, c, r - 1) !== C.laser;
          const down = tileAt(course, c, r + 1) !== C.laser;
          ctx.fillStyle = '#2a0a18';
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 1.5;
          if (up) {
            ctx.fillRect(x + T * 0.25, y, T * 0.5, T * 0.18);
            ctx.strokeRect(x + T * 0.25, y, T * 0.5, T * 0.18);
          }
          if (down) {
            ctx.fillRect(x + T * 0.25, y + T * 0.82, T * 0.5, T * 0.18);
            ctx.strokeRect(x + T * 0.25, y + T * 0.82, T * 0.5, T * 0.18);
          }
        }
      }
    }
    if (this.chunks.size > 8) this.chunks.delete(this.chunks.keys().next().value as number);
    this.chunks.set(k, cv);
    return cv;
  }

  /** The mid layer: neon circuit towers, a strip that repeats. */
  private midLayer(): HTMLCanvasElement | null {
    if (this.mid) return this.mid;
    const q = Math.min(this.dpr, 1.25);
    const W = Math.round(this.w * 1.4);
    const made = this.make(W * q, this.h * q);
    if (!made) return null;
    const [cv, ctx] = made;
    ctx.scale(q, q);
    const { a, b } = this.tint;
    const base = this.oy + 12 * this.T;
    let seed = hash(this.course.def.n, 7);
    const rnd = () => {
      seed = hash(seed, 13);
      return (seed % 1000) / 1000;
    };
    ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += this.T * (2.2 + rnd() * 2)) {
      const tw = this.T * (1.4 + rnd() * 1.6);
      const th = this.h * (0.25 + rnd() * 0.45);
      const colour = rnd() < 0.5 ? a : b;
      ctx.fillStyle = 'rgba(8, 4, 26, 0.55)';
      ctx.fillRect(x, base - th, tw, th);
      ctx.shadowColor = colour;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = colour;
      ctx.globalAlpha = 0.35;
      ctx.strokeRect(x, base - th, tw, th);
      ctx.shadowBlur = 0;
      // windows and traces
      for (let wy = base - th + 8; wy < base - 6; wy += 14) {
        for (let wx = x + 6; wx < x + tw - 6; wx += 12) if (rnd() < 0.3) ctx.fillStyle = colour, ctx.fillRect(wx, wy, 4, 3);
      }
      ctx.beginPath();
      ctx.moveTo(x + tw / 2, base - th);
      ctx.lineTo(x + tw / 2, base - th - 14);
      ctx.lineTo(x + tw / 2 + 12, base - th - 22);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    this.mid = cv;
    return cv;
  }

  /** The near layer: glowing cables hanging from the top, a strip that repeats. */
  private nearLayer(): HTMLCanvasElement | null {
    if (this.near) return this.near;
    const q = Math.min(this.dpr, 1.25);
    const W = Math.round(this.w * 1.3);
    const H = Math.round(this.h * 0.3);
    const made = this.make(W * q, H * q);
    if (!made) return null;
    const [cv, ctx] = made;
    ctx.scale(q, q);
    const { a, b } = this.tint;
    let seed = hash(this.course.def.n, 99);
    const rnd = () => {
      seed = hash(seed, 31);
      return (seed % 1000) / 1000;
    };
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x0 = rnd() * W;
      const span = W * (0.2 + rnd() * 0.3);
      const sag = H * (0.3 + rnd() * 0.5);
      const colour = i % 2 ? a : b;
      ctx.shadowColor = colour;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 2 + rnd() * 2;
      for (const shift of [0, -W, W]) {
        ctx.beginPath();
        ctx.moveTo(x0 + shift, -4);
        ctx.quadraticCurveTo(x0 + shift + span / 2, sag * 2, x0 + shift + span, -4);
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    this.near = cv;
    return cv;
  }

  /** Level 9's darkness: black with a soft see-through circle in the middle, twice the screen so it can move. */
  private darkLayer(): HTMLCanvasElement | null {
    if (this.dark) return this.dark;
    const made = this.make(this.w * 2, this.h * 2);
    if (!made) return null;
    const [cv, ctx] = made;
    ctx.fillStyle = 'rgba(2, 1, 8, 0.94)';
    ctx.fillRect(0, 0, cv.width, cv.height);
    const r = this.T * 4.2;
    const g = ctx.createRadialGradient(this.w, this.h, r * 0.35, this.w, this.h, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
    this.dark = cv;
    return cv;
  }

  /* ------------------------------------------------------------------------------------------------------ draw -- */

  draw(ctx: CanvasRenderingContext2D, inp: SceneInput): void {
    const { course } = this;
    const s = inp.state;
    const T = this.T;
    const w = this.w;
    const h = this.h;
    const { a, b } = this.tint;
    const camX = inp.camX;
    const v: ToScreen = { x: (wx) => (wx - camX) * T, y: (wy) => this.oy + wy * T, T };
    const t = s.t;
    const time = inp.time;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#05030f';
    ctx.fillRect(0, 0, w, h);

    // Far: the painting, covering the screen, drifting slowly.
    const back = picture(backdropUrlPath(course.def.id, this.small));
    if (back) {
      const k = Math.max(w / back.naturalWidth, h / back.naturalHeight) * 1.12;
      const dw = back.naturalWidth * k;
      const dh = back.naturalHeight * k;
      const pan = dw - w;
      const u = inp.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.04 + camX * 0.012);
      ctx.drawImage(back, -pan * u, (h - dh) / 2, dw, dh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0a0624');
      g.addColorStop(1, '#1a0838');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, 'rgba(4, 2, 16, 0.2)');
    shade.addColorStop(1, 'rgba(4, 2, 16, 0.55)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);

    // Mid: circuit towers.
    const mid = this.midLayer();
    if (mid) {
      const mw = mid.width / Math.min(this.dpr, 1.25);
      const off = (((camX * T * 0.3) % mw) + mw) % mw;
      ctx.drawImage(mid, -off, 0, mw, h);
      ctx.drawImage(mid, mw - off, 0, mw, h);
    }

    // The world, zoomed about the robot (the boss intro) and shaken.
    ctx.save();
    ctx.translate(inp.shakeX, inp.shakeY);
    if (inp.zoom !== 1) {
      const fx = v.x(s.x);
      const fy = v.y(s.y - 1);
      ctx.translate(fx, fy);
      ctx.scale(inp.zoom, inp.zoom);
      ctx.translate(-fx, -fy);
    }
    const c0 = Math.max(0, Math.floor(camX) - 2);
    const c1 = Math.min(course.width - 1, Math.ceil(camX + this.cols) + 2);

    // Static tiles from the chunk cache.
    const q = Math.min(this.dpr, 1.5);
    for (let k = Math.floor(c0 / CW); k <= Math.floor(c1 / CW); k++) {
      const cv = this.chunk(k);
      if (cv) ctx.drawImage(cv, v.x(k * CW) - T, this.oy, cv.width / q, cv.height / q);
    }

    // Moving tiles.
    for (let c = c0; c <= c1; c++) {
      for (let r = 0; r < ROWS; r++) {
        const code = tileAt(course, c, r);
        const x = v.x(c);
        const y = v.y(r);
        if (code === C.lbelt || code === C.rbelt) {
          if (SOLID.has(tileAt(course, c, r - 1))) continue;
          const dir = code === C.rbelt ? 1 : -1;
          const shift = (((time * 3.5 * dir) % 1) + 1) % 1;
          ctx.strokeStyle = b;
          ctx.lineWidth = Math.max(1.5, T * 0.07);
          ctx.beginPath();
          for (let i = -1; i < 3; i++) {
            const cx = x + T * ((i + shift) / 2.5 + 0.2);
            if (cx < x || cx > x + T) continue;
            ctx.moveTo(cx - dir * T * 0.1, y + T * 0.15);
            ctx.lineTo(cx + dir * T * 0.05, y + T * 0.3);
            ctx.lineTo(cx - dir * T * 0.1, y + T * 0.45);
          }
          ctx.stroke();
        } else if (code === C.spring) {
          const squash = 0.5 + 0.5 * Math.abs(Math.sin(time * 4 + c));
          glow(ctx, '#ffe14d', x + T / 2, y, T * 0.8, 0.45);
          ctx.fillStyle = '#ffe14d';
          ctx.fillRect(x + T * 0.1, y - T * 0.12 * squash, T * 0.8, T * 0.14);
          ctx.strokeStyle = '#ffe14d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 4; i++) ctx.lineTo(x + T * (i % 2 ? 0.3 : 0.7), y + T * 0.05 + i * T * 0.14);
          ctx.stroke();
        } else if (code === C.fan) {
          // Air rising, and the fan itself at the foot of the column.
          if (tileAt(course, c, r + 1) !== C.fan) {
            ctx.save();
            ctx.translate(x + T / 2, y + T * 0.85);
            ctx.strokeStyle = '#bff6ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, T * 0.48, T * 0.12, 0, 0, Math.PI * 2);
            ctx.stroke();
            const spin = inp.reduced ? 0 : time * 14;
            for (let i = 0; i < 3; i++) {
              const ang = spin + (i * Math.PI * 2) / 3;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(ang) * T * 0.42, Math.sin(ang) * T * 0.1);
              ctx.stroke();
            }
            ctx.restore();
          }
          const n = inp.reduced ? 1 : 2;
          for (let i = 0; i < n; i++) {
            const k = ((time * 1.6 + i * 0.5 + (c % 3) * 0.33) % 1 + 1) % 1;
            glow(ctx, '#9fe8ff', x + T * (0.3 + 0.4 * ((i + c) % 2)), y + T * (1 - k), T * 0.14, 0.7 * (1 - k));
          }
        } else if (code === C.laser) {
          const on = laserOn(course, c, r, t);
          const soon = !on && laserOn(course, c, r, t + 20);
          const lx = x + T / 2;
          if (on) {
            glow(ctx, '#ff2d55', lx, y + T / 2, T * 0.75, 0.55);
            ctx.strokeStyle = '#ff6b85';
            ctx.lineWidth = Math.max(2, T * 0.12);
            ctx.beginPath();
            ctx.moveTo(lx, y);
            ctx.lineTo(lx, y + T);
            ctx.stroke();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = Math.max(1, T * 0.04);
            ctx.stroke();
          } else {
            ctx.strokeStyle = soon ? 'rgba(255, 120, 140, 0.55)' : 'rgba(255, 80, 110, 0.18)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 5]);
            ctx.beginPath();
            ctx.moveTo(lx, y);
            ctx.lineTo(lx, y + T);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        } else if (code === C.crumble) {
          const kk = course.crumbleAt[r * course.width + c];
          const broken = crumbleBroken(course, s, kk);
          if (broken) {
            if (!this.broken.has(kk)) {
              this.broken.add(kk);
              inp.fx.pixels(c + 0.5, r + 0.9, [a, '#ffffff', b], 12, 3, 0.18);
            }
            continue;
          }
          this.broken.delete(kk);
          const at = s.crumble[kk];
          const going = at >= 0 && (t - at) * course.worldSpeed < CRUMBLE_STEPS;
          const jig = going && !inp.reduced ? Math.sin(time * 60) * T * 0.04 : 0;
          ctx.fillStyle = 'rgba(30, 10, 40, 0.9)';
          ctx.fillRect(x + jig, y, T, T * 0.9);
          ctx.strokeStyle = going ? '#ffb84d' : b;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + jig + 1, y + 1, T - 2, T * 0.9 - 2);
          ctx.beginPath();
          ctx.moveTo(x + jig + T * 0.3, y + 1);
          ctx.lineTo(x + jig + T * 0.45, y + T * 0.45);
          ctx.lineTo(x + jig + T * 0.35, y + T * 0.88);
          ctx.moveTo(x + jig + T * 0.45, y + T * 0.45);
          ctx.lineTo(x + jig + T * 0.75, y + T * 0.55);
          ctx.stroke();
        }
      }
    }

    // Falling blocks.
    for (const f of course.fallers) {
      if (f.c < c0 - 1 || f.c > c1) continue;
      const top = fallerTop(course, s, f.i);
      if (top > ROWS + 1) continue;
      const waiting = s.fall[f.i] >= 0 && (t - s.fall[f.i]) * course.worldSpeed < FALL_DELAY;
      const jig = waiting && !inp.reduced ? Math.sin(time * 70) * T * 0.05 : 0;
      const x = v.x(f.c) + jig;
      const y = v.y(top);
      ctx.fillStyle = 'rgba(20, 10, 46, 0.95)';
      ctx.fillRect(x, y, T, T);
      ctx.strokeStyle = '#a66bff';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, T - 2, T - 2);
      ctx.fillStyle = '#d4b8ff';
      ctx.beginPath();
      ctx.moveTo(x + T * 0.3, y + T * 0.35);
      ctx.lineTo(x + T * 0.7, y + T * 0.35);
      ctx.lineTo(x + T * 0.5, y + T * 0.7);
      ctx.fill();
    }

    // Moving platforms.
    for (const m of course.movers) {
      const at = moverAt(course, m, t);
      if (at.x + m.w < c0 - 1 || at.x > c1 + 1) continue;
      const x = v.x(at.x);
      const y = v.y(at.y);
      glow(ctx, b, x + (m.w * T) / 2, y + T * 0.2, m.w * T * 0.55, 0.3);
      ctx.fillStyle = 'rgba(12, 6, 34, 0.95)';
      ctx.fillRect(x, y, m.w * T, T * 0.42);
      ctx.strokeStyle = b;
      ctx.lineWidth = Math.max(1.5, T * 0.08);
      ctx.strokeRect(x + 1, y + 1, m.w * T - 2, T * 0.42 - 2);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < m.w; i++) ctx.fillRect(x + i * T + T * 0.42, y + T * 0.16, T * 0.16, T * 0.1);
    }

    // Mega Core's lit floor (and a warning just before).
    if (course.boss?.kind === 'mega-core') {
      for (let c = Math.max(c0, course.boss.arena); c <= c1; c++) {
        const lit = floorLit(course, s, c);
        const soon = !lit && floorLit(course, s, c, t + 30);
        if (!lit && !soon) continue;
        const x = v.x(c);
        const y = v.y(course.boss.floor);
        if (lit) glow(ctx, '#ff2d55', x + T / 2, y, T * 0.9, 0.6);
        ctx.fillStyle = lit ? 'rgba(255, 45, 85, 0.65)' : 'rgba(255, 190, 60, 0.3)';
        ctx.fillRect(x + 1, y, T - 2, T * 0.3);
      }
    }

    // Answer doors and their signs.
    course.doors.forEach((d) => {
      const picked = s.doors[d.i];
      const sign = inp.signs[d.i];
      if (sign && d.signX > c0 - 8 && d.signX < c1 + 4) this.drawSign(ctx, v, d.signX, sign, time, picked !== null);
      if (d.c < c0 - 1 || d.c > c1 + 1) return;
      d.lanes.forEach((lane, k) => {
        const x = v.x(d.c);
        const y = v.y(lane.top);
        const hh = (lane.bottom - lane.top) * T;
        const open = picked === k;
        const right = open ? inp.doorRight[d.i] : null;
        const colour = open ? (right === true ? '#ffe14d' : '#3ef0ff') : picked !== null ? 'rgba(160, 140, 200, 0.5)' : k % 2 ? a : b;
        const pulse = picked === null && !inp.reduced ? 0.5 + 0.5 * Math.sin(time * 5 + k) : 0.6;
        glow(ctx, colour, x + T / 2, y + hh / 2, hh * 0.6, picked === null ? 0.25 + 0.25 * pulse : open ? 0.6 : 0.1);
        ctx.fillStyle = open ? 'rgba(255, 255, 255, 0.12)' : 'rgba(8, 4, 26, 0.75)';
        ctx.fillRect(x + T * 0.1, y, T * 0.8, hh);
        ctx.strokeStyle = colour;
        ctx.lineWidth = Math.max(2, T * 0.09);
        ctx.strokeRect(x + T * 0.1, y + 1, T * 0.8, hh - 2);
        const label = inp.labels?.[d.i]?.[k];
        const cy = y + hh / 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (label !== undefined) {
          const txt = String(label);
          const r = Math.max(T * 0.48, T * 0.2 * txt.length);
          ctx.fillStyle = 'rgba(8, 4, 26, 0.92)';
          ctx.beginPath();
          ctx.roundRect(x + T / 2 - r, cy - T * 0.42, r * 2, T * 0.84, T * 0.3);
          ctx.fill();
          ctx.strokeStyle = colour;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = `900 ${Math.round(T * (txt.length > 3 ? 0.42 : 0.55))}px system-ui, sans-serif`;
          ctx.fillText(txt, x + T / 2, cy + 1);
        } else {
          ctx.fillStyle = colour;
          ctx.font = `900 ${Math.round(T * 0.6)}px system-ui, sans-serif`;
          ctx.fillText('→', x + T / 2, cy);
        }
      });
    });

    // Charging stations and the boss pad.
    const stationArt = picture('things/station');
    const drawStation = (c: number, r: number, state: 'new' | 'done' | 'here' | 'pad' | 'cool') => {
      const x = v.x(c + 0.5);
      const feet = v.y(r + 1);
      const colour = state === 'done' ? '#62ff9a' : state === 'pad' ? '#ff3fd8' : state === 'cool' ? '#ff4d6d' : '#3ef0ff';
      const beat = inp.reduced ? 0.6 : 0.5 + 0.5 * Math.sin(time * 4);
      const sh = T * 1.7;
      if (state === 'new' || state === 'pad') {
        // A beam of streaming particles from the top of the station to the top of the map: crossing it anywhere asks.
        const top = v.y(0);
        const base = feet - sh;
        const len = Math.max(0, base - top);
        const rgb = state === 'pad' ? '255, 63, 216' : '62, 240, 255';
        const g = ctx.createLinearGradient(0, top, 0, base);
        g.addColorStop(0, `rgba(${rgb}, 0.06)`);
        g.addColorStop(1, `rgba(${rgb}, 0.32)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - T * 0.3, top, T * 0.6, len);
        ctx.fillStyle = `rgba(${rgb}, ${0.5 + 0.3 * beat})`;
        ctx.fillRect(x - T * 0.05, top, T * 0.1, len);
        if (len > 0) {
          const count = Math.max(6, Math.round(len / (T * (inp.reduced ? 1.6 : 0.55))));
          const speed = inp.reduced ? 0 : T * 4.5;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let k = 0; k < count; k++) {
            const seed = Math.sin(k * 12.9898 + c * 78.233) * 43758.5453;
            const f = seed - Math.floor(seed);
            const y = base - ((f * len + time * speed * (0.7 + 0.6 * f)) % len);
            const sway = inp.reduced ? 0 : Math.sin(time * 3 + k * 1.7) * T * 0.16 * f;
            const size = T * (0.05 + 0.07 * f);
            ctx.fillStyle = k % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : `rgba(${rgb}, 0.85)`;
            ctx.beginPath();
            ctx.arc(x + sway + (f - 0.5) * T * 0.3, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      glow(ctx, colour, x, feet - T * 0.8, T * 1.1, 0.35 + 0.3 * beat);
      if (stationArt) ctx.drawImage(stationArt, x - (sh * 209) / 320 / 2, feet - sh, (sh * 209) / 320, sh);
      else {
        ctx.fillStyle = 'rgba(30, 8, 50, 0.95)';
        ctx.fillRect(x - T * 0.4, feet - sh, T * 0.8, sh);
        ctx.strokeStyle = '#ff3fd8';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - T * 0.4, feet - sh, T * 0.8, sh);
        ctx.fillStyle = colour;
        ctx.font = `900 ${Math.round(T * 0.7)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText('⚡', x, feet - sh / 2);
      }
      ctx.fillStyle = colour;
      ctx.fillRect(x - T * 0.32, feet - sh - T * 0.08, T * 0.64, T * 0.08);
    };
    for (const st of course.stations) {
      if (st.c < c0 - 1 || st.c > c1 + 1) continue;
      drawStation(st.c, st.r, s.dock === st.i ? 'here' : s.docked[st.i] ? 'done' : 'new');
    }
    if (course.pad && course.pad.c >= c0 - 1 && course.pad.c <= c1 + 1) {
      drawStation(course.pad.c, course.pad.r, s.boss && t < s.boss.coolUntil ? 'cool' : 'pad');
    }

    // The portal.
    {
      const p = course.portal;
      if (p.c >= c0 - 3 && p.c <= c1 + 3) {
        const x = v.x(p.c + 0.5);
        const feet = v.y(p.r + 1);
        const open = portalOpen(course, s);
        const ph = T * 2.5;
        glow(ctx, open ? '#3ef0ff' : '#5a4a7a', x, feet - ph / 2, ph * 0.75, open ? 0.6 : 0.2);
        if (open && !inp.reduced) {
          ctx.save();
          ctx.translate(x, feet - ph / 2);
          ctx.rotate(time * 2);
          ctx.strokeStyle = 'rgba(62, 240, 255, 0.6)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(0, 0, ph * (0.22 + i * 0.07), i, i + 2.2);
            ctx.stroke();
          }
          ctx.restore();
        }
        const art = picture('things/portal');
        ctx.globalAlpha = open ? 1 : 0.45;
        if (art) ctx.drawImage(art, x - (ph * 337) / 384 / 2, feet - ph, (ph * 337) / 384, ph);
        else {
          ctx.strokeStyle = '#ff3fd8';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(x, feet - ph / 2, ph * 0.35, ph * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Items.
    const ITEM: Record<string, { art: string; size: number; colour: string }> = {
      bit: { art: 'items/bit', size: 0.62, colour: '#3ef0ff' },
      chip: { art: 'items/chip', size: 0.85, colour: '#ff3fd8' },
      gear: { art: 'items/gear', size: 0.95, colour: '#ffd23e' },
      core: { art: 'items/core', size: 0.95, colour: '#9fe8ff' },
    };
    for (let c = c0; c <= c1; c++) {
      for (const i of course.itemCols[c]) {
        if (s.got[i]) continue;
        const it = course.items[i];
        const look = ITEM[it.kind];
        const bob = inp.reduced ? 0 : Math.sin(time * 3 + it.c * 0.7) * T * 0.08;
        const x = v.x(it.c + 0.5);
        const y = v.y(it.r + 0.5) + bob;
        const size = look.size * T;
        glow(ctx, look.colour, x, y, size * (it.kind === 'bit' ? 0.8 : 1.1), it.kind === 'bit' ? 0.45 : 0.7);
        const art = picture(look.art);
        if (art) {
          const ratio = art.naturalWidth / art.naturalHeight;
          const dw = ratio >= 1 ? size : size * ratio;
          const dh = ratio >= 1 ? size / ratio : size;
          if (it.kind === 'gear' && !inp.reduced) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.sin(time * 1.5) * 0.4);
            ctx.drawImage(art, -dw / 2, -dh / 2, dw, dh);
            ctx.restore();
          } else ctx.drawImage(art, x - dw / 2, y - dh / 2, dw, dh);
        } else {
          ctx.fillStyle = look.colour;
          ctx.beginPath();
          if (it.kind === 'bit') ctx.roundRect(x - size * 0.22, y - size * 0.4, size * 0.44, size * 0.8, 3);
          else ctx.arc(x, y, size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Enemies.
    for (const e of course.enemies) {
      if (!s.alive[e.i]) continue;
      const at = enemyAt(course, e, t);
      if (at.x < c0 - 2 || at.x > c1 + 2) continue;
      const before = enemyAt(course, e, t - 1);
      const dir = at.x >= before.x ? 1 : -1;
      const x = v.x(at.x);
      const feet = v.y(at.y);
      const art = picture(e.kind === 'drone' ? 'enemies/drone' : 'enemies/crawler');
      const bob = e.kind === 'drone' && !inp.reduced ? Math.sin(time * 6 + e.i) * T * 0.06 : 0;
      glow(ctx, '#ff2d6b', x, feet - (e.h * T) / 2 + bob, T * 0.9, 0.3);
      ctx.save();
      ctx.translate(x, feet + bob);
      ctx.scale(dir, 1);
      if (art) {
        const dw = e.kind === 'drone' ? T * 1.45 : T * 1.05;
        const dh = (dw * art.naturalHeight) / art.naturalWidth;
        ctx.drawImage(art, -dw / 2, -dh + (e.kind === 'drone' ? dh * 0.15 : 0), dw, dh);
      } else {
        ctx.fillStyle = '#2a0820';
        ctx.strokeStyle = '#ff4d8d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -e.h * T * 0.5, e.w * T * 0.5, e.h * T * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff2d55';
        ctx.beginPath();
        ctx.arc(e.w * T * 0.2, -e.h * T * 0.5, T * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // The boss and its bolts.
    const boss = bossAt(course, s);
    if (boss && course.boss && s.boss && !s.boss.beaten) {
      const kind = course.boss.kind;
      const x = v.x(boss.x);
      const top = v.y(boss.bottom - boss.h);
      const phase = kind === 'mega-core' ? (s.boss.hits < 2 ? 0 : s.boss.hits < 4 ? 1 : 2) : 0;
      const colour = phase === 2 ? '#ff2d55' : phase === 1 ? '#ffa23e' : '#ff3fd8';
      const art = picture(kind === 'glitch-king' ? 'enemies/glitch-king' : 'enemies/mega-core');
      // The art's glowing core (eye or chest) sits on the box's top middle: that is where Bit Bot stomps.
      const dh = kind === 'glitch-king' ? T * 2.6 : T * 3.6;
      const coreAt = kind === 'glitch-king' ? 0.33 : 0.27;
      const hover = inp.reduced ? 0 : Math.sin(time * 2.2) * T * 0.06;
      glow(ctx, colour, x, top + T * 0.3, T * 2.4, 0.4);
      if (art) {
        const dw = (dh * art.naturalWidth) / art.naturalHeight;
        ctx.drawImage(art, x - dw / 2, top - dh * coreAt + hover, dw, dh);
        if (inp.bossFlash > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = inp.bossFlash;
          ctx.drawImage(art, x - dw / 2, top - dh * coreAt + hover, dw, dh);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      } else {
        ctx.fillStyle = 'rgba(40, 6, 50, 0.95)';
        ctx.strokeStyle = colour;
        ctx.lineWidth = 3;
        const bw = boss.w * T;
        ctx.fillRect(x - bw / 2, top, bw, boss.h * T);
        ctx.strokeRect(x - bw / 2, top, bw, boss.h * T);
      }
      // The core you stomp: bright when the shield is down.
      glow(ctx, boss.shield ? colour : '#ffffff', x, top + T * 0.15, T * (boss.shield ? 0.5 : 0.9), boss.shield ? 0.5 : 0.9);
      if (boss.shield) {
        const wob = inp.reduced ? 0 : Math.sin(time * 6) * 0.03;
        ctx.strokeStyle = colour;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = Math.max(2, T * 0.08);
        ctx.beginPath();
        ctx.ellipse(x, top + boss.h * T * 0.4, boss.w * T * (0.75 + wob), dh * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = colour;
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        // Shield down: a bouncing arrow over the core.
        const k = inp.reduced ? 0 : Math.abs(Math.sin(time * 6)) * T * 0.3;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(x - T * 0.3, top - T * 1.2 - k);
        ctx.lineTo(x + T * 0.3, top - T * 1.2 - k);
        ctx.lineTo(x, top - T * 0.7 - k);
        ctx.fill();
      }
      // Hits left, as pips above.
      const left = course.boss.hits - s.boss.hits;
      for (let i = 0; i < course.boss.hits; i++) {
        ctx.fillStyle = i < left ? colour : 'rgba(255,255,255,0.2)';
        ctx.fillRect(x - (course.boss.hits * T * 0.36) / 2 + i * T * 0.36, top - dh * coreAt - T * 0.35, T * 0.28, T * 0.16);
      }
    }
    for (const bolt of boltsAt(course, s)) {
      const x = v.x(bolt.x);
      const y = v.y(bolt.y);
      const z = T * 0.6;
      glow(ctx, '#ff3fd8', x, y - z / 2, z, 0.6);
      ctx.fillStyle = 'rgba(60, 6, 60, 0.95)';
      ctx.strokeStyle = '#ff7ae8';
      ctx.lineWidth = 2;
      ctx.fillRect(x - z / 2, y - z, z, z);
      ctx.strokeRect(x - z / 2, y - z, z, z);
    }

    // Level 9's glitch wall.
    if (course.def.chaseWall && s.chaseX > camX - 2) {
      const x = v.x(s.chaseX);
      const g = ctx.createLinearGradient(x - T * 3, 0, x, 0);
      g.addColorStop(0, 'rgba(120, 10, 120, 0.85)');
      g.addColorStop(1, 'rgba(255, 63, 216, 0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(Math.min(0, x - T * 3), 0, Math.max(T * 3, x - Math.min(0, x - T * 3)), h);
      for (let i = 0; i < 12; i++) {
        const yy = ((hash(i, Math.floor(time * 10)) % 1000) / 1000) * h;
        ctx.fillStyle = i % 2 ? 'rgba(62, 240, 255, 0.6)' : 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(x - T * (0.2 + (i % 4) * 0.4), yy, T * (0.4 + (i % 3) * 0.3), 3);
      }
      glow(ctx, '#ff3fd8', x, v.y(s.y - 0.5), T * 2, 0.4);
    }

    // The guide's glowing arrow on the jump spot.
    if (inp.arrow !== null) {
      const k = inp.reduced ? 0 : Math.abs(Math.sin(time * 5)) * T * 0.35;
      const x = v.x(inp.arrow + 0.5);
      const y = v.y(10.2) - k;
      glow(ctx, '#ffe14d', x, y, T * 1.1, 0.7);
      ctx.fillStyle = '#ffe14d';
      ctx.beginPath();
      ctx.moveTo(x - T * 0.4, y - T * 0.5);
      ctx.lineTo(x + T * 0.4, y - T * 0.5);
      ctx.lineTo(x, y + T * 0.2);
      ctx.fill();
    }

    // Bit Bot.
    const bot = inp.bot;
    if (!bot.hidden) {
      const x = v.x(bot.x);
      const feet = v.y(bot.y);
      const hh = (bot.pose === 'jump' ? 1.5 : 1.35) * T * bot.scale;
      if (s.t < s.shieldUntil) {
        glow(ctx, '#9fe8ff', x, feet - hh / 2, hh * 0.9, 0.45);
        ctx.strokeStyle = 'rgba(160, 240, 255, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, feet - hh / 2, hh * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (inp.charge !== null) {
        const r = T * 1.1;
        ctx.strokeStyle = 'rgba(62, 240, 255, 0.25)';
        ctx.lineWidth = Math.max(3, T * 0.14);
        ctx.beginPath();
        ctx.arc(x, feet - hh / 2, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#3ef0ff';
        ctx.beginPath();
        ctx.arc(x, feet - hh / 2, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * inp.charge);
        ctx.stroke();
        glow(ctx, '#3ef0ff', x, feet - hh / 2, r * 1.3, 0.25 + 0.25 * inp.charge);
      }
      if (bot.beam < 1) {
        // Beaming in: a column of light, the robot growing out of it.
        const g = ctx.createLinearGradient(0, 0, 0, feet);
        g.addColorStop(0, 'rgba(62, 240, 255, 0)');
        g.addColorStop(1, `rgba(62, 240, 255, ${0.6 * (1 - bot.beam)})`);
        ctx.fillStyle = g;
        ctx.fillRect(x - T * 0.5, 0, T, feet);
      }
      ctx.save();
      if (bot.spin) {
        ctx.translate(x, feet - hh / 2);
        ctx.rotate(bot.spin);
        ctx.translate(-x, -(feet - hh / 2));
      }
      drawBot(ctx, x, feet, hh, { pose: bot.pose, facing: s.facing, sx: bot.sx, sy: bot.sy * (bot.beam < 1 ? Math.max(0.05, bot.beam) : 1), look: inp.look, alpha: bot.alpha });
      ctx.restore();
    }

    inp.fx.draw(ctx, v);
    ctx.restore();

    // Near: cables in front.
    const near = this.nearLayer();
    if (near) {
      const nw = near.width / Math.min(this.dpr, 1.25);
      const off = (((camX * T * 1.25) % nw) + nw) % nw;
      ctx.globalAlpha = 0.7;
      ctx.drawImage(near, -off, 0, nw, near.height / Math.min(this.dpr, 1.25));
      ctx.drawImage(near, nw - off, 0, nw, near.height / Math.min(this.dpr, 1.25));
      ctx.globalAlpha = 1;
    }

    // Level 9: dark but for the visor's light.
    if (course.def.dark) {
      const dark = this.darkLayer();
      if (dark) ctx.drawImage(dark, v.x(s.x) - w, v.y(s.y - 0.6) - h, w * 2, h * 2);
    }

    // A screen-wide pulse (a right answer) and a full-screen flash.
    if (inp.pulse !== null) {
      const k = inp.pulse;
      const r = Math.hypot(w, h) * k;
      ctx.strokeStyle = `rgba(62, 240, 255, ${0.8 * (1 - k)})`;
      ctx.lineWidth = Math.max(4, T * 0.5 * (1 - k));
      ctx.beginPath();
      ctx.arc(v.x(s.x), v.y(s.y - 0.6), r, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (inp.flash && inp.flash.alpha > 0) {
      ctx.globalAlpha = inp.flash.alpha;
      ctx.fillStyle = inp.flash.colour;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }

  /** A door group's floating sign: the question, and "Run into the answer!". */
  private drawSign(ctx: CanvasRenderingContext2D, v: ToScreen, x: number, text: string, time: number, done: boolean): void {
    const T = v.T;
    const cx = v.x(x);
    const cy = v.y(3) + Math.sin(time * 2) * T * 0.1;
    ctx.font = `900 ${Math.round(T * 0.6)}px system-ui, sans-serif`;
    const tw = Math.max(ctx.measureText(text).width, T * 3.2) + T * 0.8;
    const th = T * 1.35;
    ctx.globalAlpha = done ? 0.45 : 1;
    glow(ctx, '#ffe14d', cx, cy, tw * 0.6, 0.3);
    ctx.fillStyle = 'rgba(10, 6, 30, 0.92)';
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - th / 2, tw, th, T * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = Math.max(2, T * 0.07);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 225, 77, 0.6)';
    ctx.beginPath();
    ctx.moveTo(cx, cy + th / 2);
    ctx.lineTo(cx, cy + th / 2 + T * 0.8);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy - T * 0.12);
    ctx.font = `700 ${Math.round(T * 0.28)}px system-ui, sans-serif`;
    ctx.fillStyle = '#ffe14d';
    ctx.fillText('Run into the answer!', cx, cy + T * 0.42);
    ctx.globalAlpha = 1;
  }
}

/** The painting's path for picture(): the 800 px copy on small screens. */
function backdropUrlPath(level: string, small: boolean): string {
  const name = BACKDROPS[level] ?? BACKDROPS['1'];
  return small && artUrl(`back/${name}-800`) ? `back/${name}-800` : `back/${name}`;
}
