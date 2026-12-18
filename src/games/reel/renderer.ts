/**
 * Reel Bay's canvas pictures: the fishing scene (sky, a New Zealand headland, moving water, the spot's shore in front, the rod
 * from the bottom right, the line that bends with tension, the float, the fish's shadow) and the bay on the Dock screen. All
 * drawn in code (bright storybook colours), with James's paintings (art.ts) in place of the sky and shore when they exist.
 * Pure drawing: nothing here decides a rule. `Math.sin` and friends are fine here (display only).
 */
import type { SpotId, Time } from '../../../shared/reel/config';
import { fishArt, picture, spotArt } from './art';
import type { Variant, Weather } from '../../../shared/reel/extras';
import { drawFish, drawFloat } from './drawKit';
import type { Fx } from './effects';

const TAU = Math.PI * 2;
/** How far up the painted rod its reel sits (share of the painting's height from the bottom). */
const ROD_REEL_AT = 0.24;
/** Where the painted rod's handle end and tip sit across the painting (share of its width). */
const ROD_BUTT_X = 0.15;
const ROD_TIP_X = 0.4;

interface Look {
  skyTop: string;
  skyBottom: string;
  seaTop: string;
  seaBottom: string;
  glint: string;
  hill: string;
  hill2: string;
  light: number;
  sun: { x: number; y: number; col: string } | null;
  stars: boolean;
}

export const LOOKS: Record<Time, Look> = {
  morning: { skyTop: '#ffb48a', skyBottom: '#ffe7b8', seaTop: '#46c0cf', seaBottom: '#1d86b0', glint: 'rgba(255,225,170,0.75)', hill: '#5aa07a', hill2: '#7cc096', light: 0.9, sun: { x: 0.2, y: 0.3, col: '#fff1a8' }, stars: false },
  day: { skyTop: '#4fb8f0', skyBottom: '#c8f0ff', seaTop: '#26cbd0', seaBottom: '#0f86b8', glint: 'rgba(255,255,255,0.7)', hill: '#4a9a5c', hill2: '#78c476', light: 1, sun: { x: 0.78, y: 0.14, col: '#fff7b0' }, stars: false },
  evening: { skyTop: '#7a5cc4', skyBottom: '#ffb070', seaTop: '#4a86b8', seaBottom: '#2a4a8c', glint: 'rgba(255,170,110,0.75)', hill: '#40706a', hill2: '#5a8a7a', light: 0.78, sun: { x: 0.74, y: 0.31, col: '#ffcf8a' }, stars: false },
  night: { skyTop: '#0a1636', skyBottom: '#25497c', seaTop: '#12466c', seaBottom: '#06223f', glint: 'rgba(200,220,255,0.5)', hill: '#16304a', hill2: '#1f4058', light: 0.5, sun: { x: 0.72, y: 0.16, col: '#f2f4ff' }, stars: true },
};

const reduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const prefersReducedMotion = reduced;

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawSky(ctx: CanvasRenderingContext2D, w: number, hy: number, time: Time, t: number): void {
  const L = LOOKS[time];
  const g = ctx.createLinearGradient(0, 0, 0, hy);
  g.addColorStop(0, L.skyTop);
  g.addColorStop(1, L.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, hy + 2);
  if (L.stars) {
    for (let i = 0; i < 70; i++) {
      const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + seeded(i) * 1.6) + i);
      ctx.fillStyle = `rgba(255,255,240,${0.35 + 0.5 * tw})`;
      ctx.beginPath();
      ctx.arc(seeded(i + 1) * w, seeded(i + 99) * hy * 0.85, 0.8 + seeded(i + 5) * 1.3, 0, TAU);
      ctx.fill();
    }
  }
  if (L.sun) {
    const sx = L.sun.x * w;
    const sy = L.sun.y * hy;
    const rad = Math.min(w, hy * 2) * (time === 'night' ? 0.045 : 0.06);
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 4);
    glow.addColorStop(0, time === 'night' ? 'rgba(220,230,255,0.45)' : 'rgba(255,240,180,0.7)');
    glow.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - rad * 4, sy - rad * 4, rad * 8, rad * 8);
    ctx.fillStyle = L.sun.col;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, TAU);
    ctx.fill();
    if (time === 'night') {
      ctx.fillStyle = L.skyTop;
      ctx.beginPath();
      ctx.arc(sx + rad * 0.45, sy - rad * 0.2, rad * 0.9, 0, TAU);
      ctx.fill();
    }
  }
  // Clouds drifting.
  const cloud = time === 'night' ? 'rgba(140,160,210,0.28)' : time === 'evening' ? 'rgba(255,200,170,0.75)' : 'rgba(255,255,255,0.85)';
  ctx.fillStyle = cloud;
  for (let i = 0; i < 4; i++) {
    const cx = ((seeded(i + 40) * w * 1.4 + t * (5 + i * 2.5)) % (w * 1.4)) - w * 0.2;
    const cy = hy * (0.16 + seeded(i + 60) * 0.32);
    const s = Math.min(w, 900) * (0.05 + seeded(i + 70) * 0.04);
    for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.3, -0.45, 0.8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, s * r * 0.7, 0, TAU);
      ctx.fill();
    }
  }
}

/** Gulls gliding across the sky (a flapping V). */
export function drawGulls(ctx: CanvasRenderingContext2D, w: number, hy: number, t: number, still: boolean): void {
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(2, w * 0.004);
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.9;
  const gull = picture('gull-fly');
  for (let i = 0; i < 3; i++) {
    const x = ((seeded(i + 7) * w + t * (14 + i * 6)) % (w + 120)) - 60;
    const y = hy * (0.18 + 0.12 * i) + (still ? 0 : Math.sin(t * 0.7 + i) * 8);
    const s = Math.min(w, 800) * (0.016 + i * 0.004);
    const flap = still ? 0.35 : Math.sin(t * (4 + i) + i * 2) * 0.55;
    if (gull) {
      // The painted gull, its wings beating (squashed up and down); it faces left in the painting, and flies right.
      const gw = s * 3.2;
      const gh = gw * (gull.naturalHeight / gull.naturalWidth);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(-1, 0.72 + 0.28 * Math.cos(flap * 2.6));
      ctx.drawImage(gull, -gw / 2, -gh / 2, gw, gh);
      ctx.restore();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(x - s, y - s * flap);
    ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.5 - s * flap * 0.3, x, y);
    ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.5 - s * flap * 0.3, x + s, y - s * flap);
    ctx.stroke();
  }
  ctx.restore();
}

/** A pōhutukawa: a gnarled trunk and a crown of green with red flowers. */
export function drawPohutukawa(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, light = 1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#5a3d2a';
  ctx.lineWidth = s * 0.12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-s * 0.15, -s * 0.35, s * 0.05, -s * 0.6);
  ctx.moveTo(-s * 0.05, -s * 0.3);
  ctx.quadraticCurveTo(s * 0.3, -s * 0.4, s * 0.45, -s * 0.55);
  ctx.stroke();
  const blobs: Array<[number, number, number]> = [[0, -0.8, 0.42], [-0.35, -0.65, 0.3], [0.38, -0.7, 0.34], [0.55, -0.55, 0.25], [-0.15, -1.0, 0.28]];
  for (const [bx, by, r] of blobs) {
    ctx.fillStyle = `rgba(${Math.round(40 * light)},${Math.round(110 * light)},${Math.round(60 * light)},1)`;
    ctx.beginPath();
    ctx.arc(bx * s, by * s, r * s, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = `rgb(${Math.round(225 * light)},${Math.round(50 * light)},${Math.round(60 * light)})`;
  for (let i = 0; i < 16; i++) {
    const a = seeded(i + 3) * TAU;
    const rr = seeded(i + 11) * 0.45;
    ctx.beginPath();
    ctx.arc((Math.cos(a) * rr * 0.9 + 0.1) * s, (-0.8 + Math.sin(a) * rr * 0.7) * s, s * 0.05, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Distant hills and a headland with trees, sitting on the horizon `hy`. */
function drawHeadland(ctx: CanvasRenderingContext2D, w: number, hy: number, time: Time, spot: SpotId): void {
  const L = LOOKS[time];
  ctx.fillStyle = L.hill2;
  ctx.beginPath();
  ctx.moveTo(0, hy);
  ctx.lineTo(0, hy - hy * 0.2);
  ctx.bezierCurveTo(w * 0.12, hy - hy * 0.3, w * 0.24, hy - hy * 0.12, w * 0.4, hy - hy * 0.03);
  ctx.lineTo(w * 0.42, hy);
  ctx.closePath();
  ctx.fill();
  if (spot !== 'deep') {
    ctx.fillStyle = L.hill;
    ctx.beginPath();
    ctx.moveTo(w * 0.52, hy);
    ctx.bezierCurveTo(w * 0.66, hy - hy * 0.14, w * 0.84, hy - hy * 0.26, w, hy - hy * 0.12);
    ctx.lineTo(w, hy);
    ctx.closePath();
    ctx.fill();
    drawPohutukawa(ctx, w * 0.14, hy - hy * 0.14, Math.min(w, hy * 2) * 0.1, L.light);
    drawPohutukawa(ctx, w * 0.92, hy - hy * 0.1, Math.min(w, hy * 2) * 0.08, L.light);
  } else {
    // The Deep: one far island, and a little white sail.
    ctx.fillStyle = L.hill;
    ctx.beginPath();
    ctx.ellipse(w * 0.8, hy, w * 0.14, hy * 0.08, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, hy - hy * 0.01);
    ctx.lineTo(w * 0.34, hy - hy * 0.11);
    ctx.lineTo(w * 0.375, hy - hy * 0.01);
    ctx.fill();
  }
  // The bay's far shore tint line.
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(0, hy - 1.5, w, 3);
}

/** Moving water from `hy` to the bottom: rows of waves, glints and a soft shine. */
export function drawWater(ctx: CanvasRenderingContext2D, w: number, h: number, hy: number, time: Time, t: number, still: boolean, soft = false): void {
  const L = LOOKS[time];
  const g = ctx.createLinearGradient(0, hy, 0, h);
  g.addColorStop(0, L.seaTop);
  g.addColorStop(1, L.seaBottom);
  ctx.save();
  if (soft) ctx.globalAlpha = 0.82;
  ctx.fillStyle = g;
  ctx.fillRect(0, hy, w, h - hy);
  ctx.restore();
  const rows = 15;
  for (let i = 0; i < rows; i++) {
    const k = (i + 1) / rows;
    const y = hy + Math.pow(k, 1.7) * (h - hy);
    const amp = 1.5 + k * 7;
    const len = 40 + k * 120;
    const ph = still ? i : t * (0.8 + k * 0.9) + i * 1.7;
    ctx.beginPath();
    for (let x = -10; x <= w + 10; x += 12) {
      const yy = y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) - ph * 1.3) * amp * 0.35;
      if (x === -10) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.17)';
    ctx.lineWidth = 1 + k * 2.4;
    ctx.stroke();
  }
  // Sparkles on the water (a glittering path under the sun or moon).
  if (!still) {
    const sx = (L.sun?.x ?? 0.5) * w;
    ctx.fillStyle = L.glint;
    for (let i = 0; i < 26; i++) {
      const k = seeded(i + 200);
      const y = hy + 4 + Math.pow(k, 1.6) * (h - hy) * 0.85;
      const x = sx + (seeded(i + 300) - 0.5) * w * 0.34 * (0.3 + k) + Math.sin(t * 1.4 + i) * 6;
      const on = Math.sin(t * 3 + i * 5) > 0.2;
      if (on) ctx.fillRect(x, y, 2 + k * 14, 1 + k * 2);
    }
  }
}

/** Where the sea meets the sky in each spot's painting, as a share of the painting's height (measured on the paintings). */
const PAINTED_HORIZON: Partial<Record<SpotId, number>> = { wharf: 0.45, beach: 0.32, rocks: 0.31, harbour: 0.43, deep: 0.4 };

/**
 * Moving water over a painted backdrop: only faint waves and glints, between the painting's own horizon and the nearest the
 * float comes, fading out toward the front, so the painted wharf, sand, rocks and boats stay dry and clear (James, 18 Dec 2026).
 */
export function drawPaintedSea(ctx: CanvasRenderingContext2D, w: number, top: number, bottom: number, time: Time, t: number, still: boolean): void {
  const L = LOOKS[time];
  const span = Math.max(20, bottom - top);
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const k = (i + 1) / 9;
    const y = top + Math.pow(k, 1.5) * span;
    const amp = 1 + k * 4;
    const len = 50 + k * 110;
    const ph = still ? i : t * (0.7 + k * 0.8) + i * 1.7;
    ctx.beginPath();
    for (let x = -10; x <= w + 10; x += 14) {
      const yy = y + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) - ph * 1.3) * amp * 0.35;
      if (x === -10) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = (i % 3 === 0 ? 0.22 : 0.12) * (1 - k * 0.6);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1 + k * 1.6;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (!still) {
    const sx = (L.sun?.x ?? 0.5) * w;
    ctx.fillStyle = L.glint;
    for (let i = 0; i < 22; i++) {
      const k = seeded(i + 200);
      const y = top + 3 + Math.pow(k, 1.6) * span * 0.95;
      const x = sx + (seeded(i + 300) - 0.5) * w * 0.34 * (0.3 + k) + Math.sin(t * 1.4 + i) * 6;
      if (Math.sin(t * 3 + i * 5) > 0.3) ctx.fillRect(x, y, 2 + k * 12, 1 + k * 1.6);
    }
  }
  ctx.restore();
}

/** What the fishing screen shows from one moment to the next (set by FishingScreen each frame). */
export interface FishView {
  time: number;
  phase: 'ready' | 'charging' | 'casting' | 'wait' | 'bite' | 'fight' | 'landed' | 'lost';
  /** 0..1 cast power while charging. */
  power: number;
  /** 0..1 how far the cast has flown. */
  cast: number;
  /** Metres from the rod (15 at the start of the fight). */
  dist: number;
  tension: number;
  surge: number;
  stamina: number;
  /** 0..1: the float's nibble now (a dip). */
  nibble: number;
  fish: { id: string; grams: number; v?: Variant } | null;
  /** 0..1: the fish leaping out of the water. */
  jump: number;
  /** 0..1: the landed fish rising up to show (phase 'landed'). */
  lift: number;
  reeling: boolean;
  /** The line is cut (a snap): the loose end drifts. */
  snapped: number;
}

export const initialView = (): FishView => ({
  time: 0, phase: 'ready', power: 0, cast: 0, dist: 15, tension: 0.2, surge: 0, stamina: 1, nibble: 0, fish: null, jump: 0, lift: 0, reeling: false, snapped: 0,
});

interface Pt { x: number; y: number }

/**
 * Where the float ends up when the fish is reeled right in, as shares of the screen, per spot: still in the water in each
 * painting, never up on the sand, the rocks, the wharf planks or the boat (James, 18 Dec 2026: fish were dragged over the sand).
 */
const NEAR_POINT: Record<SpotId, Pt> = {
  wharf: { x: 0.56, y: 0.62 },
  beach: { x: 0.4, y: 0.56 },
  rocks: { x: 0.52, y: 0.64 },
  harbour: { x: 0.6, y: 0.7 },
  deep: { x: 0.45, y: 0.6 },
  river: { x: 0.5, y: 0.66 },
  wreck: { x: 0.5, y: 0.66 },
  pools: { x: 0.5, y: 0.66 },
};

/** A painting made for a special look (hermit crab shells, the colour morphs), if there is one. */
export const variantArt = (id: string, v: Variant | undefined): string => {
  if (!v) return fishArt(id);
  if (v.startsWith('shell-')) return v === 'shell-plain' ? fishArt(id) : `${fishArt(id)}-${v.slice(6)}`;
  if (v === 'blue' || v === 'black' || v === 'golden') return `${fishArt(id)}-${v}`;
  return fishArt(id);
};

/** Canvas filters for looks with no painting of their own. */
export const lookFilter = (v: Variant | undefined): string =>
  v === 'albino' ? 'grayscale(1) brightness(1.45) sepia(0.15)' : v === 'shiny' ? 'saturate(1.6) hue-rotate(40deg) brightness(1.1)' : 'none';

function drawSparkles(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
  ctx.save();
  ctx.fillStyle = '#fff6b0';
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + t * 0.8;
    const d = r * (0.4 + 0.6 * ((i * 37) % 10) / 10);
    const s = 3 + 3 * Math.abs(Math.sin(t * 4 + i));
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d;
    ctx.beginPath();
    ctx.moveTo(px, py - s);
    ctx.lineTo(px + s * 0.3, py - s * 0.3);
    ctx.lineTo(px + s, py);
    ctx.lineTo(px + s * 0.3, py + s * 0.3);
    ctx.lineTo(px, py + s);
    ctx.lineTo(px - s * 0.3, py + s * 0.3);
    ctx.lineTo(px - s, py);
    ctx.lineTo(px - s * 0.3, py - s * 0.3);
    ctx.fill();
  }
  ctx.restore();
}

/** Rain streaks, blowing spray and fog over the scene (the day's weather from the server). */
function drawWeather(ctx: CanvasRenderingContext2D, w: number, h: number, weather: Weather, t: number, still: boolean): void {
  if (weather === 'sun') return;
  ctx.save();
  if (weather === 'cloud') {
    ctx.fillStyle = 'rgba(120,130,145,0.16)';
    ctx.fillRect(0, 0, w, h);
  } else if (weather === 'fog') {
    const g = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.75);
    g.addColorStop(0, 'rgba(225,232,238,0.62)');
    g.addColorStop(1, 'rgba(225,232,238,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (weather === 'rain' || weather === 'wind') {
    if (weather === 'rain') {
      ctx.fillStyle = 'rgba(70,85,105,0.2)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = weather === 'rain' ? 'rgba(220,235,255,0.5)' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = weather === 'rain' ? 1.4 : 1.8;
    const n = weather === 'rain' ? 90 : 18;
    const speed = still ? 0 : t;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sx = ((i * 97.3 + speed * (weather === 'rain' ? 60 : 420)) % (w + 80)) - 40;
      const sy = ((i * 53.7 + speed * (weather === 'rain' ? 700 : 30)) % (h + 40)) - 20;
      if (weather === 'rain') {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 4, sy + 14);
      } else {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 38, sy + 2);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

export class FishScene {
  w = 390;
  h = 844;
  dpr = 1;
  hy = 338;
  fx: Fx | null = null;
  /** The friendly sea serpent swims past in the distance (once it is set, until the trip ends). */
  showSerpent = false;
  private serpentAt = -1;
  weather: Weather = 'sun';
  constructor(readonly spot: SpotId, readonly time: Time) {}

  resize(w: number, h: number, dpr: number): void {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.hy = Math.round(h * 0.4);
  }

  /** Where the float sits on the water `d` metres out (15 far, 0 at the rod), and its size. */
  floatAt(d: number): Pt & { s: number } {
    const k = 1 - Math.max(0, Math.min(15, d)) / 15;
    const e = Math.sqrt(k);
    const near = NEAR_POINT[this.spot];
    return { x: this.w * (0.3 + (near.x - 0.3) * k), y: this.h * (0.53 + (near.y - 0.53) * e), s: Math.min(this.w, this.h * 1.1) * (0.07 + 0.07 * k) };
  }

  rodBase(): Pt { return { x: this.w * 0.93, y: this.h * 1.02 }; }

  /** The rod's tip, bending down and toward the fish with the tension. */
  rodTip(bend: number): Pt {
    const b = this.rodBase();
    const len = Math.min(this.h * 0.62, this.w * 0.9);
    const ang = -2.05 - 0.0;
    return { x: b.x + Math.cos(ang) * len - bend * len * 0.16, y: b.y + Math.sin(ang) * len + bend * len * 0.18 };
  }

  /** The point where the fish's splashes and ripples belong. */
  fishSpot(v: FishView): Pt & { s: number } {
    const f = this.floatAt(v.dist);
    const wob = Math.sin(v.time * 2.3) * f.s * 0.8 * (0.3 + v.surge) + Math.sin(v.time * 0.9) * f.s * 0.3;
    return { x: f.x + wob, y: f.y + f.s * 0.35 + v.surge * f.s * 0.2, s: f.s };
  }

  draw(ctx: CanvasRenderingContext2D, v: FishView, fx: Fx): void {
    const { w, h, hy } = this;
    const still = reduced();
    const t = v.time;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Backdrop: the painting if there is one, else sky + headland.
    const painted = picture(spotArt(this.spot));
    if (painted) {
      const k = Math.max(w / painted.naturalWidth, h / painted.naturalHeight);
      ctx.drawImage(painted, (w - painted.naturalWidth * k) / 2, (h - painted.naturalHeight * k) / 2, painted.naturalWidth * k, painted.naturalHeight * k);
      if (this.time !== 'day') {
        ctx.fillStyle = this.time === 'night' ? 'rgba(6,16,50,0.55)' : this.time === 'evening' ? 'rgba(255,120,60,0.18)' : 'rgba(255,190,140,0.14)';
        ctx.fillRect(0, 0, w, h);
      }
      const top = (h - painted.naturalHeight * k) / 2;
      drawPaintedSea(ctx, w, top + painted.naturalHeight * k * (PAINTED_HORIZON[this.spot] ?? 0.4), this.floatAt(0).y, this.time, t, still);
    } else {
      drawSky(ctx, w, hy, this.time, t);
      drawHeadland(ctx, w, hy, this.time, this.spot);
      drawWater(ctx, w, h, hy, this.time, t, still);
    }
    if (this.weather !== 'rain' && this.weather !== 'fog') drawGulls(ctx, w, painted ? h * 0.4 : hy, t, still);
    this.drawSerpent(ctx, t);

    this.drawSea(ctx, v, fx);
    if (!painted) this.drawShore(ctx);
    this.drawRodAndLine(ctx, v);
    fx.drawAbove(ctx);
    this.drawPower(ctx, v);

    // Night and evening darkening over everything.
    if (this.time === 'night') {
      ctx.fillStyle = 'rgba(4,10,40,0.18)';
      ctx.fillRect(0, 0, w, h);
    }
    drawWeather(ctx, w, h, this.weather, t, still);
  }

  /** The sea serpent: three loops gliding across near the horizon for about 14 seconds. */
  private drawSerpent(ctx: CanvasRenderingContext2D, t: number): void {
    if (!this.showSerpent) return;
    if (this.serpentAt < 0) this.serpentAt = t;
    const k = (t - this.serpentAt) / 14;
    if (k > 1) return;
    const art = picture('serpent');
    const sw = Math.min(this.w * 0.34, 360);
    const x = this.w * (1.1 - k * 1.4);
    const y = this.h * 0.47 + Math.sin(t * 1.4) * 4;
    const rise = Math.min(1, Math.min(k, 1 - k) * 8);
    ctx.save();
    ctx.globalAlpha = 0.9 * rise;
    if (art) {
      const sh = sw * (art.naturalHeight / art.naturalWidth);
      ctx.beginPath();
      ctx.rect(0, 0, this.w, y);
      ctx.clip();
      ctx.drawImage(art, x - sw / 2, y - sh * rise * 0.85, sw, sh);
    } else {
      ctx.strokeStyle = '#2f8f83';
      ctx.lineWidth = sw * 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 3; i++) ctx.arc(x - sw * 0.33 + i * sw * 0.33, y, sw * 0.13 * rise, Math.PI, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Things in the water: the fish's shadow, ripples, the float. */
  private drawSea(ctx: CanvasRenderingContext2D, v: FishView, fx: Fx): void {
    fx.drawBelow(ctx);
    const inWater = v.phase === 'wait' || v.phase === 'bite' || v.phase === 'fight' || v.phase === 'casting' && v.cast >= 1;
    if (!inWater || v.phase === 'casting') return;
    const f = this.floatAt(v.dist);
    const fishLen = v.fish ? fishPixels(v.fish.grams, this.w, this.h) * (0.6 + f.s / (Math.min(this.w, this.h * 1.1) * 0.14) * 0.6) : 0;
    if (v.phase === 'fight' && v.fish) {
      const p = this.fishSpot(v);
      const dir = Math.sin(v.time * 1.15) > -0.4 ? 1 : -1;
      const wag = Math.sin(v.time * (5 + 9 * v.surge)) * (0.5 + v.surge * 0.8);
      if (v.jump > 0 && v.jump < 1) {
        // The fish leaps: full colour, an arc up and over.
        const lift = Math.sin(v.jump * Math.PI) * this.h * 0.2;
        const art = picture(fishArt(v.fish.id));
        if (art) {
          const fw = fishLen * 1.15;
          const fh = fw * (art.naturalHeight / art.naturalWidth);
          ctx.save();
          ctx.translate(p.x, p.y - lift);
          ctx.rotate((v.jump - 0.5) * -1.6 * dir);
          if (dir < 0) ctx.scale(-1, 1);
          ctx.drawImage(art, -fw / 2, -fh / 2, fw, fh);
          ctx.restore();
        } else drawFish(ctx, v.fish.id, p.x, p.y - lift, fishLen * 1.05, { rot: (v.jump - 0.5) * -1.6 * dir, flip: dir < 0, wag });
      } else {
        ctx.save();
        ctx.globalAlpha = 0.5;
        drawFish(ctx, v.fish.id, p.x, p.y + fishLen * 0.12, fishLen, { silhouette: '#07283f', flip: dir < 0, wag, alpha: 1 });
        ctx.restore();
      }
    }
    // The float.
    const bob = still() ? 0 : Math.sin(v.time * 2.1 + 1) * 0.05 + Math.sin(v.time * 5.3) * 0.015;
    const dip = v.phase === 'bite' ? 0.75 : v.phase === 'fight' ? 0.3 + v.tension * 0.2 : v.nibble * 0.45;
    ctx.save();
    ctx.beginPath();
    ctx.rect(f.x - f.s, f.y - f.s * 2, f.s * 2, f.s * 2);
    ctx.clip();
    drawFloat(ctx, f.x, f.y + f.s * 0.1, f.s, dip + bob);
    ctx.restore();
    // A ring where the float floats.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    const pulse = still() ? 0.5 : (v.time * 0.6) % 1;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + f.s * 0.12, f.s * (0.5 + pulse * 0.7), f.s * (0.5 + pulse * 0.7) * 0.3, 0, 0, TAU);
    ctx.globalAlpha = 1 - pulse;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  private drawRodAndLine(ctx: CanvasRenderingContext2D, v: FishView): void {
    const base = this.rodBase();
    const bend = v.phase === 'fight' ? Math.min(1.1, v.tension) : v.phase === 'bite' ? 0.35 : v.phase === 'charging' ? v.power * 0.6 : 0;
    const swing = v.phase === 'casting' ? Math.sin(Math.min(1, v.cast * 3) * Math.PI) * 0.7 : 0;
    const tip = this.rodTip(bend - swing * 1.4);
    // The rod: a tapered curve.
    const mid = { x: (base.x + tip.x) / 2 + bend * this.w * 0.03, y: (base.y + tip.y) / 2 + bend * this.h * 0.05 };
    const rod = picture('rod');
    if (rod) this.drawPaintedRod(ctx, rod, base, tip, v);
    else this.drawRod(ctx, base, mid, tip, v);
    this.drawLine(ctx, v, tip);
  }

  /** James's painted rod (upright in the painting, tip at the top), turned to run from the handle to the tip. */
  private drawPaintedRod(ctx: CanvasRenderingContext2D, rod: HTMLImageElement, base: Pt, tip: Pt, v: FishView): void {
    const dx = tip.x - base.x;
    const dy = tip.y - base.y;
    const len = Math.hypot(dx, dy) * 1.12;
    // A touch wider than painted so the slim rod still reads on a big screen.
    const rw = len * (rod.naturalWidth / rod.naturalHeight) * 1.3;
    ctx.save();
    ctx.translate(base.x, base.y);
    // The painted rod leans a little (its handle 0.15 and its tip 0.40 of the way across), so turn that lean out too.
    ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2 - Math.atan2((ROD_TIP_X - ROD_BUTT_X) * rw, len));
    // The painting's bottom sits a little below the screen edge so the tip meets the line.
    ctx.drawImage(rod, -ROD_BUTT_X * rw, -len + len * 0.11, rw, len);
    if (v.reeling) {
      // A turning glint on the reel (it sticks out to the right) while winding.
      const ry = -len * (ROD_REEL_AT - 0.11);
      const rx = (0.66 - ROD_BUTT_X) * rw;
      const a = v.time * 14;
      ctx.fillStyle = '#ff8a2a';
      ctx.beginPath();
      ctx.arc(rx + Math.cos(a) * rw * 0.14, ry + Math.sin(a) * rw * 0.14, Math.max(3, rw * 0.05), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawRod(ctx: CanvasRenderingContext2D, base: Pt, mid: Pt, tip: Pt, v: FishView): void {
    ctx.save();
    ctx.lineCap = 'round';
    for (const [lw, col] of [[this.w * 0.016 + 3, '#2d1b10'], [this.w * 0.011 + 2, '#7a4a28']] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#d9a35a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.quadraticCurveTo(base.x + (mid.x - base.x) * 0.4, base.y + (mid.y - base.y) * 0.4, base.x + (mid.x - base.x) * 0.8, base.y + (mid.y - base.y) * 0.8);
    ctx.stroke();
    // The reel near the handle: its handle turns while winding.
    const rx = base.x + (mid.x - base.x) * 0.2;
    const ry = base.y + (mid.y - base.y) * 0.2;
    const rr = Math.max(14, this.w * 0.028);
    ctx.fillStyle = '#c8ced6';
    ctx.strokeStyle = '#3c4654';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(rx - rr * 0.8, ry, rr, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const spin = v.reeling ? v.time * 14 : 0;
    ctx.strokeStyle = '#3c4654';
    ctx.beginPath();
    ctx.moveTo(rx - rr * 0.8, ry);
    ctx.lineTo(rx - rr * 0.8 + Math.cos(spin) * rr * 0.8, ry + Math.sin(spin) * rr * 0.8);
    ctx.stroke();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath();
    ctx.arc(rx - rr * 0.8 + Math.cos(spin) * rr * 0.8, ry + Math.sin(spin) * rr * 0.8, rr * 0.22, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  private drawLine(ctx: CanvasRenderingContext2D, v: FishView, tip: Pt): void {
    // The line, from the tip to the float (or flying with it during a cast).
    let end: Pt | null = null;
    let slack = 0.5;
    if (v.phase === 'casting') {
      const far = this.floatAt(15);
      const k = Math.min(1, v.cast);
      const arc = Math.sin(k * Math.PI) * this.h * 0.28;
      end = { x: tip.x + (far.x - tip.x) * k, y: tip.y + (far.y - tip.y) * k - arc };
      if (k < 1) {
        drawFloat(ctx, end.x, end.y, far.s * 0.9, 0);
      }
      slack = 0.8;
    } else if (v.phase === 'wait' || v.phase === 'bite' || v.phase === 'landed' || v.phase === 'lost') {
      const f = this.floatAt(v.phase === 'landed' ? 0.6 : v.dist);
      end = { x: f.x, y: f.y - f.s * 0.5 };
      slack = v.phase === 'bite' ? 0.35 : 0.55;
      if (v.phase === 'landed') end = { x: tip.x - 6, y: tip.y + this.h * 0.12 };
    } else if (v.phase === 'fight') {
      const f = this.floatAt(v.dist);
      end = { x: f.x, y: f.y - f.s * 0.5 };
      slack = Math.max(0, 1 - v.tension * 1.15);
    } else if (v.phase === 'charging' || v.phase === 'ready') {
      end = { x: tip.x - this.w * 0.03, y: tip.y + this.h * 0.2 };
      slack = 0.8;
    }
    if (!end) return;
    const sag = slack * (this.h * 0.12 + Math.abs(end.x - tip.x) * 0.1);
    const jitter = v.phase === 'fight' && v.tension > 0.85 ? Math.sin(v.time * 60) * 3 * (v.tension - 0.8) * 5 : 0;
    const cx = (tip.x + end.x) / 2;
    const cy = (tip.y + end.y) / 2 + sag + jitter;
    if (v.snapped > 0) {
      // Cut: two loose ends.
      const k = Math.min(1, v.snapped);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.quadraticCurveTo(tip.x - this.w * 0.05, tip.y + this.h * 0.12 * k, tip.x - this.w * 0.02 * k, tip.y + this.h * 0.3 * k);
      ctx.stroke();
      return;
    }
    const hot = v.phase === 'fight' ? Math.max(0, Math.min(1, (v.tension - 0.7) / 0.3)) : 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgb(255,${Math.round(255 - 150 * hot)},${Math.round(255 - 170 * hot)})`;
    ctx.lineWidth = 1.6 + hot * 2.4 + (v.phase === 'fight' ? v.tension * 1.2 : 0);
    ctx.shadowColor = hot > 0.4 ? 'rgba(255,60,60,0.8)' : 'rgba(0,30,60,0.35)';
    ctx.shadowBlur = hot > 0.4 ? 8 : 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(cx, cy, end.x, end.y);
    ctx.stroke();
    ctx.restore();
    if (v.phase === 'landed' && v.fish) {
      const k = Math.min(1, v.lift);
      const len = fishPixels(v.fish.grams, this.w, this.h) * 1.4;
      const p = { x: end.x, y: end.y + len * 0.42 };
      const rot = Math.PI / 2 - 0.3 + Math.sin(v.time * 9) * 0.12 * (1 - k * 0.3);
      const look = v.fish.v;
      const art = picture(variantArt(v.fish.id, look)) ?? picture(fishArt(v.fish.id));
      if (art) {
        // The catch's own painting, hanging head up from the line (James, 18 Dec 2026), in its special look if it has one.
        const big = look === 'monster' ? 1.35 : 1;
        const fh = len * big * (art.naturalHeight / art.naturalWidth);
        ctx.save();
        ctx.translate(p.x, p.y - Math.sin(k * 1.6) * 6);
        ctx.rotate(rot);
        ctx.filter = lookFilter(look);
        if (look === 'glow') {
          ctx.shadowColor = 'rgba(140,220,255,0.95)';
          ctx.shadowBlur = 24;
        }
        ctx.drawImage(art, (-len * big) / 2, -fh / 2, len * big, fh);
        ctx.filter = 'none';
        ctx.shadowBlur = 0;
        const hat = look === 'monster' ? picture('crown') : look === 'santa' ? picture('santa-hat') : null;
        if (hat) {
          const hw = len * 0.32;
          ctx.drawImage(hat, len * big * 0.5 - hw * 0.9, -fh / 2 - hw * 0.4, hw, hw * (hat.naturalHeight / hat.naturalWidth));
        }
        ctx.restore();
        if (look === 'shiny' && !still()) drawSparkles(ctx, p.x, p.y, len * 0.7, v.time);
      } else drawFish(ctx, v.fish.id, p.x, p.y - Math.sin(k * 1.6) * 6, len, { rot, wag: Math.sin(v.time * 14) });
    }
  }

  /** The cast's power arc by the rod. */
  private drawPower(ctx: CanvasRenderingContext2D, v: FishView): void {
    if (v.phase !== 'charging') return;
    const cx = this.w * (this.w < 600 ? 0.5 : 0.6);
    const cy = this.h * 0.62;
    const r = Math.min(this.w, this.h) * 0.11;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.34;
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    const g = v.power;
    ctx.strokeStyle = g > 0.85 ? '#ffd23a' : g > 0.5 ? '#9be86a' : '#7be0ff';
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * g));
    ctx.stroke();
    ctx.restore();
  }

  private drawShore(ctx: CanvasRenderingContext2D): void {
    const { w, h } = this;
    const L = LOOKS[this.time];
    const dark = L.light;
    const mul = (c: [number, number, number]) => `rgb(${Math.round(c[0] * dark)},${Math.round(c[1] * dark)},${Math.round(c[2] * dark)})`;
    const still = reduced();
    const t = performance.now() / 1000;
    if (this.spot === 'wharf' || this.spot === 'harbour') {
      // A wooden wharf in the foreground, planks running toward the water, posts at the edge.
      const top = h * 0.9;
      ctx.fillStyle = mul([150, 100, 60]);
      ctx.fillRect(0, top, w, h - top);
      ctx.fillStyle = mul([185, 130, 78]);
      ctx.fillRect(0, top, w, h * 0.022);
      ctx.strokeStyle = 'rgba(60,30,10,0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const x = (i / 8) * w;
        ctx.beginPath();
        ctx.moveTo(x * 0.9 + w * 0.05, top + h * 0.022);
        ctx.lineTo(x * 1.4 - w * 0.2, h);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const x = w * (0.05 + i * 0.32);
        ctx.fillStyle = mul([110, 72, 42]);
        ctx.fillRect(x, top - h * 0.05, w * 0.03, h * 0.07);
        ctx.fillStyle = mul([140, 96, 56]);
        ctx.fillRect(x, top - h * 0.05, w * 0.012, h * 0.07);
      }
      if (this.spot === 'harbour') {
        // The dinghy's bow at the left, and a mooring buoy out on the water.
        ctx.fillStyle = mul([240, 240, 235]);
        ctx.beginPath();
        ctx.moveTo(0, top - h * 0.06);
        ctx.quadraticCurveTo(w * 0.25, top - h * 0.1, w * 0.3, top - h * 0.02);
        ctx.lineTo(0, top);
        ctx.fill();
        ctx.fillStyle = mul([220, 60, 50]);
        ctx.fillRect(0, top - h * 0.06, w * 0.28, h * 0.012);
        ctx.fillStyle = mul([255, 160, 40]);
        ctx.beginPath();
        ctx.arc(w * 0.1, hyBuoy(this), 7, 0, TAU);
        ctx.fill();
      }
    } else if (this.spot === 'beach') {
      // Golden sand with a foamy edge that washes in and out.
      const wash = still ? 0 : Math.sin(t * 0.8) * h * 0.012;
      const top = h * 0.88 + wash;
      ctx.fillStyle = mul([245, 220, 150]);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.84);
      ctx.quadraticCurveTo(w * 0.5, top - h * 0.02, w, h * 0.86);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.84);
      ctx.quadraticCurveTo(w * 0.5, top - h * 0.02, w, h * 0.86);
      ctx.stroke();
      ctx.fillStyle = mul([225, 195, 120]);
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.arc(seeded(i) * w, h * (0.9 + seeded(i + 30) * 0.09), 2 + seeded(i + 9) * 3, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = mul([250, 150, 150]);
      ctx.beginPath();
      ctx.arc(w * 0.2, h * 0.95, 9, Math.PI, TAU);
      ctx.fill();
    } else if (this.spot === 'rocks') {
      // Grey-brown rocks with weed and a white wash of foam.
      const rock = (x: number, y: number, rw: number, rh: number, c: [number, number, number]) => {
        ctx.fillStyle = mul(c);
        ctx.beginPath();
        ctx.moveTo(x, y + rh);
        ctx.bezierCurveTo(x, y + rh * 0.2, x + rw * 0.25, y, x + rw * 0.55, y + rh * 0.05);
        ctx.bezierCurveTo(x + rw * 0.9, y + rh * 0.1, x + rw, y + rh * 0.6, x + rw, y + rh);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x + rw * 0.2, y + rh * 0.12, rw * 0.3, rh * 0.1);
      };
      rock(-w * 0.05, h * 0.82, w * 0.5, h * 0.2, [110, 100, 92]);
      rock(w * 0.3, h * 0.9, w * 0.4, h * 0.12, [138, 126, 112]);
      rock(w * 0.62, h * 0.84, w * 0.45, h * 0.2, [96, 88, 82]);
      ctx.fillStyle = mul([60, 120, 70]);
      for (let i = 0; i < 12; i++) ctx.fillRect(w * (0.08 + i * 0.08), h * 0.97, 3, -h * 0.03);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 6; i++) {
        const fx = w * (0.1 + i * 0.16) + (still ? 0 : Math.sin(t + i) * 8);
        ctx.beginPath();
        ctx.ellipse(fx, h * (0.83 + (i % 2) * 0.04), w * 0.05, h * 0.008, 0, 0, TAU);
        ctx.fill();
      }
    } else {
      // The Deep: the launch's white rail and deck.
      const top = h * 0.9;
      ctx.fillStyle = mul([232, 236, 240]);
      ctx.fillRect(0, top, w, h - top);
      ctx.fillStyle = mul([40, 90, 160]);
      ctx.fillRect(0, top, w, h * 0.012);
      ctx.strokeStyle = mul([250, 250, 250]);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, top - h * 0.06);
      ctx.lineTo(w, top - h * 0.06);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w * (i / 7), top - h * 0.06);
        ctx.lineTo(w * (i / 7), top);
        ctx.stroke();
      }
    }
  }
}

const hyBuoy = (s: FishScene): number => s.h * 0.6;
const still = reduced;

/** How long a fish is drawn at full scale, from its weight. */
export function fishPixels(grams: number, w: number, h: number): number {
  const kg = Math.min(40, grams / 1000);
  return (30 + 62 * Math.sqrt(kg / 40)) * (Math.min(w, h * 1.1) / 420);
}

/** Where each spot's sign sits on the Dock picture, as percentages of the window, for a wide window (`l`) and a tall one (`p`). */
export const BAY_POS: Record<SpotId, { l: [number, number]; p: [number, number] }> = {
  deep: { l: [50, 36], p: [50, 34] },
  harbour: { l: [17, 56], p: [26, 48] },
  wharf: { l: [82, 52], p: [74, 50] },
  beach: { l: [30, 74], p: [28, 66] },
  rocks: { l: [68, 74], p: [72, 66] },
  river: { l: [8, 72], p: [14, 74] },
  wreck: { l: [80, 34], p: [78, 30] },
  pools: { l: [90, 80], p: [86, 80] },
};

/** The whole bay on the Dock screen: sky, far island, the sea, and a little picture for each spot under its sign. */
export function drawBay(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, time: Time, t: number, selected: SpotId | null): void {
  const portrait = h > w * 1.05;
  const still = reduced();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const painted = picture('dock-bay');
  const hy = h * (portrait ? 0.26 : 0.27);
  if (painted) {
    const k = Math.max(w / painted.naturalWidth, h / painted.naturalHeight);
    ctx.drawImage(painted, (w - painted.naturalWidth * k) / 2, (h - painted.naturalHeight * k) / 2, painted.naturalWidth * k, painted.naturalHeight * k);
    if (time !== 'day') {
      ctx.fillStyle = time === 'night' ? 'rgba(6,16,50,0.55)' : time === 'evening' ? 'rgba(255,120,60,0.18)' : 'rgba(255,190,140,0.14)';
      ctx.fillRect(0, 0, w, h);
    }
    return;
  }
  const L = LOOKS[time];
  drawSky(ctx, w, hy, time, t);
  drawGulls(ctx, w, hy, t, still);
  // Far hills.
  ctx.fillStyle = L.hill2;
  ctx.beginPath();
  ctx.moveTo(0, hy);
  ctx.lineTo(0, hy - hy * 0.25);
  ctx.bezierCurveTo(w * 0.15, hy - hy * 0.4, w * 0.3, hy - hy * 0.1, w * 0.45, hy);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = L.hill;
  ctx.beginPath();
  ctx.moveTo(w * 0.55, hy);
  ctx.bezierCurveTo(w * 0.7, hy - hy * 0.3, w * 0.9, hy - hy * 0.4, w, hy - hy * 0.12);
  ctx.lineTo(w, hy);
  ctx.fill();
  drawPohutukawa(ctx, w * 0.1, hy - hy * 0.13, Math.min(w, h) * 0.13, L.light);
  drawPohutukawa(ctx, w * 0.9, hy - hy * 0.04, Math.min(w, h) * 0.1, L.light);
  drawWater(ctx, w, h, hy, time, t, still);

  const at = (id: SpotId): Pt => {
    const p = BAY_POS[id][portrait ? 'p' : 'l'];
    return { x: (p[0] / 100) * w, y: (p[1] / 100) * h };
  };
  const u = Math.min(w, h * 1.4) / 700;
  const bob = (i: number) => (still ? 0 : Math.sin(t * 1.6 + i) * 3 * u);
  const glow = (id: SpotId, p: Pt) => {
    if (selected !== id) return;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 110 * u);
    g.addColorStop(0, 'rgba(255,240,150,0.65)');
    g.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = g;
    ctx.fillRect(p.x - 120 * u, p.y - 120 * u, 240 * u, 240 * u);
  };

  // The Deep: a white launch out on deep dark water.
  {
    const p = at('deep');
    glow('deep', p);
    ctx.fillStyle = 'rgba(8,60,110,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 30 * u, 150 * u, 28 * u, 0, 0, TAU);
    ctx.fill();
    const y = p.y + 24 * u + bob(1);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#46607a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 70 * u, y - 12 * u);
    ctx.lineTo(p.x + 76 * u, y - 12 * u);
    ctx.lineTo(p.x + 54 * u, y + 14 * u);
    ctx.lineTo(p.x - 56 * u, y + 14 * u);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8f1fa';
    ctx.fillRect(p.x - 18 * u, y - 36 * u, 44 * u, 24 * u);
    ctx.fillStyle = '#7be0ff';
    ctx.fillRect(p.x - 12 * u, y - 30 * u, 32 * u, 10 * u);
    ctx.fillStyle = '#e5392f';
    ctx.fillRect(p.x - 70 * u, y - 4 * u, 124 * u, 5 * u);
  }
  // The Harbour: a jetty with a red-and-white dinghy and a moored buoy.
  {
    const p = at('harbour');
    glow('harbour', p);
    const y = p.y + 22 * u + bob(2);
    ctx.fillStyle = '#9a6a3c';
    ctx.fillRect(p.x - 120 * u, p.y + 4 * u, 130 * u, 9 * u);
    ctx.fillStyle = '#6a4424';
    for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 112 * u + i * 36 * u, p.y + 13 * u, 6 * u, 24 * u);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#46607a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 14 * u, y - 6 * u);
    ctx.lineTo(p.x + 98 * u, y - 6 * u);
    ctx.quadraticCurveTo(p.x + 84 * u, y + 16 * u, p.x + 52 * u, y + 16 * u);
    ctx.quadraticCurveTo(p.x + 24 * u, y + 14 * u, p.x + 14 * u, y - 6 * u);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5392f';
    ctx.fillRect(p.x + 16 * u, y - 6 * u, 82 * u, 5 * u);
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.arc(p.x + 128 * u, y + 6 * u + bob(3), 8 * u, 0, TAU);
    ctx.fill();
  }
  // The Wharf: a long wooden pier running out into the water, with posts.
  {
    const p = at('wharf');
    glow('wharf', p);
    ctx.fillStyle = '#b9824a';
    ctx.beginPath();
    ctx.moveTo(p.x + 30 * u, p.y + 70 * u);
    ctx.lineTo(p.x - 70 * u, p.y - 18 * u);
    ctx.lineTo(p.x - 40 * u, p.y - 22 * u);
    ctx.lineTo(p.x + 90 * u, p.y + 62 * u);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a4424';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#6a4424';
    for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 60 * u + i * 38 * u, p.y - 10 * u + i * 22 * u, 7 * u, 36 * u);
  }
  // The Beach: golden sand with a towel and an umbrella.
  {
    const p = at('beach');
    glow('beach', p);
    ctx.fillStyle = '#f5dc96';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 26 * u, 150 * u, 52 * u, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 26 * u, 152 * u, 54 * u, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = '#e5392f';
    ctx.beginPath();
    ctx.arc(p.x + 70 * u, p.y + 4 * u, 28 * u, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x + 70 * u, p.y + 4 * u, 28 * u, Math.PI * 1.34, Math.PI * 1.67);
    ctx.lineTo(p.x + 70 * u, p.y + 4 * u);
    ctx.fill();
    ctx.strokeStyle = '#6a4424';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x + 70 * u, p.y + 4 * u);
    ctx.lineTo(p.x + 70 * u, p.y + 44 * u);
    ctx.stroke();
  }
  // The Rocks: a pile of grey rocks with foam.
  {
    const p = at('rocks');
    glow('rocks', p);
    for (const [dx, dy, s, c] of [[-60, 30, 54, '#7c726a'], [10, 20, 70, '#8e8478'], [70, 34, 48, '#6a625c'], [-14, 40, 40, '#9a9084']] as const) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(p.x + dx * u, p.y + dy * u, s * u, s * 0.55 * u, 0, Math.PI, TAU);
      ctx.fill();
      ctx.fillRect(p.x + dx * u - s * u, p.y + dy * u, s * 2 * u, 6 * u);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 44 * u + bob(5), 120 * u, 9 * u, 0, 0, TAU);
    ctx.fill();
  }
}
