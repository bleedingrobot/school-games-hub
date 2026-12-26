/**
 * Toon Flap's canvas drawing, with DRAWN STAND-IN art (docs/TOON-FLAP-ART-PLAN.md). One look per level, the 12 flyers and the
 * 7 trails. Painted art (art/art.ts) is used instead when a picture is given and has loaded. This file only draws: Math.sin
 * is fine here because nothing in it touches the physics.
 *
 * Units: the course is in "units" (shared/toonflap/config.ts). The sky is SKY units tall; a thin ceiling and a ground strip
 * are drawn either side of it, so a bird touching 0 or SKY touches what the pupil sees.
 */
import { BIRD_HALF, BIRD_SIZE, BOSS_HITS, SKY, START_X, START_Y, WALL_WIDTH } from '../../../shared/toonflap/config';
import { wallGaps, zoneOn, type RunState } from '../../../shared/toonflap/engine';
import type { Course, Wall, Zone } from '../../../shared/toonflap/levels';
import { COLOURS, HATS, STICKERS, type Look } from '../../../shared/toonflap/workshop';
import { bossArt, extraArt, flyerArt, hatArt, kidsArt, stickerArt, trailArt, uiArt, worldArt, type FlyerPose } from './art/art';

const TAU = Math.PI * 2;
export const TOP_PAD = 0.25;
export const GROUND = 0.5;
const VIEW_H = SKY + TOP_PAD + GROUND;
/** The bird sits this far across the screen. */
export const BIRD_AT = 0.28;
/** The flyer is drawn a little bigger than its hit box so small children can see it (the hit box is still BIRD_SIZE). */
export const BIRD_LOOK = 1.4;
/** At least this many units show ahead of the bird, even on a narrow phone. */
const MIN_AHEAD = 7.5;
/** Fog: walls are clear this close to the bird (units ahead), and gone by FOG_FAR. */
const FOG_NEAR = 2.5;
const FOG_FAR = 6;

type Ctx = CanvasRenderingContext2D;

export interface View {
  w: number;
  h: number;
  /** Pixels a unit. */
  s: number;
  camX: number;
  offY: number;
}

export interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  k: number;
}

export interface SceneOpts {
  course: Course;
  state: RunState;
  w: number;
  h: number;
  /** Seconds, for animation. */
  time: number;
  reduced: boolean;
  /** Screen shake in pixels. */
  shake: number;
  flyer: string;
  shiny: boolean;
  trail: string | null;
  particles: TrailParticle[];
  pose: FlyerPose;
  /** Labels for each answer wall (bottom to top), or null for arrows (maths off). */
  labels: Array<readonly (number | string)[]> | null;
  ghostPath: boolean;
  /** Draw this world instead of the course's own (Sky Dash Christmas uses Christmas Coast, 11). */
  world?: number;
  /** Sky Dash Christmas: how strongly the screen pulses on the beat, 0 to 1. */
  beat?: number;
  /** Levels with 'chase' (Mystery Woods): how close the storm cloud is, 0 (a sliver at the left edge) to 1 (right behind the bird). */
  chase?: number;
  /** Levels with 'smash' (Brick Town): wall index to the `time` (seconds, the same clock as `time`) it was smashed. A smashed wall bursts into bricks for about a second, then isn't drawn. */
  smashed?: ReadonlyMap<number, number>;
  /** Boss flights: right answer gaps so far (the boss's hits), and the seconds since the last hit (missing: none yet). */
  bossHits?: number;
  bossHurt?: number;
  /** The player's Flyer Workshop look (colour, hat, sticker). */
  look?: Look;
}

export function makeView(state: RunState, w: number, h: number): View {
  const s = Math.min(h / VIEW_H, (w * (1 - BIRD_AT)) / MIN_AHEAD);
  return { w, h, s, camX: state.x - (BIRD_AT * w) / s, offY: (h - s * VIEW_H) / 2 };
}

const sx = (v: View, x: number) => (x - v.camX) * v.s;
const sy = (v: View, y: number) => v.offY + (SKY + TOP_PAD - y) * v.s;

/* ---------- small helpers ---------- */

const rnd = (i: number, k: number): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
function circ(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
}
function ell(c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
}
function paint(c: Ctx, fill: string | null, stroke: string | null = null, lw = 1) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.lineJoin = 'round';
    c.stroke();
  }
}
function poly(c: Ctx, pts: number[]) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
}
function star(c: Ctx, x: number, y: number, r: number, points = 4, inner = 0.4) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (i * Math.PI) / points - Math.PI / 2;
    if (i === 0) c.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    else c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
}

/* ---------- painted pictures (art/art.ts), when there are any ---------- */

const images = new Map<string, HTMLImageElement | null>();
function picture(url: string | undefined): HTMLImageElement | null {
  if (!url || typeof Image === 'undefined') return null;
  let img = images.get(url);
  if (img === undefined) {
    img = new Image();
    img.src = url;
    images.set(url, img);
  }
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/** Draws a painted picture centred on (cx, cy), `w` wide, keeping its shape. */
function blit(c: Ctx, img: HTMLImageElement, cx: number, cy: number, w: number, alpha = 1) {
  const h = (w * img.naturalHeight) / img.naturalWidth;
  const a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  c.globalAlpha = a;
}

/** A few painted extras drifting in the back of a world: jellyfish in the reef, comets in space. */
function extras(p: P) {
  const id = p.n === 3 ? 'jellyfish' : p.n === 10 ? 'comet' : null;
  const img = id ? picture(extraArt(id)) : null;
  if (!img) return;
  const { c, v } = p;
  const wob = p.reduced ? 0 : 1;
  layer(p, 0.25, 9, (i, x0, tile) => {
    const r = rnd(i, 11);
    const size = v.s * (1.1 + r * 0.7);
    const x = x0 + tile * (0.2 + rnd(i, 12) * 0.6);
    const y = sy(v, 5 + rnd(i, 13) * 4 + (wob ? Math.sin(p.time * 0.8 + i) * 0.3 : 0));
    blit(c, img, x, y, size, 0.85);
  });
}

/* ---------- the worlds ---------- */

interface World {
  skyTop: string;
  skyBot: string;
  ink: string;
  ground: string;
  groundTop: string;
}

const WORLDS: World[] = [
  { skyTop: '#A9D8F0', skyBot: '#E6F3F7', ink: '#4f6d85', ground: '#9CCB6B', groundTop: '#7fb04f' },
  { skyTop: '#F7E3A1', skyBot: '#F2B97E', ink: '#5e2410', ground: '#E5B458', groundTop: '#c98f33' },
  { skyTop: '#2E9BD6', skyBot: '#8fdcec', ink: '#2a1445', ground: '#F2D16B', groundTop: '#d9b24a' },
  { skyTop: '#EFE2C2', skyBot: '#E4D3A8', ink: '#4a2a14', ground: '#f3ead0', groundTop: '#2b2b2b' },
  { skyTop: '#6FB8E8', skyBot: '#FBE48A', ink: '#1a1a1a', ground: '#6FBF4A', groundTop: '#8C8C8C' },
  { skyTop: '#2B2A5C', skyBot: '#4F8C8B', ink: '#0c0b1f', ground: '#1e1b3f', groundTop: '#7FB069' },
  { skyTop: '#8FC3E8', skyBot: '#E3F0F8', ink: '#4a5d72', ground: '#F4F6F8', groundTop: '#c9d4de' },
  { skyTop: '#F7C77A', skyBot: '#FBE7C0', ink: '#1e1818', ground: '#3B3434', groundTop: '#F26B1D' },
  { skyTop: '#141E4A', skyBot: '#432a78', ink: '#02030c', ground: '#0c1030', groundTop: '#3EE0FF' },
  { skyTop: '#1D2340', skyBot: '#3b3f78', ink: '#0a0d20', ground: '#4d4780', groundTop: '#C3B1E1' },
  // 11 Christmas Coast: a Kiwi summer Christmas beach
  { skyTop: '#5EC8F2', skyBot: '#D9F4FB', ink: '#5a1414', ground: '#F3DC9B', groundTop: '#E2C277' },
  // World 2, Toon Studios (12 to 21)
  { skyTop: '#d4d4d4', skyBot: '#f3f3f3', ink: '#141414', ground: '#9c9c9c', groundTop: '#262626' }, // 12 Old Reel (black and white)
  { skyTop: '#fbf3dc', skyBot: '#f3e4b8', ink: '#1a1a1a', ground: '#efe0b0', groundTop: '#d62828' }, // 13 Funny Pages (newsprint)
  { skyTop: '#ffd1e8', skyBot: '#d8fff0', ink: '#8a2a5c', ground: '#ffb3d9', groundTop: '#8ee6c0' }, // 14 Candy Kingdom
  { skyTop: '#1f4a58', skyBot: '#f08a3c', ink: '#0c1418', ground: '#2b2a24', groundTop: '#7a4a1e' }, // 15 Mystery Woods (dusk)
  { skyTop: '#ffe14d', skyBot: '#fff3a8', ink: '#111111', ground: '#e63946', groundTop: '#1d4ed8' }, // 16 Pop Art City
  { skyTop: '#bfeee8', skyBot: '#fff1d6', ink: '#24474a', ground: '#3fb8a8', groundTop: '#e0453a' }, // 17 Rhyme Hills
  { skyTop: '#9ec9f0', skyBot: '#eaf6ff', ink: '#4a6a8a', ground: '#a9d98a', groundTop: '#86c068' }, // 18 Cloud Meadow
  { skyTop: '#3d9bff', skyBot: '#a8d8ff', ink: '#10204a', ground: '#5bb53a', groundTop: '#7b4a1f' }, // 19 Pixel Peaks
  { skyTop: '#4fc3f7', skyBot: '#c8ecfb', ink: '#1a1a1a', ground: '#2e9e3e', groundTop: '#1c7a2c' }, // 20 Brick Town
  { skyTop: '#5b2a86', skyBot: '#ff9a3c', ink: '#0d0d0d', ground: '#2a1a3a', groundTop: '#ff5a36' }, // 21 Saturday Showdown
  // Expansion 2: the seasonal skies and the boss skies
  { skyTop: '#0b1431', skyBot: '#2a3a73', ink: '#050810', ground: '#0b1226', groundTop: '#2c4a6a' }, // 22 Matariki Sky (winter night)
  { skyTop: '#c9ecff', skyBot: '#ffeaf6', ink: '#4a2a3a', ground: '#bfe8a8', groundTop: '#8fd27a' }, // 23 Easter Egg Sky (pastel spring)
  { skyTop: '#4b5568', skyBot: '#aeb7c4', ink: '#12151f', ground: '#3c4252', groundTop: '#ffd166' }, // 24 Grumble Cloud (stormy Donut Town)
  { skyTop: '#0a0f2e', skyBot: '#3a1f6e', ink: '#02030c', ground: '#0c1030', groundTop: '#ff3e9a' }, // 25 Robo Crow (neon night)
  { skyTop: '#f4ecd6', skyBot: '#c9bfa8', ink: '#0d0a24', ground: '#1a1030', groundTop: '#0d0a24' }, // 26 Ink Blob (inky comic sky)
  { skyTop: '#ff9a5c', skyBot: '#ffe0a0', ink: '#2a1020', ground: '#5a2a4a', groundTop: '#ffb02e' }, // 27 Big Balloon Baron (sunset)
];
/** A world's colours; a number past the list never throws (it gets the first world's). */
const worldOf = (n: number): World => WORLDS[n - 1] ?? WORLDS[0];

/** Everything a layer function needs. */
interface P {
  c: Ctx;
  v: View;
  n: number;
  time: number;
  reduced: boolean;
  /** The run, for things that change as it goes (locked gates, keys). */
  st?: RunState;
  /** Smashed walls (Brick Town), see SceneOpts. */
  smashed?: ReadonlyMap<number, number>;
  /** A boss flight's boss (its level id). */
  boss?: string;
}

/** Repeats `fn` along a layer that scrolls at `factor` of the speed. */
function layer(p: P, factor: number, tileUnits: number, fn: (i: number, x0: number, tile: number) => void) {
  const tile = tileUnits * p.v.s;
  const off = p.reduced ? 0 : p.v.camX * p.v.s * factor;
  for (let i = Math.floor(off / tile) - 1; i * tile - off < p.v.w; i++) fn(i, i * tile - off, tile);
}

/** A rolling silhouette along the layer, filled down to the ground. */
function ridge(p: P, factor: number, color: string, base: number, amp: number, wave: number, kind: 'round' | 'jag' = 'round', snow?: string) {
  const { c, v } = p;
  const off = p.reduced ? 0 : v.camX * v.s * factor;
  const lam = wave * v.s;
  const yAt = (px: number) => {
    const a = (px + off) / lam;
    if (kind === 'round') return sy(v, base + amp * (Math.sin(a) + 0.5 * Math.sin(a * 2.3 + 1) + 0.5));
    const f = a - Math.floor(a);
    const tri = f < 0.5 ? f * 2 : 2 - f * 2;
    return sy(v, base + amp * (tri + 0.35 * Math.sin(a * 5.1)) * (0.6 + 0.4 * Math.sin(a * 0.37 + 2)));
  };
  c.beginPath();
  c.moveTo(0, v.h);
  for (let px = 0; px <= v.w + 8; px += 8) c.lineTo(px, yAt(px));
  c.lineTo(v.w + 8, v.h);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (snow) {
    c.fillStyle = snow;
    for (let px = 0; px <= v.w; px += 8) {
      const y = yAt(px);
      if (y < sy(v, base + amp * 1.1)) c.fillRect(px, y, 9, Math.max(2, v.s * 0.28));
    }
  }
}

function clouds(p: P, factor: number, color: string, alpha = 0.8) {
  const { c, v } = p;
  layer(p, factor, 7, (i, x0, tile) => {
    const x = x0 + rnd(i, 1) * tile * 0.7;
    const y = sy(v, 7.6 + rnd(i, 2) * 1.6);
    const r = v.s * (0.45 + rnd(i, 3) * 0.3);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    for (const [dx, dy, k] of [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.35, -0.3, 0.8]]) {
      circ(c, x + dx * r, y + dy * r, r * k);
      c.fill();
    }
    c.globalAlpha = 1;
  });
}

function stars(p: P, factor: number, count: number, color = '#fff') {
  const { c, v } = p;
  layer(p, factor, 12, (i, x0, tile) => {
    for (let k = 0; k < count; k++) {
      const x = x0 + rnd(i, 10 + k) * tile;
      const y = sy(v, 0.8 + rnd(i, 40 + k) * 9);
      const tw = p.reduced ? 1 : 0.6 + 0.4 * Math.sin(p.time * 2 + k * 3 + i);
      c.globalAlpha = tw;
      c.fillStyle = color;
      c.fillRect(x, y, Math.max(1.5, v.s * 0.07), Math.max(1.5, v.s * 0.07));
    }
    c.globalAlpha = 1;
  });
}

function windows(c: Ctx, x: number, y: number, w: number, h: number, cols: number, rows: number, color: string, i: number, density = 0.7) {
  const cw = w / (cols * 2 + 1);
  const ch = h / (rows * 2 + 1);
  c.fillStyle = color;
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) if (rnd(i + a * 3.1, b + 7) < density) c.fillRect(x + cw * (1 + a * 2), y + ch * (1 + b * 2), cw, ch);
}

/* back layers (far) and mid layers, one pair per level */

function back(p: P) {
  const { c, v, n } = p;
  const g = sy(v, 0);
  switch (n) {
    case 1:
      clouds(p, 0.04, '#ffffff', 0.85);
      ridge(p, 0.1, '#bddba0', 2.4, 0.7, 11);
      ridge(p, 0.16, '#aed38c', 1.5, 0.5, 7);
      break;
    case 2:
      c.fillStyle = '#fff1b8';
      circ(c, v.w * 0.78, sy(v, 8), v.s * 0.9);
      c.fill();
      layer(p, 0.1, 7, (i, x0, tile) => {
        const mh = (2.2 + rnd(i, 1) * 2.6) * v.s;
        const mw = tile * (0.38 + rnd(i, 2) * 0.2);
        const x = x0 + rnd(i, 3) * tile * 0.4;
        poly(c, [x, g, x + mw * 0.12, g - mh, x + mw * 0.88, g - mh, x + mw, g]);
        paint(c, '#9a7aa8');
      });
      break;
    case 3: {
      // pale flower-shaped clouds in the water, and goofy coral houses
      layer(p, 0.05, 6, (i, x0, tile) => {
        const x = x0 + rnd(i, 1) * tile;
        const y = sy(v, 7.4 + rnd(i, 2) * 1.8);
        const r = v.s * 0.4;
        c.globalAlpha = 0.55;
        for (let k = 0; k < 5; k++) {
          circ(c, x + Math.cos((k * TAU) / 5) * r * 1.3, y + Math.sin((k * TAU) / 5) * r * 1.3, r);
          paint(c, k % 2 ? '#ffd0e0' : '#A6E3D9');
        }
        c.globalAlpha = 1;
      });
      layer(p, 0.14, 4.2, (i, x0, tile) => {
        const h = (1.8 + rnd(i, 1) * 2.4) * v.s;
        const w = tile * 0.55;
        const x = x0 + rnd(i, 2) * tile * 0.35;
        rr(c, x, g - h, w, h, w * 0.45);
        paint(c, ['#e7709a', '#8E5CC7', '#6cc0c0', '#f0a050'][i & 3]);
        circ(c, x + w / 2, g - h * 0.6, w * 0.2);
        paint(c, '#d6f4ff', '#3d2a5a', 2);
      });
      break;
    }
    case 4: {
      // a kitchen wall: pale tiles and cupboards
      c.strokeStyle = 'rgba(160,130,90,0.22)';
      c.lineWidth = 1.5;
      const tile = v.s * 1.6;
      const off = p.reduced ? 0 : (v.camX * v.s * 0.1) % tile;
      for (let x = -off; x < v.w; x += tile) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, v.h);
        c.stroke();
      }
      for (let y = sy(v, 0) % tile; y < v.h; y += tile) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(v.w, y);
        c.stroke();
      }
      layer(p, 0.1, 6, (_i, x0, t) => {
        rr(c, x0 + t * 0.1, sy(v, 9.6), t * 0.8, v.s * 2.6, 6);
        paint(c, 'rgba(160,102,60,0.55)', 'rgba(90,50,20,0.5)', 2);
        rr(c, x0 + t * 0.2, sy(v, 9.3), t * 0.28, v.s * 2.0, 4);
        paint(c, 'rgba(180,125,80,0.6)');
        rr(c, x0 + t * 0.52, sy(v, 9.3), t * 0.28, v.s * 2.0, 4);
        paint(c, 'rgba(180,125,80,0.6)');
      });
      break;
    }
    case 5:
      clouds(p, 0.04, '#ffffff', 0.9);
      layer(p, 0.08, 13, (_i, x0) => {
        for (const dx of [0, 2.2]) {
          const x = x0 + dx * v.s;
          poly(c, [x, g, x + v.s * 0.35, g - v.s * 2.4, x + v.s * 1.15, g - v.s * 2.4, x + v.s * 1.5, g]);
          paint(c, '#c9c9d6');
          c.fillStyle = 'rgba(255,255,255,0.8)';
          circ(c, x + v.s * 0.8, g - v.s * 2.7, v.s * 0.4);
          c.fill();
        }
      });
      ridge(p, 0.12, '#8fce6c', 1.0, 0.35, 9);
      break;
    case 6: {
      c.fillStyle = 'rgba(255,240,200,0.18)';
      circ(c, v.w * 0.72, sy(v, 7.5), v.s * 1.9);
      c.fill();
      c.fillStyle = '#f7ecc7';
      circ(c, v.w * 0.72, sy(v, 7.5), v.s * 1.3);
      c.fill();
      c.fillStyle = 'rgba(200,190,150,0.5)';
      circ(c, v.w * 0.72 - v.s * 0.4, sy(v, 7.8), v.s * 0.28);
      c.fill();
      layer(p, 0.12, 11, (i, x0) => {
        const x = x0 + v.s;
        c.fillStyle = '#3a3470';
        c.fillRect(x, g - v.s * 3, v.s * 5, v.s * 3);
        poly(c, [x - v.s * 0.2, g - v.s * 3, x + v.s * 2.5, g - v.s * 4.6, x + v.s * 5.2, g - v.s * 3]);
        c.fill();
        c.fillRect(x + v.s * 0.4, g - v.s * 4.8, v.s * 0.9, v.s * 2);
        poly(c, [x + v.s * 0.3, g - v.s * 4.8, x + v.s * 0.85, g - v.s * 5.6, x + v.s * 1.5, g - v.s * 4.8]);
        c.fill();
        windows(c, x, g - v.s * 3, v.s * 5, v.s * 3, 4, 2, '#F2A541', i, 0.6);
      });
      break;
    }
    case 7:
      ridge(p, 0.08, '#8EA2B8', 2.2, 1.7, 8, 'jag', '#F4F6F8');
      ridge(p, 0.15, '#a8bacb', 1.2, 1.0, 5.5, 'jag', '#ffffff');
      break;
    case 8:
      layer(p, 0.08, 22, (_i, x0) => {
        const x = x0 + v.s * 4;
        poly(c, [x, g, x + v.s * 5, g - v.s * 5.2, x + v.s * 7, g - v.s * 5.2, x + v.s * 12, g]);
        paint(c, '#7a3028');
        poly(c, [x + v.s * 5, g - v.s * 5.2, x + v.s * 6, g - v.s * 4.6, x + v.s * 7, g - v.s * 5.2]);
        paint(c, '#F26B1D');
        c.globalAlpha = 0.5;
        for (let k = 0; k < 4; k++) {
          const t = p.reduced ? 0 : (p.time * 0.3 + k * 0.25) % 1;
          circ(c, x + v.s * 6 + Math.sin(k + p.time * 0.3) * v.s * 0.3, g - v.s * (5.6 + t * 2.6), v.s * (0.5 + t * 0.6));
          paint(c, '#d9ccc0');
        }
        c.globalAlpha = 1;
      });
      c.fillStyle = '#3F8F8C';
      c.fillRect(0, g - v.s * 0.5, v.w, v.s);
      break;
    case 9:
      stars(p, 0.03, 6, '#bde8ff');
      layer(p, 0.08, 3, (i, x0, tile) => {
        const h = (2.5 + rnd(i, 1) * 3.5) * v.s;
        const x = x0 + tile * 0.05;
        c.fillStyle = '#1e2a6e';
        rr(c, x, g - h, tile * 0.8, h, 6);
        c.fill();
        windows(c, x, g - h, tile * 0.8, h, 3, Math.max(2, Math.floor(h / v.s / 0.7)), '#FFD84A', i, 0.45);
      });
      break;
    case 11:
      // a summer Christmas beach: the sun, a turquoise sea and red-flowering trees
      c.fillStyle = '#fff4b0';
      circ(c, v.w * 0.8, sy(v, 8.2), v.s * 0.9);
      c.fill();
      clouds(p, 0.04, '#ffffff', 0.8);
      c.fillStyle = '#3cc2c9';
      c.fillRect(-20, sy(v, 2.2), v.w + 40, g - sy(v, 2.2));
      c.fillStyle = 'rgba(255,255,255,0.5)';
      layer(p, 0.12, 3, (i, x0, tile) => c.fillRect(x0 + rnd(i, 1) * tile, sy(v, 1.6 + rnd(i, 2) * 0.5), v.s * 0.6, Math.max(2, v.s * 0.05)));
      layer(p, 0.16, 8, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const top = sy(v, 3.2 + rnd(i, 2) * 0.8);
        c.fillStyle = '#6b4a2b';
        c.fillRect(x - v.s * 0.12, top, v.s * 0.24, g - top);
        for (let k = 0; k < 5; k++) {
          circ(c, x + (k - 2) * v.s * 0.55, top - (k % 2) * v.s * 0.35, v.s * 0.7);
          paint(c, '#2f6b3a');
        }
        for (let k = 0; k < 9; k++) {
          circ(c, x + (rnd(i, 20 + k) - 0.5) * v.s * 2.8, top - v.s * 0.3 + (rnd(i, 40 + k) - 0.5) * v.s, v.s * 0.16);
          paint(c, '#d7263d');
        }
      });
      break;
    case 12: {
      // Old Reel: a grey rubber-hose town on old film, with scratches and flicker
      clouds(p, 0.04, '#ffffff', 0.9);
      layer(p, 0.1, 3.4, (i, x0, tile) => {
        const h = (1.8 + rnd(i, 1) * 2.8) * v.s;
        rr(c, x0 + tile * 0.1, g - h, tile * 0.6, h + 12, v.s * 0.3);
        paint(c, i % 2 ? '#bcbcbc' : '#a8a8a8', '#4a4a4a', 1.5);
        windows(c, x0 + tile * 0.1, g - h, tile * 0.6, h, 2, Math.max(1, Math.floor(h / v.s / 0.9)), '#ececec', i, 0.6);
      });
      if (p.reduced) {
        c.fillStyle = 'rgba(20,20,20,0.18)';
        for (const f of [0.23, 0.61]) c.fillRect(v.w * f, 0, 1.5, v.h);
      } else {
        const f = Math.floor(p.time * 12);
        c.fillStyle = 'rgba(20,20,20,0.32)';
        for (let k = 0; k < 4; k++) if (rnd(f, k) < 0.7) c.fillRect(rnd(f, k + 9) * v.w, 0, 1.5, v.h);
        c.fillStyle = 'rgba(20,20,20,0.3)';
        for (let k = 0; k < 10; k++) c.fillRect(rnd(f, k + 20) * v.w, rnd(f, k + 30) * v.h, 2, 2);
        c.fillStyle = `rgba(0,0,0,${0.02 + 0.06 * rnd(f, 77)})`;
        c.fillRect(-20, -20, v.w + 40, v.h + 40);
      }
      break;
    }
    case 13: {
      // Funny Pages: newsprint with halftone dots and comic panel gutters
      ridge(p, 0.08, '#f6d9a0', 2.4, 0.6, 9);
      const d = v.s * 0.34;
      const off = p.reduced ? 0 : (v.camX * v.s * 0.05) % d;
      c.beginPath();
      for (let y = d / 2; y < g; y += d) {
        const r = d * 0.34 * (1 - y / g) + 0.4;
        for (let x = -off + ((Math.round(y / d) % 2) * d) / 2; x < v.w + d; x += d) {
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, TAU);
        }
      }
      c.fillStyle = 'rgba(214,40,40,0.35)';
      c.fill();
      layer(p, 0.18, 13, (_i, x0, tile) => {
        const gx = x0 + tile * 0.55;
        c.fillStyle = '#fffdf3';
        c.fillRect(gx, 0, v.s * 0.4, v.h);
        c.fillStyle = '#1a1a1a';
        c.fillRect(gx - 2, 0, 3, v.h);
        c.fillRect(gx + v.s * 0.4 - 1, 0, 3, v.h);
      });
      break;
    }
    case 14: {
      // Candy Kingdom: cotton-candy clouds and gumdrop hills
      clouds(p, 0.04, '#fff6fb', 0.9);
      ridge(p, 0.08, '#ffc2e0', 2.6, 0.6, 10);
      ridge(p, 0.14, '#b8f0d8', 1.6, 0.5, 7);
      layer(p, 0.12, 4.5, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const r = v.s * (0.9 + rnd(i, 2) * 0.7);
        c.beginPath();
        c.ellipse(x, g, r, r * 1.1, 0, Math.PI, 0);
        c.closePath();
        paint(c, ['#ff9ccc', '#ffe08a', '#a8e6ff', '#c9a8ff'][i & 3], '#ffffffaa', 2);
        c.fillStyle = 'rgba(255,255,255,0.8)';
        for (let k = 0; k < 6; k++) c.fillRect(x + (rnd(i, 10 + k) - 0.5) * r * 1.4, g - rnd(i, 20 + k) * r * 0.9 - 4, 3, 3);
      });
      break;
    }
    case 15: {
      // Mystery Woods: a low dusk sun and dark pine silhouettes
      c.fillStyle = '#ffb55e';
      circ(c, v.w * 0.7, sy(v, 2.6), v.s * 1.1);
      c.fill();
      stars(p, 0.03, 4, '#cfeaff');
      ridge(p, 0.08, '#2d5560', 2.8, 1.0, 12, 'jag');
      const pine = (x: number, h: number, w: number, col: string) => {
        c.fillStyle = col;
        for (let k = 0; k < 4; k++) {
          const top = g - h + (k * h) / 4.6;
          const half = w * (0.35 + k * 0.2);
          poly(c, [x, top - h * 0.2, x - half, top + h * 0.3, x + half, top + h * 0.3]);
          c.fill();
        }
        c.fillRect(x - w * 0.06, g - h * 0.15, w * 0.12, h * 0.15);
      };
      layer(p, 0.12, 2.2, (i, x0, tile) => pine(x0 + tile * rnd(i, 1), v.s * (2.4 + rnd(i, 2) * 1.6), v.s * 0.9, '#173640'));
      layer(p, 0.18, 2.9, (i, x0, tile) => pine(x0 + tile * rnd(i, 3), v.s * (2.8 + rnd(i, 4) * 1.8), v.s * 1.1, '#0f2229'));
      break;
    }
    case 16: {
      // Pop Art City: big comic dots, a bright skyline and a POW burst
      c.fillStyle = 'rgba(230,57,70,0.28)';
      const d = v.s * 0.55;
      const off = p.reduced ? 0 : (v.camX * v.s * 0.05) % d;
      c.beginPath();
      for (let y = d / 2; y < g; y += d) for (let x = -off + ((Math.round(y / d) % 2) * d) / 2; x < v.w + d; x += d) {
        c.moveTo(x + d * 0.22, y);
        c.arc(x, y, d * 0.22, 0, TAU);
      }
      c.fill();
      layer(p, 0.06, 16, (i, x0) => {
        const x = x0 + v.s * 5;
        const y = sy(v, 6.6 - rnd(i, 1) * 1.4);
        star(c, x, y, v.s * 1.3, 10, 0.62);
        paint(c, '#fff', '#111', Math.max(2, v.s * 0.07));
        c.fillStyle = '#e63946';
        c.font = `900 ${v.s * 0.7}px system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('POW!', x, y);
      });
      layer(p, 0.1, 2.6, (i, x0, tile) => {
        const h = (2 + rnd(i, 1) * 3.4) * v.s;
        c.fillStyle = ['#1d4ed8', '#e63946', '#ff9f1c'][i % 3];
        c.fillRect(x0 + tile * 0.08, g - h, tile * 0.74, h);
        c.strokeStyle = '#111';
        c.lineWidth = Math.max(2, v.s * 0.07);
        c.strokeRect(x0 + tile * 0.08, g - h, tile * 0.74, h);
        windows(c, x0 + tile * 0.08, g - h, tile * 0.74, h, 2, Math.max(1, Math.floor(h / v.s / 0.8)), '#fff7c2', i, 0.6);
      });
      break;
    }
    case 17: {
      // Rhyme Hills: curly storybook hills and striped trees
      clouds(p, 0.04, '#ffffff', 0.9);
      ridge(p, 0.08, '#8fdccf', 2.8, 0.9, 9);
      ridge(p, 0.14, '#5cc5b5', 1.8, 0.6, 6);
      layer(p, 0.14, 3.6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const h = v.s * (1.6 + rnd(i, 2) * 0.8);
        c.fillStyle = '#7a5a3a';
        c.fillRect(x - v.s * 0.07, g - h, v.s * 0.14, h);
        for (let k = 0; k < 4; k++) {
          ell(c, x, g - h - v.s * 0.2, v.s * (0.7 - k * 0.16), v.s * (0.85 - k * 0.2));
          c.fillStyle = k % 2 ? '#fff' : '#e0453a';
          c.fill();
        }
        ell(c, x, g - h - v.s * 0.2, v.s * 0.7, v.s * 0.85);
        c.strokeStyle = '#24474a';
        c.lineWidth = 2;
        c.stroke();
      });
      break;
    }
    case 18: {
      // Cloud Meadow: huge soft clouds and floating grassy islands
      clouds(p, 0.03, '#ffffff', 0.9);
      layer(p, 0.05, 11, (i, x0, tile) => {
        const x = x0 + tile * 0.4;
        const y = sy(v, 4.8 + rnd(i, 1) * 2.6);
        c.globalAlpha = 0.75;
        c.fillStyle = '#ffffff';
        for (const [dx, dy, k] of [[0, 0, 1.4], [1.5, 0.3, 1.1], [-1.5, 0.4, 1], [0.6, -0.7, 1.1]]) {
          circ(c, x + dx * v.s, y + dy * v.s, k * v.s);
          c.fill();
        }
        c.globalAlpha = 1;
      });
      ridge(p, 0.1, '#cdeab8', 2.0, 0.6, 10);
      layer(p, 0.12, 8, (i, x0, tile) => {
        const x = x0 + tile * (0.3 + rnd(i, 1) * 0.3);
        const y = sy(v, 3.4 + rnd(i, 2) * 2.4) + (p.reduced ? 0 : Math.sin(p.time * 0.8 + i) * 4);
        poly(c, [x - v.s * 1.3, y, x + v.s * 1.3, y, x + v.s * 0.2, y + v.s * 1.4]);
        paint(c, '#b8946a', '#8a6a44', 1.5);
        ell(c, x, y, v.s * 1.3, v.s * 0.3);
        paint(c, '#8ed07a', '#5aa04a', 1.5);
        circ(c, x - v.s * 0.4, y - v.s * 0.45, v.s * 0.35);
        paint(c, '#6fbf6a');
      });
      break;
    }
    case 19: {
      // Pixel Peaks: chunky blue sky, blocky clouds and mountains built from squares
      const u = Math.max(4, Math.round(v.s * 0.34));
      layer(p, 0.04, 9, (i, x0, tile) => {
        const x = Math.round((x0 + tile * rnd(i, 1)) / u) * u;
        const y = Math.round(sy(v, 7 + rnd(i, 2) * 2) / u) * u;
        c.fillStyle = '#ffffff';
        c.fillRect(x, y, u * 6, u * 2);
        c.fillRect(x + u, y - u, u * 3, u);
        c.fillRect(x + u * 2, y - u * 2, u * 2, u);
      });
      const mountain = (x0: number, cols: number, rows: number, col: string, snow: boolean) => {
        const mid = (cols - 1) / 2;
        for (let k = 0; k < cols; k++) {
          const hh = Math.max(1, Math.round(rows * (1 - Math.abs(k - mid) / (mid + 1)))) * u;
          const x = Math.round(x0 / u) * u + k * u;
          c.fillStyle = col;
          c.fillRect(x, Math.round(g / u) * u - hh, u, hh + u);
          if (snow && hh > u * 3) {
            c.fillStyle = '#ffffff';
            c.fillRect(x, Math.round(g / u) * u - hh, u, u * 2);
          }
        }
      };
      layer(p, 0.07, 6.5, (i, x0) => mountain(x0, 14, 8 + Math.floor(rnd(i, 1) * 3), '#2f5fc4', true));
      layer(p, 0.13, 4.4, (i, x0, tile) => mountain(x0 + tile * 0.1, 9, 4 + Math.floor(rnd(i, 2) * 2), '#2e8a3e', false));
      break;
    }
    case 20: {
      // Brick Town: bright toy-brick buildings with studs on top
      clouds(p, 0.04, '#ffffff', 0.9);
      layer(p, 0.1, 2.8, (i, x0, tile) => {
        const h = (2 + rnd(i, 1) * 3) * v.s;
        const x = x0 + tile * 0.08;
        const bw = tile * 0.76;
        c.fillStyle = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00'][i % 5];
        c.fillRect(x, g - h, bw, h);
        c.strokeStyle = 'rgba(0,0,0,0.25)';
        c.lineWidth = 1.5;
        for (let y = g - h; y < g; y += v.s * 0.4) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + bw, y);
          c.stroke();
        }
        c.fillStyle = 'rgba(255,255,255,0.45)';
        for (let k = 0; k < 3; k++) {
          rr(c, x + bw * (0.1 + k * 0.3), g - h - v.s * 0.14, bw * 0.2, v.s * 0.16, 3);
          c.fill();
        }
        windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / 0.8)), '#cfeeff', i, 0.6);
      });
      break;
    }
    case 21: {
      // Saturday Showdown: a sunset in flat bands over a bold skyline
      const top = sy(v, SKY);
      const cols = ['#ffd23f', '#ff9a3c', '#ff5a36', '#d6317f', '#8a2fa0', '#5b2a86'];
      const bh = (g - top) / cols.length;
      cols.forEach((col, k) => {
        c.fillStyle = col;
        c.fillRect(-20, g - bh * (k + 1), v.w + 40, bh + 1);
      });
      c.fillStyle = '#fff2a8';
      c.beginPath();
      c.arc(v.w * 0.72, g - bh * 0.3, v.s * 1.5, Math.PI, 0);
      c.fill();
      c.strokeStyle = '#0d0d0d';
      c.lineWidth = Math.max(2, v.s * 0.07);
      c.stroke();
      layer(p, 0.1, 2.4, (i, x0, tile) => {
        const h = (1.6 + rnd(i, 1) * 3.2) * v.s;
        c.fillStyle = '#2a1a3a';
        c.fillRect(x0 + tile * 0.06, g - h, tile * 0.7, h);
        c.strokeStyle = '#0d0d0d';
        c.lineWidth = Math.max(2, v.s * 0.07);
        c.strokeRect(x0 + tile * 0.06, g - h, tile * 0.7, h);
        windows(c, x0 + tile * 0.06, g - h, tile * 0.7, h, 2, Math.max(1, Math.floor(h / v.s / 0.9)), '#ffb02e', i, 0.35);
      });
      break;
    }
    case 22: {
      // Matariki Sky: a clear winter night, the Matariki star cluster rising, and dark hills
      stars(p, 0.03, 12, '#ffffff');
      stars(p, 0.06, 6, '#cfe0ff');
      // a faint pale band across the sky
      const band = c.createLinearGradient(0, sy(v, 8), v.w, sy(v, 3));
      band.addColorStop(0, 'rgba(180,200,255,0)');
      band.addColorStop(0.5, 'rgba(180,200,255,0.16)');
      band.addColorStop(1, 'rgba(180,200,255,0)');
      c.fillStyle = band;
      c.fillRect(0, sy(v, SKY), v.w, sy(v, 0) - sy(v, SKY));
      // the cluster: seven bright stars, softly twinkling
      const cx = v.w * 0.72;
      const cy = sy(v, 7.6);
      const halo = c.createRadialGradient(cx, cy, 0, cx, cy, v.s * 1.6);
      halo.addColorStop(0, 'rgba(255,240,170,0.5)');
      halo.addColorStop(1, 'rgba(255,240,170,0)');
      c.fillStyle = halo;
      circ(c, cx, cy, v.s * 1.6);
      c.fill();
      [[0, 0], [0.5, -0.2], [-0.45, -0.25], [0.2, 0.4], [-0.3, 0.35], [0.85, 0.2], [-0.85, 0.1]].forEach(([dx, dy], k) => {
        const tw = p.reduced ? 1 : 0.75 + 0.25 * Math.sin(p.time * 2 + k * 1.7);
        c.globalAlpha = tw;
        star(c, cx + dx * v.s * 0.7, cy + dy * v.s * 0.7, v.s * (k === 0 ? 0.2 : 0.14), 4, 0.35);
        c.fillStyle = '#fff6c0';
        c.fill();
      });
      c.globalAlpha = 1;
      ridge(p, 0.08, '#16264a', 2.6, 0.9, 12);
      ridge(p, 0.14, '#101b38', 1.6, 0.6, 8);
      break;
    }
    case 23: {
      // Easter Egg Sky: a pastel spring sky, soft clouds, chocolate egg towers far away
      clouds(p, 0.04, '#ffffff', 0.9);
      ridge(p, 0.07, '#d5f3ce', 2.2, 0.7, 10);
      layer(p, 0.1, 5.5, (i, x0, tile) => {
        const x = x0 + tile * (0.3 + rnd(i, 1) * 0.3);
        const hh = (1.6 + rnd(i, 2) * 1.4) * v.s;
        ell(c, x, g - hh * 0.5, v.s * 0.55, hh * 0.5);
        paint(c, '#9a6a4a', 'rgba(60,30,20,0.4)', 2);
        c.save();
        ell(c, x, g - hh * 0.5, v.s * 0.55, hh * 0.5);
        c.clip();
        c.fillStyle = ['#ffb3d9', '#bde7ff', '#fff4b0'][i % 3];
        c.fillRect(x - v.s * 0.6, g - hh * 0.6, v.s * 1.2, hh * 0.14);
        c.restore();
      });
      ridge(p, 0.16, '#c4ecc0', 1.4, 0.5, 7);
      break;
    }
    case 24: {
      // Grumble's sky: a stormy dark sky over Donut Town's chimneys
      clouds(p, 0.05, '#4e566b', 0.95);
      clouds(p, 0.09, '#5d667c', 0.8);
      layer(p, 0.1, 3.2, (i, x0, tile) => {
        const h = (1.2 + rnd(i, 1) * 2.2) * v.s;
        const x = x0 + tile * 0.1;
        const bw = tile * 0.62;
        c.fillStyle = '#343a4c';
        c.fillRect(x, g - h, bw, h);
        c.fillRect(x + bw * 0.65, g - h - v.s * 0.5, bw * 0.16, v.s * 0.5);
        windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / 0.8)), '#ffd166', i, 0.4);
      });
      if (!p.reduced) {
        c.strokeStyle = 'rgba(190,210,245,0.35)';
        c.lineWidth = 1.5;
        for (let i = 0; i < 24; i++) {
          const rx = ((i * 83.1 + p.time * 40) % (v.w + 60)) - 30;
          const ry = (i * 47.3 + p.time * 300) % v.h;
          c.beginPath();
          c.moveTo(rx, ry);
          c.lineTo(rx - 5, ry + 14);
          c.stroke();
        }
      }
      break;
    }
    case 25: {
      // Robo Crow's sky: a neon night above Robot City
      stars(p, 0.04, 9, '#9fe8ff');
      layer(p, 0.1, 3, (i, x0, tile) => {
        const h = (2 + rnd(i, 1) * 3.5) * v.s;
        const x = x0 + tile * 0.08;
        const bw = tile * 0.7;
        c.fillStyle = '#10163f';
        c.fillRect(x, g - h, bw, h);
        c.fillStyle = i % 2 ? '#ff3e9a' : '#3ee0ff';
        c.fillRect(x, g - h, bw, Math.max(2, v.s * 0.07));
        windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / 0.8)), i % 2 ? '#ff7ac0' : '#7ff0ff', i, 0.5);
        if (i % 3 === 0) c.fillRect(x + bw * 0.45, g - h - v.s * 0.7, v.s * 0.06, v.s * 0.7);
      });
      break;
    }
    case 26: {
      // Ink Blob's sky: newsprint cream with halftone clouds and ink dripping from the top
      c.fillStyle = 'rgba(20,20,40,0.16)';
      layer(p, 0.05, 6, (i, x0, tile) => {
        const x = x0 + tile * (0.1 + rnd(i, 1) * 0.5);
        const y = sy(v, 6.6 + rnd(i, 2) * 2);
        const r = v.s * (0.9 + rnd(i, 3) * 0.5);
        const d = Math.max(4, v.s * 0.16);
        for (let a = -r; a < r; a += d) for (let b = -r * 0.5; b < r * 0.5; b += d) if ((a * a) / (r * r) + (b * b) / (r * r * 0.25) < 1) {
          circ(c, x + a + (Math.round(b / d) % 2 ? d / 2 : 0), y + b, d * 0.28);
          c.fill();
        }
      });
      layer(p, 0.12, 3.4, (i, x0, tile) => {
        const x = x0 + tile * (0.1 + rnd(i, 1) * 0.7);
        const len = (0.8 + rnd(i, 2) * 2.2) * v.s;
        const top = sy(v, SKY);
        c.fillStyle = '#1a1030';
        c.fillRect(x, top, v.s * 0.22, len);
        circ(c, x + v.s * 0.11, top + len, v.s * 0.2);
        c.fill();
      });
      break;
    }
    case 27: {
      // The Baron's sky: a sunset with hot-air balloons far away
      c.fillStyle = '#fff2b8';
      circ(c, v.w * 0.7, sy(v, 3.2), v.s * 1.4);
      c.fill();
      clouds(p, 0.04, '#ffd1c4', 0.9);
      layer(p, 0.07, 7, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const y = sy(v, 5 + rnd(i, 2) * 3) + (p.reduced ? 0 : Math.sin(p.time * 0.8 + i) * 5);
        const r = v.s * 0.55;
        circ(c, x, y, r);
        paint(c, ['#d6317f', '#5b2a86', '#ff7a3c'][i % 3]);
        rr(c, x - r * 0.25, y + r * 1.2, r * 0.5, r * 0.3, 2);
        paint(c, '#3a2208');
      });
      ridge(p, 0.12, '#8a3f6a', 1.4, 0.6, 9);
      break;
    }
    default:
      stars(p, 0.04, 9, '#ffffff');
      layer(p, 0.07, 18, (i, x0) => {
        const x = x0 + v.s * 6;
        const y = sy(v, 6.8 - rnd(i, 1) * 1.6);
        c.fillStyle = i % 2 ? '#F28C38' : '#3FB8AF';
        circ(c, x, y, v.s * 1.5);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.22)';
        circ(c, x - v.s * 0.5, y - v.s * 0.5, v.s * 0.55);
        c.fill();
        c.strokeStyle = '#C3B1E1';
        c.lineWidth = v.s * 0.16;
        ell(c, x, y, v.s * 2.5, v.s * 0.55, -0.35);
        c.stroke();
      });
  }
}

function mid(p: P) {
  const { c, v, n } = p;
  const g = sy(v, 0);
  switch (n) {
    case 1:
      layer(p, 0.32, 6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.4);
        if (i % 3 === 0) {
          c.fillStyle = '#F6E7C8';
          c.fillRect(x, g - v.s * 1.1, v.s * 1.6, v.s * 1.1);
          poly(c, [x - v.s * 0.2, g - v.s * 1.1, x + v.s * 0.8, g - v.s * 1.9, x + v.s * 1.8, g - v.s * 1.1]);
          paint(c, '#D9825B');
        } else {
          c.fillStyle = '#e8e0cf';
          c.fillRect(x, g - v.s * 1.7, v.s * 0.22, v.s * 1.7);
          for (const [dx, dy, r] of [[0, -1.9, 0.75], [-0.5, -1.5, 0.55], [0.5, -1.5, 0.55]]) {
            circ(c, x + v.s * 0.11 + dx * v.s, g + dy * v.s, r * v.s);
            paint(c, '#86B864');
          }
        }
      });
      break;
    case 2:
      layer(p, 0.3, 6, (i, x0, tile) => {
        const x = x0 + tile * 0.2;
        const mh = (1.2 + rnd(i, 4) * 1.4) * v.s;
        const mw = tile * 0.5;
        poly(c, [x, g, x + mw * 0.1, g - mh, x + mw * 0.9, g - mh, x + mw, g]);
        paint(c, '#d9783b');
        c.fillStyle = '#b8602c';
        c.fillRect(x + mw * 0.05, g - mh * 0.55, mw * 0.9, mh * 0.08);
      });
      break;
    case 3:
      layer(p, 0.34, 3, (i, x0, tile) => {
        const x = x0 + tile * 0.3;
        const h = (1.5 + rnd(i, 1) * 1.6) * v.s;
        c.strokeStyle = '#7fcf3a';
        c.lineWidth = v.s * 0.3;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, g);
        for (let k = 1; k <= 6; k++) c.lineTo(x + Math.sin(k * 1.3 + i + (p.reduced ? 0 : p.time)) * v.s * 0.25, g - (h * k) / 6);
        c.stroke();
      });
      layer(p, 0.4, 5, (i, x0, tile) => {
        const t = p.reduced ? 0.4 : (p.time * 0.18 + rnd(i, 1)) % 1;
        const x = x0 + rnd(i, 2) * tile;
        circ(c, x, sy(v, 0.5 + t * 9), v.s * (0.12 + rnd(i, 3) * 0.12));
        paint(c, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.8)', 1.5);
      });
      break;
    case 4:
      c.fillStyle = '#b07a48';
      c.fillRect(0, g - v.s * 1.1, v.w, v.s * 1.1);
      c.fillStyle = '#8a5a30';
      c.fillRect(0, g - v.s * 1.1, v.w, v.s * 0.12);
      layer(p, 0.3, 9, (i, x0, tile) => {
        if (i % 2) return;
        const x = x0 + tile * 0.3;
        c.beginPath();
        c.moveTo(x, g - v.s * 1.1);
        c.lineTo(x, g - v.s * 1.1 - v.s * 0.4);
        c.arc(x + v.s * 0.65, g - v.s * 1.5, v.s * 0.65, Math.PI, 0);
        c.lineTo(x + v.s * 1.3, g - v.s * 1.1);
        c.closePath();
        paint(c, '#2a1a10');
      });
      break;
    case 5:
      layer(p, 0.3, 5, (i, x0, tile) => {
        const x = x0 + tile * (0.1 + rnd(i, 1) * 0.3);
        if (i % 2) {
          c.fillStyle = '#6a4a2a';
          c.fillRect(x + v.s * 0.2, g - v.s * 0.9, v.s * 0.2, v.s * 0.9);
          circ(c, x + v.s * 0.3, g - v.s * 1.4, v.s * 0.7);
          paint(c, '#5eaa3c');
        } else {
          c.fillStyle = i % 4 === 0 ? '#E7A6C0' : '#B9A3D6';
          c.fillRect(x, g - v.s * 1.5, v.s * 2.2, v.s * 1.5);
          poly(c, [x - v.s * 0.1, g - v.s * 1.5, x + v.s * 1.1, g - v.s * 2.2, x + v.s * 2.3, g - v.s * 1.5]);
          paint(c, '#b2573c');
          c.fillStyle = '#fff';
          c.fillRect(x + v.s * 0.4, g - v.s * 1.1, v.s * 0.5, v.s * 0.5);
        }
      });
      break;
    case 6:
      c.fillStyle = 'rgba(127,176,105,0.18)';
      c.fillRect(0, g - v.s * 1.6, v.w, v.s * 1.6);
      layer(p, 0.3, 4.5, (_i, x0, tile) => {
        const x = x0 + tile * 0.4;
        c.strokeStyle = '#4b3369';
        c.lineWidth = v.s * 0.14;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, g);
        c.lineTo(x + v.s * 0.1, g - v.s * 1.6);
        c.moveTo(x + v.s * 0.08, g - v.s * 1.1);
        c.lineTo(x + v.s * 0.8, g - v.s * 1.7);
        c.moveTo(x + v.s * 0.1, g - v.s * 1.4);
        c.lineTo(x - v.s * 0.6, g - v.s * 1.9);
        c.stroke();
      });
      break;
    case 7:
      layer(p, 0.3, 4.5, (i, x0, tile) => {
        const x = x0 + tile * (0.1 + rnd(i, 1) * 0.3);
        if (i % 2) {
          for (let k = 0; k < 3; k++) {
            poly(c, [x - v.s * (0.7 - k * 0.15), g - v.s * (0.5 + k * 0.5), x + v.s * 0.3, g - v.s * (1.4 + k * 0.5), x + v.s * (1.3 + k * 0.15), g - v.s * (0.5 + k * 0.5)]);
            paint(c, '#2F6B3A');
          }
        } else {
          c.fillStyle = i % 4 === 0 ? '#C8423B' : '#E9C24B';
          c.fillRect(x, g - v.s * 1.1, v.s * 1.5, v.s * 1.1);
          poly(c, [x - v.s * 0.1, g - v.s * 1.1, x + v.s * 0.75, g - v.s * 1.8, x + v.s * 1.6, g - v.s * 1.1]);
          paint(c, '#F4F6F8');
        }
      });
      break;
    case 8:
      layer(p, 0.3, 6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.4);
        ell(c, x, g - v.s * 0.1, v.s * 1.3, v.s * 0.3);
        paint(c, '#F26B1D');
        const glow = p.reduced ? 0.25 : 0.2 + 0.12 * Math.sin(p.time * 2 + i);
        c.globalAlpha = glow;
        ell(c, x, g - v.s * 0.1, v.s * 2, v.s * 0.7);
        paint(c, '#ffb347');
        c.globalAlpha = 1;
      });
      break;
    case 9:
      layer(p, 0.3, 2.6, (i, x0, tile) => {
        const h = (1.6 + rnd(i, 1) * 3) * v.s;
        const x = x0 + tile * 0.1;
        c.fillStyle = '#2b2f7a';
        rr(c, x, g - h, tile * 0.75, h, 5);
        c.fill();
        c.fillStyle = i % 2 ? '#FF3E9A' : '#3EE0FF';
        c.fillRect(x, g - h, tile * 0.75, Math.max(2, v.s * 0.08));
        windows(c, x, g - h, tile * 0.75, h, 2, Math.max(1, Math.floor(h / v.s / 0.8)), i % 2 ? '#FF3E9A' : '#FFD84A', i, 0.5);
      });
      break;
    case 11:
      // sand dunes with presents on them
      layer(p, 0.3, 6, (i, x0, tile) => {
        const x = x0 + tile * (0.15 + rnd(i, 1) * 0.5);
        ell(c, x, g, v.s * 1.6, v.s * 0.6);
        paint(c, '#ecd08a');
        const size = v.s * (0.5 + rnd(i, 2) * 0.25);
        c.fillStyle = i % 2 ? '#d7263d' : '#1f8a4c';
        c.fillRect(x - size / 2, g - v.s * 0.4 - size, size, size);
        c.fillStyle = '#ffd166';
        c.fillRect(x - size * 0.08, g - v.s * 0.4 - size, size * 0.16, size);
      });
      break;
    case 12:
      // bendy rubber-hose trees and lamp posts
      layer(p, 0.3, 4.4, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const h = v.s * (1.6 + rnd(i, 2) * 0.9);
        const sway = p.reduced ? 0 : Math.sin(p.time * 1.5 + i) * v.s * 0.08;
        c.beginPath();
        c.moveTo(x, g);
        c.bezierCurveTo(x - v.s * 0.4, g - h * 0.4, x + v.s * 0.4 + sway, g - h * 0.7, x + sway, g - h);
        c.lineWidth = v.s * 0.2;
        c.lineCap = 'round';
        c.strokeStyle = '#2a2a2a';
        c.stroke();
        circ(c, x + sway, g - h - v.s * 0.2, v.s * 0.55);
        paint(c, i % 2 ? '#e4e4e4' : '#bdbdbd', '#2a2a2a', 2.5);
      });
      break;
    case 13:
      // little primary-colour houses
      layer(p, 0.3, 4.6, (i, x0, tile) => {
        const x = x0 + tile * (0.15 + rnd(i, 1) * 0.4);
        const hw = v.s * 1.5;
        const hh = v.s * (1 + rnd(i, 2) * 0.5);
        c.fillStyle = ['#ffd23f', '#2563eb', '#fffdf3'][i % 3];
        c.fillRect(x, g - hh, hw, hh);
        poly(c, [x - v.s * 0.15, g - hh, x + hw / 2, g - hh - v.s * 0.8, x + hw + v.s * 0.15, g - hh]);
        paint(c, '#d62828', '#1a1a1a', 2.5);
        c.strokeStyle = '#1a1a1a';
        c.lineWidth = 2.5;
        c.strokeRect(x, g - hh, hw, hh);
        c.fillStyle = '#1a1a1a';
        c.fillRect(x + hw * 0.4, g - hh * 0.6, hw * 0.2, hh * 0.6);
      });
      break;
    case 14:
      // lollipops and gumdrop houses
      layer(p, 0.3, 4.2, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        if (i % 2) {
          c.fillStyle = '#fff';
          c.fillRect(x - v.s * 0.05, g - v.s * 1.8, v.s * 0.1, v.s * 1.8);
          circ(c, x, g - v.s * 1.9, v.s * 0.6);
          paint(c, '#ff7ab8', '#8a2a5c', 2);
          c.strokeStyle = '#fff';
          c.lineWidth = v.s * 0.12;
          c.beginPath();
          c.arc(x, g - v.s * 1.9, v.s * 0.3, 0, TAU * 0.8);
          c.stroke();
        } else {
          rr(c, x - v.s * 0.7, g - v.s * 1.4, v.s * 1.4, v.s * 1.4, v.s * 0.6);
          paint(c, ['#ffe08a', '#a8e6ff', '#c9a8ff'][i % 3], '#8a2a5c', 2);
          rr(c, x - v.s * 0.18, g - v.s * 0.7, v.s * 0.36, v.s * 0.7, v.s * 0.18);
          paint(c, '#7a3a2a');
        }
      });
      break;
    case 15:
      // a wonky cabin, and bushes with blinking eyes
      layer(p, 0.3, 9, (_i, x0, tile) => {
        const x = x0 + tile * 0.3;
        c.save();
        c.translate(x, g);
        c.rotate(-0.05);
        c.fillStyle = '#4a2f1c';
        c.fillRect(0, -v.s * 1.3, v.s * 1.8, v.s * 1.3);
        poly(c, [-v.s * 0.2, -v.s * 1.3, v.s * 0.9, -v.s * 2.1, v.s * 2.0, -v.s * 1.3]);
        paint(c, '#2a1a10');
        c.fillStyle = '#ffcf5e';
        c.fillRect(v.s * 0.3, -v.s * 0.95, v.s * 0.45, v.s * 0.45);
        c.restore();
      });
      layer(p, 0.36, 3.1, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        ell(c, x, g, v.s * 0.8, v.s * 0.55);
        c.fillStyle = '#0f2229';
        c.fill();
        if (i % 2) {
          const blink = !p.reduced && (p.time * 0.7 + i) % 4 < 0.25;
          c.fillStyle = '#ffe45e';
          for (const dx of [-0.2, 0.2]) {
            if (blink) c.fillRect(x + dx * v.s - v.s * 0.07, g - v.s * 0.35, v.s * 0.14, 2);
            else {
              circ(c, x + dx * v.s, g - v.s * 0.35, v.s * 0.07);
              c.fill();
            }
          }
        }
      });
      break;
    case 16:
      // bold poles with dots
      layer(p, 0.3, 3.6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const h = v.s * (1.2 + rnd(i, 2) * 1.2);
        c.fillStyle = i % 2 ? '#ffd60a' : '#1d4ed8';
        c.fillRect(x, g - h, v.s * 0.7, h);
        c.fillStyle = i % 2 ? '#e63946' : '#fff';
        for (let yy = g - h + v.s * 0.2; yy < g - 2; yy += v.s * 0.35) circ(c, x + v.s * 0.35, yy, v.s * 0.09), c.fill();
        c.strokeStyle = '#111';
        c.lineWidth = 2.5;
        c.strokeRect(x, g - h, v.s * 0.7, h);
      });
      break;
    case 17:
      // tall wobbly striped towers
      layer(p, 0.3, 7, (i, x0, tile) => {
        const x = x0 + tile * 0.3;
        const h = v.s * (3 + rnd(i, 1) * 1.6);
        const wob = p.reduced ? 0 : Math.sin(p.time * 1.2 + i) * v.s * 0.05;
        poly(c, [x, g, x + v.s * 0.2 + wob, g - h, x + v.s * 1.0 + wob, g - h, x + v.s * 1.2, g]);
        paint(c, '#fff4de', '#24474a', 2);
        c.fillStyle = '#e0453a';
        for (let k = 0; k < 5; k++) c.fillRect(x + v.s * 0.1, g - h * (0.15 + k * 0.18), v.s * 1.0, h * 0.07);
        poly(c, [x + v.s * 0.1 + wob, g - h, x + v.s * 0.6 + wob, g - h - v.s * 0.9, x + v.s * 1.1 + wob, g - h]);
        paint(c, '#e0453a', '#24474a', 2);
      });
      break;
    case 18:
      // fluffy bushes and wildflowers
      layer(p, 0.3, 3.4, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        for (const [dx, r] of [[-0.5, 0.5], [0, 0.65], [0.5, 0.45]]) {
          circ(c, x + dx * v.s, g - r * v.s * 0.6, r * v.s);
          c.fillStyle = '#7fc46a';
          c.fill();
        }
        for (let k = 0; k < 4; k++) {
          circ(c, x + (rnd(i, 5 + k) - 0.5) * v.s * 1.6, g - v.s * (0.3 + rnd(i, 9 + k) * 0.7), v.s * 0.1);
          c.fillStyle = ['#ff8fb8', '#ffe45e', '#fff'][k % 3];
          c.fill();
        }
      });
      break;
    case 19:
      // pixel trees and bushes
      layer(p, 0.3, 3.2, (_i, x0, tile) => {
        const u = Math.max(4, Math.round(v.s * 0.3));
        const x = Math.round((x0 + tile * 0.3) / u) * u;
        const gy = Math.round(g / u) * u;
        c.fillStyle = '#7b4a1f';
        c.fillRect(x + u, gy - u * 3, u, u * 3);
        c.fillStyle = '#1f7a2a';
        c.fillRect(x - u, gy - u * 5, u * 5, u * 2);
        c.fillRect(x, gy - u * 6, u * 3, u);
        c.fillStyle = '#4ec04a';
        c.fillRect(x - u, gy - u * 5, u * 2, u);
      });
      break;
    case 20:
      // small brick houses and studded hedges
      layer(p, 0.3, 3.6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.4);
        const hh = v.s * (0.8 + rnd(i, 2) * 0.5);
        c.fillStyle = ['#fb8c00', '#ab47bc', '#26a69a'][i % 3];
        c.fillRect(x, g - hh, v.s * 1.4, hh);
        c.fillStyle = 'rgba(255,255,255,0.45)';
        for (let k = 0; k < 3; k++) {
          rr(c, x + v.s * (0.12 + k * 0.45), g - hh - v.s * 0.12, v.s * 0.3, v.s * 0.14, 3);
          c.fill();
        }
        c.strokeStyle = 'rgba(0,0,0,0.3)';
        c.lineWidth = 2;
        c.strokeRect(x, g - hh, v.s * 1.4, hh);
      });
      break;
    case 21:
      // strong foreground silhouettes with a warm rim
      layer(p, 0.3, 3.0, (i, x0, tile) => {
        const h = v.s * (1 + rnd(i, 1) * 2);
        const x = x0 + tile * 0.1;
        c.fillStyle = '#1a1026';
        c.fillRect(x, g - h, tile * 0.6, h);
        c.fillStyle = '#ff5a36';
        c.fillRect(x, g - h, tile * 0.6, Math.max(3, v.s * 0.1));
        c.fillStyle = '#1a1026';
        c.fillRect(x + tile * 0.3, g - h - v.s * 0.6, v.s * 0.06, v.s * 0.6);
      });
      break;
    case 22:
      // dark ferny hills and little pine silhouettes (no patterns or carvings)
      ridge(p, 0.3, '#0a1530', 0.9, 0.5, 6);
      layer(p, 0.34, 4, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const h = v.s * (0.9 + rnd(i, 2) * 0.7);
        poly(c, [x, g - h, x - h * 0.3, g, x + h * 0.3, g]);
        paint(c, '#06101f');
      });
      break;
    case 23:
      // a flower meadow with eggs hidden in the grass
      layer(p, 0.3, 2.4, (i, x0, tile) => {
        const x = x0 + tile * (0.1 + rnd(i, 1) * 0.7);
        if (i % 3 === 0) {
          ell(c, x, g - v.s * 0.22, v.s * 0.15, v.s * 0.2);
          paint(c, ['#ffb3d9', '#bde7ff', '#fff4b0'][i % 4 % 3], 'rgba(60,30,20,0.35)', 1.5);
        } else {
          c.fillStyle = '#6fbf5a';
          c.fillRect(x, g - v.s * 0.5, v.s * 0.05, v.s * 0.5);
          for (let k = 0; k < 5; k++) {
            ell(c, x + v.s * 0.025 + Math.cos((k * TAU) / 5) * v.s * 0.12, g - v.s * 0.55 + Math.sin((k * TAU) / 5) * v.s * 0.12, v.s * 0.09, v.s * 0.06, (k * TAU) / 5);
            c.fillStyle = i % 2 ? '#ff9ccc' : '#ffffff';
            c.fill();
          }
          circ(c, x + v.s * 0.025, g - v.s * 0.55, v.s * 0.06);
          paint(c, '#ffd23f');
        }
      });
      break;
    case 24:
      // lamp posts glowing in the gloom
      layer(p, 0.3, 4.5, (i, x0, tile) => {
        const x = x0 + tile * (0.3 + rnd(i, 1) * 0.3);
        c.fillStyle = '#2a2f3d';
        c.fillRect(x, g - v.s * 1.6, v.s * 0.1, v.s * 1.6);
        const glow = c.createRadialGradient(x + v.s * 0.05, g - v.s * 1.65, 0, x + v.s * 0.05, g - v.s * 1.65, v.s * 0.9);
        glow.addColorStop(0, 'rgba(255,220,110,0.65)');
        glow.addColorStop(1, 'rgba(255,220,110,0)');
        c.fillStyle = glow;
        circ(c, x + v.s * 0.05, g - v.s * 1.65, v.s * 0.9);
        c.fill();
        circ(c, x + v.s * 0.05, g - v.s * 1.65, v.s * 0.16);
        paint(c, '#ffe9a6');
      });
      break;
    case 25:
      // glowing antennas and little neon signs
      layer(p, 0.3, 4, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        const h = v.s * (1 + rnd(i, 2));
        c.fillStyle = '#0a0e2a';
        c.fillRect(x, g - h, v.s * 0.08, h);
        circ(c, x + v.s * 0.04, g - h, v.s * 0.1);
        paint(c, i % 2 ? '#ff3e9a' : '#3ee0ff');
        if (i % 2 === 0) {
          rr(c, x + v.s * 0.2, g - h * 0.7, v.s * 0.9, v.s * 0.35, 6);
          paint(c, 'rgba(10,14,42,0.9)', '#3ee0ff', 2);
        }
      });
      break;
    case 26:
      // ink puddles on the ground
      layer(p, 0.3, 3.4, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        ell(c, x, g - v.s * 0.08, v.s * (0.5 + rnd(i, 2) * 0.5), v.s * 0.14);
        paint(c, '#1a1030');
        ell(c, x - v.s * 0.15, g - v.s * 0.11, v.s * 0.12, v.s * 0.03);
        c.fillStyle = 'rgba(255,255,255,0.3)';
        c.fill();
      });
      break;
    case 27:
      // rolling hills with a couple of tiny cottages
      ridge(p, 0.3, '#5a2a4a', 0.9, 0.5, 7);
      layer(p, 0.34, 6, (i, x0, tile) => {
        const x = x0 + tile * (0.2 + rnd(i, 1) * 0.5);
        c.fillStyle = '#3a1a30';
        c.fillRect(x, g - v.s * 0.8, v.s * 0.9, v.s * 0.8);
        poly(c, [x - v.s * 0.1, g - v.s * 0.8, x + v.s * 0.45, g - v.s * 1.25, x + v.s, g - v.s * 0.8]);
        paint(c, '#8a2a3a');
        c.fillStyle = '#ffd166';
        c.fillRect(x + v.s * 0.35, g - v.s * 0.5, v.s * 0.2, v.s * 0.25);
      });
      break;
    default:
      layer(p, 0.26, 8, (i, x0, tile) => {
        const x = x0 + tile * 0.3;
        const top = g - v.s * (2.2 + rnd(i, 1) * 1.2);
        c.fillStyle = '#5b5598';
        c.fillRect(x + v.s * 0.8, top, v.s * 0.25, g - top);
        ell(c, x + v.s * 0.92, top, v.s * 1.1, v.s * 0.28);
        paint(c, '#F5ECD7', '#2b2f5e', 1.5);
        c.beginPath();
        c.arc(x + v.s * 0.92, top - v.s * 0.05, v.s * 0.5, Math.PI, 0);
        paint(c, 'rgba(63,184,175,0.7)');
      });
      layer(p, 0.4, 5, (i, x0, tile) => {
        const x = x0 + rnd(i, 1) * tile;
        const y = sy(v, 1 + rnd(i, 2) * 8) + (p.reduced ? 0 : Math.sin(p.time + i) * 4);
        ell(c, x, y, v.s * 0.28, v.s * 0.2, rnd(i, 5));
        paint(c, '#8a84b8');
      });
  }
}

/* ---------- walls ---------- */

/**
 * How much of each painted wall picture's width is the post itself (measured from the pictures), so the picture is drawn
 * wide enough that the post matches the wall's hit box. The end pieces (flowers, caps) may stick out a little sideways.
 */
const POST_SHARE = [0.41, 0.42, 0.44, 0.58, 0.46, 0.65, 0.67, 0.66, 0.96, 0.4, 0.34];
const postShare = (n: number): number => POST_SHARE[n - 1] ?? 0.5;

/**
 * A wall piece from the paintings: the repeating middle fills it, and an end piece sits at each edge that meets a gap
 * (wall-bottom's end points up, for a wall coming up from the ground; wall-top's points down). False if not painted.
 */
/**
 * Christmas Coast's walls take turns (pupils' ideas, 26 Nov 2026): the painted candy cane, then a pupil's drawn Christmas
 * tree (pointing up from the ground, hanging upside down from the top), then a pupil's drawn present stack with its bow.
 */
function kidsSegment(p: P, kind: 'tree' | 'gift', x: number, w: number, y0: number, y1: number, capTop: boolean, capBot: boolean): boolean {
  const { c } = p;
  const middle = picture(kidsArt(kind === 'tree' ? 'trunk' : 'gift-middle'));
  const up = picture(kidsArt(kind === 'tree' ? 'tree-bottom' : 'gift-bottom'));
  const down = picture(kidsArt(kind === 'tree' ? 'tree-top' : 'gift-top'));
  if (!middle || !up || !down) return false;
  const mid = x + w / 2;
  // The trunk / box is exactly the hit box; the tree's branches and the bow spread wider.
  const Wc = kind === 'tree' ? w * 1.7 : w * 1.5;
  const tileH = w * (middle.naturalHeight / middle.naturalWidth);
  const capUp = Wc * (up.naturalHeight / up.naturalWidth);
  const capDown = Wc * (down.naturalHeight / down.naturalWidth);
  c.save();
  c.beginPath();
  c.rect(mid - Wc / 2 - 12, y0, Wc + 24, y1 - y0);
  c.clip();
  c.shadowColor = 'rgba(0, 0, 30, 0.45)';
  c.shadowBlur = Math.max(4, w * 0.12);
  const from = capTop ? y0 + capUp * 0.6 : capBot ? y1 - capDown * 0.6 : y0;
  if (capBot && !capTop) for (let y = from - tileH; y > y0 - tileH; y -= tileH) c.drawImage(middle, mid - w / 2, y, w, tileH + 1);
  else for (let y = from; y < y1; y += tileH) c.drawImage(middle, mid - w / 2, y, w, tileH + 1);
  if (capTop) c.drawImage(up, mid - Wc / 2, y0, Wc, capUp);
  if (capBot) c.drawImage(down, mid - Wc / 2, y1 - capDown, Wc, capDown);
  c.restore();
  return true;
}

function paintedSegment(p: P, x: number, w: number, y0: number, y1: number, capTop: boolean, capBot: boolean, wallI = 0): boolean {
  const { c, n } = p;
  if (n === 11 && wallI % 3 !== 0 && kidsSegment(p, wallI % 3 === 1 ? 'tree' : 'gift', x, w, y0, y1, capTop, capBot)) return true;
  const middle = picture(worldArt(n, 'wall-middle'));
  const up = picture(worldArt(n, 'wall-bottom'));
  const down = picture(worldArt(n, 'wall-top'));
  if (!middle || !up || !down) return false;
  // The middle is stretched sideways so its post is exactly the wall's width; the end pieces keep their shape.
  const Wm = w / postShare(n);
  // Christmas Coast's candy cane is thin with a wide hook and bow: its end pieces keep the post's width too (its share is
  // set so the cane is drawn a little thinner than the hit box, which keeps the bow and star from swamping the gaps).
  const Wc = n === 11 ? Wm : Math.min(Wm, w * 1.4);
  const mid = x + w / 2;
  const tileH = Wc * (middle.naturalHeight / middle.naturalWidth);
  const capH = Wc * (up.naturalHeight / up.naturalWidth);
  c.save();
  c.beginPath();
  c.rect(mid - Wm / 2 - 12, y0, Wm + 24, y1 - y0);
  c.clip();
  // A soft dark edge so the painted walls stand out from the painted back layer.
  c.shadowColor = 'rgba(0, 0, 30, 0.45)';
  c.shadowBlur = Math.max(4, w * 0.12);
  // The middle repeats away from the end piece (or from the top, for a piece with no end).
  const from = capTop ? y0 + capH * 0.6 : capBot ? y1 - capH * 0.6 : y0;
  if (capBot && !capTop) for (let y = from - tileH; y > y0 - tileH; y -= tileH) c.drawImage(middle, mid - Wm / 2, y, Wm, tileH + 1);
  else for (let y = from; y < y1; y += tileH) c.drawImage(middle, mid - Wm / 2, y, Wm, tileH + 1);
  if (capTop) c.drawImage(up, mid - Wc / 2, y0, Wc, capH);
  if (capBot) c.drawImage(down, mid - Wc / 2, y1 - capH, Wc, capH);
  c.restore();
  return true;
}

/** World 2's wall looks: a body colour, a second colour for the pattern, and the lip colour at an opening. */
interface WallLook {
  fill: string;
  alt: string;
  cap: string;
  pattern: 'bands' | 'dots' | 'candy' | 'bark' | 'puffs' | 'pixel' | 'bricks';
}
const LOOK2: Record<number, WallLook> = {
  12: { fill: '#d0d0d0', alt: '#8a8a8a', cap: '#f4f4f4', pattern: 'bands' },
  13: { fill: '#fff8e0', alt: '#d62828', cap: '#2563eb', pattern: 'dots' },
  14: { fill: '#ff9ccc', alt: '#ffffff', cap: '#8ee6c0', pattern: 'candy' },
  15: { fill: '#4a3020', alt: '#2a1c10', cap: '#1f4a34', pattern: 'bark' },
  16: { fill: '#e63946', alt: '#ffd60a', cap: '#1d4ed8', pattern: 'dots' },
  17: { fill: '#2fb5a5', alt: '#e0453a', cap: '#fff4de', pattern: 'candy' },
  18: { fill: '#f4fbff', alt: '#bfe0f5', cap: '#9ad28a', pattern: 'puffs' },
  19: { fill: '#4ec04a', alt: '#2c8a2c', cap: '#8be37f', pattern: 'pixel' },
  20: { fill: '#e53935', alt: '#c62828', cap: '#ffd600', pattern: 'bricks' },
  21: { fill: '#ff5a36', alt: '#ffb02e', cap: '#2a1a3a', pattern: 'bands' },
  22: { fill: '#1d2a4a', alt: '#33436e', cap: '#ffd84a', pattern: 'bands' },
  23: { fill: '#7a4a2e', alt: '#ffb3d9', cap: '#fff4b0', pattern: 'candy' },
  24: { fill: '#59627a', alt: '#8a93ad', cap: '#ffd166', pattern: 'puffs' },
  25: { fill: '#1b2358', alt: '#3ee0ff', cap: '#ff3e9a', pattern: 'pixel' },
  26: { fill: '#2a1f5a', alt: '#5a4aa8', cap: '#f4ecd6', pattern: 'dots' },
  27: { fill: '#d6317f', alt: '#ffd23f', cap: '#5b2a86', pattern: 'candy' },
};
const BRICK_COLOURS = ['#e53935', '#1e88e5', '#fdd835', '#43a047'];

/** A small padlock (open or shut) centred on (x, y), `s` pixels wide. */
function padlock(c: Ctx, x: number, y: number, s: number, open: boolean) {
  c.save();
  c.lineWidth = Math.max(2, s * 0.14);
  c.strokeStyle = '#3a2a08';
  c.lineCap = 'round';
  c.beginPath();
  if (open) {
    c.arc(x + s * 0.28, y - s * 0.25, s * 0.26, Math.PI, Math.PI * 1.9);
    c.lineTo(x + s * 0.54, y - s * 0.1);
  } else c.arc(x, y - s * 0.25, s * 0.26, Math.PI, 0);
  c.stroke();
  rr(c, x - s * 0.4, y - s * 0.22, s * 0.8, s * 0.62, s * 0.12);
  paint(c, open ? '#7be37b' : '#ffd23f', '#3a2a08', Math.max(2, s * 0.08));
  circ(c, x, y + s * 0.05, s * 0.09);
  c.fillStyle = '#3a2a08';
  c.fill();
  c.fillRect(x - s * 0.03, y + s * 0.05, s * 0.06, s * 0.2);
  c.restore();
}

/** One solid piece of a World 2 wall: pattern body, lip at each opening, jelly for breathing walls, blades for spinning ones. */
function segment2(p: P, wall: Wall, x: number, w: number, y0: number, y1: number, capTop: boolean, capBot: boolean) {
  const { c, v, n } = p;
  const look = LOOK2[n] ?? LOOK2[12];
  const ink = worldOf(n).ink;
  const lw = Math.max(2, v.s * 0.07);
  const H = y1 - y0;
  const locked = !!wall.gate && !p.st?.keys?.[wall.gate.key];
  const fill = locked ? '#c9a227' : n === 20 ? BRICK_COLOURS[wall.i % 4] : look.fill;
  const alt = locked ? '#3a2a08' : look.alt;
  const pattern = locked ? 'hazard' : look.pattern;
  const jelly = !!wall.breathe;
  const ph = p.reduced ? 0 : p.time * 3;
  c.save();
  if (jelly) c.globalAlpha *= 0.8;
  // the body: a plain box, or a wobbly one for jelly
  c.beginPath();
  if (jelly) {
    const amp = w * 0.07;
    c.moveTo(x, y0);
    for (let y = y0; y <= y1; y += 6) c.lineTo(x + Math.sin(y / (v.s * 0.45) + ph) * amp, y);
    for (let y = y1; y >= y0; y -= 6) c.lineTo(x + w + Math.sin(y / (v.s * 0.45) + ph + 2) * amp, y);
    c.closePath();
  } else c.rect(x, y0, w, H);
  c.fillStyle = fill;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = alt;
  c.strokeStyle = alt;
  switch (pattern) {
    case 'bands':
      for (let y = y0 + v.s * 0.3; y < y1; y += v.s * 0.9) c.fillRect(x, y, w, v.s * 0.28);
      break;
    case 'hazard':
      for (let y = y0 - w; y < y1 + w; y += w * 0.9) {
        poly(c, [x, y, x + w, y - w * 0.5, x + w, y - w * 0.1, x, y + w * 0.4]);
        c.fill();
      }
      break;
    case 'dots':
      for (let y = y0 + v.s * 0.15; y < y1; y += v.s * 0.3) for (let k = 0; k < 4; k++) {
        circ(c, x + w * (0.12 + k * 0.26) + (Math.round(y / (v.s * 0.3)) % 2) * w * 0.12, y, v.s * 0.07);
        c.fill();
      }
      break;
    case 'candy':
      for (let y = y0 - w; y < y1 + w; y += w * 0.9) {
        poly(c, [x, y, x + w, y - w * 0.5, x + w, y - w * 0.1, x, y + w * 0.4]);
        c.fill();
      }
      break;
    case 'bark':
      c.lineWidth = Math.max(2, v.s * 0.05);
      for (const f of [0.22, 0.5, 0.78]) {
        c.beginPath();
        c.moveTo(x + w * f, y0);
        c.lineTo(x + w * f, y1);
        c.stroke();
      }
      for (let k = 0; k * v.s * 1.7 < H; k++) {
        ell(c, x + w * (0.3 + 0.4 * rnd(wall.i, k)), y0 + v.s * (0.8 + k * 1.7), w * 0.1, w * 0.06);
        c.fill();
      }
      break;
    case 'puffs':
      for (let y = y0; y < y1 + v.s; y += v.s * 0.8) {
        circ(c, x + w * (0.25 + 0.5 * rnd(wall.i, y)), y, w * 0.4);
        c.fill();
      }
      break;
    case 'pixel': {
      const u = w / 4;
      for (let yy = 0; yy * u < H; yy++) for (let k = 0; k < 4; k++) if ((yy + k) % 2 === 0) c.fillRect(x + k * u, y0 + yy * u, u, u);
      break;
    }
    case 'bricks':
      c.strokeStyle = 'rgba(0,0,0,0.3)';
      c.lineWidth = 2;
      for (let y = y0; y < y1; y += v.s * 0.45) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.moveTo(x + w * (Math.round((y - y0) / (v.s * 0.45)) % 2 ? 0.3 : 0.7), y);
        c.lineTo(x + w * (Math.round((y - y0) / (v.s * 0.45)) % 2 ? 0.3 : 0.7), y + v.s * 0.45);
        c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,0.28)';
      c.fillRect(x + w * 0.08, y0, w * 0.14, H);
      break;
  }
  if (wall.spin) {
    // windmill blades: slanted stripes
    c.fillStyle = 'rgba(255,255,255,0.4)';
    for (let y = y0 - w; y < y1 + w; y += w * 1.3) {
      poly(c, [x, y + w * 0.7, x + w, y, x + w, y + w * 0.35, x, y + w * 1.05]);
      c.fill();
    }
  }
  c.restore();
  c.strokeStyle = ink;
  c.lineWidth = lw;
  c.lineJoin = 'round';
  if (!jelly) c.strokeRect(x, y0, w, H);
  else c.stroke();
  // the lip where the piece borders an opening
  for (const [on, ey, dir] of [[capTop, y0, 1], [capBot, y1, -1]] as const) {
    if (!on) continue;
    const lh = v.s * 0.36;
    rr(c, x - w * 0.14, dir > 0 ? ey : ey - lh, w * 1.28, lh, lh * 0.35);
    paint(c, locked ? '#8a6a14' : look.cap, ink, lw);
    if (n === 20) {
      c.fillStyle = look.cap;
      for (let k = 0; k < 2; k++) {
        rr(c, x + w * (0.15 + k * 0.4), (dir > 0 ? ey : ey - lh) - v.s * 0.1, w * 0.3, v.s * 0.12, 3);
        paint(c, look.cap, ink, 1.5);
      }
    }
  }
  c.restore();
}

/** One solid piece of a wall. `capTop`/`capBot` say the piece borders a gap at its top/bottom edge. */
function segment(p: P, wall: Wall, x: number, w: number, y0: number, y1: number, capTop: boolean, capBot: boolean, t: number) {
  const { c, v, n } = p;
  const ink = worldOf(n).ink;
  const lw = Math.max(2, v.s * 0.07);
  const H = y1 - y0;
  if (H <= 0) return;
  if (paintedSegment(p, x, w, y0, y1, capTop, capBot, wall.i)) return;
  if (n >= 12) {
    segment2(p, wall, x, w, y0, y1, capTop, capBot);
    return;
  }
  const alt = wall.i % 2 === 1;
  c.save();
  c.beginPath();
  c.rect(x - w * 0.3, capTop ? y0 - v.s * 3 : y0 - 60, w * 1.6, (capTop ? v.s * 3 : 60) + H + (capBot ? v.s * 2 : 60));
  c.clip();

  switch (n) {
    case 1: {
      // picket-fence posts, sunflowers on top
      c.fillStyle = '#F6E7C8';
      c.fillRect(x, y0, w, H);
      c.fillStyle = '#e4cfa4';
      c.fillRect(x + w * 0.68, y0, w * 0.32, H);
      c.strokeStyle = '#d2b98a';
      c.lineWidth = 2;
      for (let y = y0 + v.s * 1.2; y < y1; y += v.s * 1.6) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y);
        c.stroke();
      }
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.strokeRect(x, y0, w, H);
      if (capTop) {
        poly(c, [x, y0 + 1, x + w / 2, y0 - w * 0.5, x + w, y0 + 1]);
        paint(c, '#F6E7C8', ink, lw);
        const cy = y0 - w * 0.62;
        c.fillStyle = '#ffd23f';
        for (let k = 0; k < 10; k++) {
          ell(c, x + w / 2 + Math.cos((k * TAU) / 10) * w * 0.3, cy + Math.sin((k * TAU) / 10) * w * 0.3, w * 0.17, w * 0.09, (k * TAU) / 10);
          c.fill();
        }
        circ(c, x + w / 2, cy, w * 0.2);
        paint(c, '#7b4a1e', ink, 1.5);
        c.fillStyle = ink;
        circ(c, x + w * 0.44, cy - 1, 1.6);
        c.fill();
        circ(c, x + w * 0.56, cy - 1, 1.6);
        c.fill();
      }
      if (capBot) {
        poly(c, [x, y1 - 1, x + w / 2, y1 + w * 0.5, x + w, y1 - 1]);
        paint(c, '#F6E7C8', ink, lw);
      }
      break;
    }
    case 2: {
      const g = c.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#d9683a');
      g.addColorStop(1, '#a8431f');
      c.fillStyle = g;
      c.fillRect(x, y0, w, H);
      c.fillStyle = 'rgba(255,220,160,0.28)';
      for (let y = y0 + v.s * 0.4; y < y1; y += v.s * 0.9) c.fillRect(x, y, w, v.s * 0.22);
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.strokeRect(x, y0, w, H);
      if (capTop) {
        rr(c, x - w * 0.1, y0 - v.s * 0.25, w * 1.2, v.s * 0.4, v.s * 0.15);
        paint(c, '#e58a52', ink, lw);
        if (alt) {
          // a cactus on the top
          const cx = x + w / 2;
          const cy = y0 - v.s * 0.25;
          rr(c, cx - w * 0.11, cy - v.s * 1.0, w * 0.22, v.s * 1.0, w * 0.1);
          paint(c, '#4f9b3a', ink, 2);
          rr(c, cx - w * 0.36, cy - v.s * 0.75, w * 0.14, v.s * 0.4, w * 0.07);
          paint(c, '#4f9b3a', ink, 2);
          rr(c, cx + w * 0.22, cy - v.s * 0.62, w * 0.14, v.s * 0.4, w * 0.07);
          paint(c, '#4f9b3a', ink, 2);
        }
      }
      if (capBot) {
        rr(c, x - w * 0.1, y1 - v.s * 0.15, w * 1.2, v.s * 0.4, v.s * 0.15);
        paint(c, '#e58a52', ink, lw);
      }
      break;
    }
    case 3: {
      const col = ['#ff7fa8', '#b36be0', '#ff9a5a'][wall.i % 3];
      c.fillStyle = col;
      c.fillRect(x, y0, w, H);
      c.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = y0 + v.s * 0.5; y < y1; y += v.s * 1.1) {
        circ(c, x + w * (0.3 + 0.4 * rnd(wall.i, y)), y, v.s * 0.14);
        c.fill();
      }
      c.strokeStyle = ink;
      c.lineWidth = lw * 1.3;
      c.strokeRect(x, y0, w, H);
      for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
        if (!on) continue;
        for (let k = 0; k < 3; k++) {
          circ(c, x + w * (0.2 + k * 0.3), ey + dir * 1, w * 0.2);
          paint(c, col, ink, lw * 1.3);
        }
      }
      break;
    }
    case 4: {
      if (alt) {
        // cheese stack
        c.fillStyle = '#F2C744';
        c.fillRect(x, y0, w, H);
        c.fillStyle = '#d9a82a';
        for (let y = y0 + v.s * 0.6; y < y1; y += v.s * 1.1) {
          ell(c, x + w * (0.25 + 0.5 * rnd(wall.i, y)), y, v.s * 0.2, v.s * 0.14);
          c.fill();
        }
        c.strokeStyle = ink;
        c.lineWidth = lw;
        c.strokeRect(x, y0, w, H);
        for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
          if (!on) continue;
          poly(c, [x - w * 0.1, ey, x + w * 1.1, ey, x + w * 0.5, ey + dir * w * 0.45]);
          paint(c, '#f7d96a', ink, lw);
        }
      } else {
        // table leg
        const g = c.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, '#b87a48');
        g.addColorStop(1, '#8a5530');
        c.fillStyle = g;
        c.fillRect(x, y0, w, H);
        c.strokeStyle = '#6d4224';
        c.lineWidth = 2;
        for (let y = y0 + v.s * 0.8; y < y1; y += v.s * 1.6) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + w, y);
          c.stroke();
        }
        c.strokeStyle = ink;
        c.lineWidth = lw;
        c.strokeRect(x, y0, w, H);
        for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
          if (!on) continue;
          rr(c, x - w * 0.12, ey + (dir < 0 ? -v.s * 0.45 : -v.s * 0.0), w * 1.24, v.s * 0.45, v.s * 0.2);
          paint(c, '#c88a55', ink, lw);
        }
      }
      break;
    }
    case 5: {
      if (alt) {
        // lamp post
        c.fillStyle = '#8C8C8C';
        c.fillRect(x, y0, w, H);
        c.fillStyle = '#a8a8a8';
        c.fillRect(x + w * 0.15, y0, w * 0.2, H);
        c.strokeStyle = ink;
        c.lineWidth = lw;
        c.strokeRect(x, y0, w, H);
        for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
          if (!on) continue;
          rr(c, x - w * 0.2, ey + (dir < 0 ? -v.s * 0.6 : 0), w * 1.4, v.s * 0.6, v.s * 0.2);
          paint(c, '#5a5a5a', ink, lw);
          circ(c, x + w / 2, ey + dir * v.s * 0.1 + (dir < 0 ? -v.s * 0.1 : v.s * 0.4), v.s * 0.28);
          paint(c, '#ffe45e', ink, lw);
        }
      } else {
        // chimney
        c.fillStyle = '#c0583a';
        c.fillRect(x, y0, w, H);
        c.strokeStyle = 'rgba(80,20,10,0.35)';
        c.lineWidth = 2;
        for (let y = y0 + v.s * 0.4; y < y1; y += v.s * 0.4) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + w, y);
          c.stroke();
          const off = Math.round((y - y0) / (v.s * 0.4)) % 2 ? w * 0.25 : w * 0.6;
          c.beginPath();
          c.moveTo(x + off, y);
          c.lineTo(x + off, y + v.s * 0.4);
          c.stroke();
        }
        c.strokeStyle = ink;
        c.lineWidth = lw;
        c.strokeRect(x, y0, w, H);
        for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
          if (!on) continue;
          rr(c, x - w * 0.12, ey + (dir < 0 ? -v.s * 0.4 : 0), w * 1.24, v.s * 0.4, v.s * 0.1);
          paint(c, '#9c3f27', ink, lw);
        }
      }
      break;
    }
    case 6: {
      if (alt) {
        // wobbly bookshelf
        c.fillStyle = '#6e4328';
        c.fillRect(x, y0, w, H);
        const cols = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad'];
        for (let y = y0 + v.s * 0.2; y < y1 - v.s * 0.3; y += v.s * 1.0) {
          for (let k = 0; k < 5; k++) {
            c.fillStyle = cols[(k + Math.round(y / v.s)) % 5];
            c.fillRect(x + w * 0.06 + k * w * 0.17, y + (k % 2) * v.s * 0.08, w * 0.15, v.s * (0.7 - (k % 2) * 0.08));
          }
          c.fillStyle = '#3d2412';
          c.fillRect(x, y + v.s * 0.82, w, v.s * 0.1);
        }
        c.strokeStyle = ink;
        c.lineWidth = lw * 1.4;
        c.strokeRect(x, y0, w, H);
      } else {
        c.fillStyle = '#6a4a8a';
        c.fillRect(x, y0, w, H);
        c.strokeStyle = 'rgba(20,10,40,0.4)';
        c.lineWidth = 2;
        for (let y = y0 + v.s * 0.45; y < y1; y += v.s * 0.45) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + w, y);
          c.stroke();
        }
        c.strokeStyle = ink;
        c.lineWidth = lw * 1.4;
        c.strokeRect(x, y0, w, H);
      }
      for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
        if (!on) continue;
        const lean = w * 0.18 * (wall.i % 2 ? 1 : -1);
        poly(c, [x - w * 0.1, ey, x + w * 1.1, ey, x + w * 0.9 + lean, ey + dir * v.s * 0.5, x + w * 0.1 + lean, ey + dir * v.s * 0.5]);
        paint(c, '#4b3369', ink, lw * 1.4);
      }
      break;
    }
    case 7: {
      // paper pines: zigzag tiers, a little snow
      const tier = v.s * 0.95;
      const right: number[] = [];
      const left: number[] = [];
      let ys = y0;
      while (ys < y1) {
        const ny = Math.min(y1, ys + tier);
        right.push(x + w, ys + tier * 0.45, x + w * 0.86, ny);
        left.unshift(x + w * 0.14, ny, x, ys + tier * 0.45);
        ys = ny;
      }
      poly(c, [x, y0, x + w, y0, ...right, ...left]);
      paint(c, '#2F6B3A', '#1f4a28', lw);
      c.fillStyle = '#3d8a4b';
      c.fillRect(x + w * 0.1, y0, w * 0.35, H);
      c.fillStyle = 'rgba(0,0,0,0.12)';
      c.fillRect(x + w * 0.75, y0, w * 0.25, H);
      c.fillStyle = '#F4F6F8';
      for (let yy = y0 + tier * 0.3; yy < y1; yy += tier) {
        poly(c, [x, yy, x + w * 0.5, yy - tier * 0.12, x + w, yy, x + w * 0.5, yy + tier * 0.22]);
        c.fill();
      }
      if (capTop) {
        poly(c, [x, y0 + 1, x + w / 2, y0 - w * 0.7, x + w, y0 + 1]);
        paint(c, '#2F6B3A', '#1f4a28', lw);
        poly(c, [x + w * 0.3, y0 - w * 0.3, x + w / 2, y0 - w * 0.7, x + w * 0.7, y0 - w * 0.3]);
        paint(c, '#F4F6F8');
      }
      if (capBot) {
        poly(c, [x, y1 - 1, x + w / 2, y1 + w * 0.7, x + w, y1 - 1]);
        paint(c, '#2F6B3A', '#1f4a28', lw);
      }
      break;
    }
    case 8: {
      c.fillStyle = '#3B3434';
      c.fillRect(x, y0, w, H);
      c.fillStyle = '#4d4444';
      c.fillRect(x + w * 0.1, y0, w * 0.25, H);
      c.strokeStyle = '#F26B1D';
      c.lineWidth = Math.max(2, v.s * 0.06);
      c.beginPath();
      let cx = x + w * 0.5;
      for (let y = y0; y < y1; y += v.s * 0.7) {
        c.lineTo(cx, y);
        cx = x + w * (0.25 + 0.5 * rnd(wall.i, y));
      }
      c.stroke();
      c.strokeStyle = ink;
      c.lineWidth = lw * 1.3;
      c.strokeRect(x, y0, w, H);
      for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
        if (!on) continue;
        poly(c, [x - w * 0.05, ey, x + w * 0.2, ey + dir * v.s * 0.4, x + w * 0.45, ey + dir * v.s * 0.15, x + w * 0.7, ey + dir * v.s * 0.45, x + w * 1.05, ey]);
        paint(c, '#4d4444', ink, lw * 1.3);
        c.strokeStyle = '#ffb347';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + w * 0.1, ey + dir * 2);
        c.lineTo(x + w * 0.9, ey + dir * 2);
        c.stroke();
      }
      break;
    }
    case 9: {
      c.fillStyle = '#0c1030';
      c.fillRect(x, y0, w, H);
      windows(c, x, y0, w, H, 3, Math.max(2, Math.floor(H / v.s / 0.75)), wall.i % 2 ? '#FF3E9A' : '#FFD84A', wall.i, 0.5);
      c.strokeStyle = '#3EE0FF';
      c.lineWidth = Math.max(2, v.s * 0.08);
      c.strokeRect(x, y0, w, H);
      if (capTop) {
        c.beginPath();
        c.moveTo(x + w / 2, y0);
        c.lineTo(x + w / 2, y0 - v.s * 0.9);
        c.stroke();
        circ(c, x + w / 2, y0 - v.s * 0.95, v.s * 0.12);
        paint(c, p.reduced || Math.sin(p.time * 5) > 0 ? '#ff2d55' : '#7a1a2a');
      }
      break;
    }
    case 11: {
      // a candy cane pole, a gold star on the end
      c.fillStyle = '#fbf7f2';
      c.fillRect(x, y0, w, H);
      c.save();
      c.beginPath();
      c.rect(x, y0, w, H);
      c.clip();
      c.fillStyle = '#d7263d';
      for (let y = y0 - w; y < y1 + w; y += w * 0.9) {
        poly(c, [x, y, x + w, y - w * 0.5, x + w, y - w * 0.1, x, y + w * 0.4]);
        c.fill();
      }
      c.restore();
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.strokeRect(x, y0, w, H);
      for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
        if (!on) continue;
        const cy = ey + dir * w * 0.35;
        const pts: number[] = [];
        for (let k = 0; k < 10; k++) {
          const r = k % 2 ? w * 0.2 : w * 0.45;
          const a = -Math.PI / 2 + (k * TAU) / 10;
          pts.push(x + w / 2 + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        poly(c, pts);
        paint(c, '#ffd166', ink, lw);
      }
      break;
    }
    default: {
      if (!alt) {
        // rocket gantry
        c.fillStyle = '#3FB8AF';
        c.fillRect(x, y0, w, H);
        c.strokeStyle = '#F28C38';
        c.lineWidth = Math.max(3, v.s * 0.1);
        for (let y = y0; y < y1; y += v.s * 1.2) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + w, y + v.s * 1.2);
          c.moveTo(x + w, y);
          c.lineTo(x, y + v.s * 1.2);
          c.stroke();
        }
        c.strokeStyle = ink;
        c.lineWidth = lw * 1.3;
        c.strokeRect(x, y0, w, H);
      } else {
        // asteroid stack
        c.fillStyle = '#8a84b8';
        c.fillRect(x, y0, w, H);
        c.save();
        c.beginPath();
        c.rect(x, y0, w, H);
        c.clip();
        for (let y = y0; y < y1 + v.s; y += v.s * 0.9) {
          circ(c, x + w * (0.2 + 0.6 * rnd(wall.i, y)), y, w * 0.38);
          paint(c, ['#a29bd0', '#7d77a8', '#948ec4'][Math.round(y / v.s) % 3], ink, lw);
        }
        c.restore();
      }
      for (const [on, ey, dir] of [[capTop, y0, -1], [capBot, y1, 1]] as const) {
        if (!on) continue;
        circ(c, x + w / 2, ey + dir * v.s * 0.12, v.s * 0.2);
        paint(c, '#F28C38', ink, lw);
      }
    }
  }
  c.restore();

  // Lit-up gap edges in the dark city
  if (n === 9) {
    const glow = (ey: number) => {
      c.strokeStyle = 'rgba(62,224,255,0.28)';
      c.lineWidth = v.s * 0.3;
      c.beginPath();
      c.moveTo(x - 4, ey);
      c.lineTo(x + w + 4, ey);
      c.stroke();
      c.strokeStyle = '#9ff3ff';
      c.lineWidth = Math.max(3, v.s * 0.1);
      c.stroke();
    };
    if (capTop) glow(y0);
    if (capBot) glow(y1);
  }
  void t;
}

/** Brick Town: a smashed wall bursts into flying bricks for about a second (nothing before or after, the caller draws the wall). */
function drawBricksBurst(p: P, wall: Wall, pieces: Array<{ lo: number; hi: number }>, age: number) {
  const { c, v } = p;
  const w = WALL_WIDTH * v.s;
  const x = sx(v, wall.x);
  const look = LOOK2[20];
  const brickImg = picture(extraArt('brick'));
  const a = Math.max(0, Math.min(1, age));
  const move = p.reduced ? 0.15 : 1;
  let id = 0;
  for (const pc of pieces) {
    const lo = Math.max(pc.lo, -0.2);
    const hi = Math.min(pc.hi, SKY + 0.2);
    for (let yy = lo + 0.25; yy < hi; yy += 0.55) {
      id++;
      const r = (k: number) => rnd(wall.i * 100 + id, k);
      const bx = x + w * (0.2 + r(1) * 0.6) + (r(2) - 0.35) * v.s * 7 * a * move;
      const by = sy(v, yy) + (-(r(3) * v.s * 3.5) * a + v.s * 9 * a * a) * move;
      c.save();
      c.translate(bx, by);
      c.rotate((r(4) - 0.5) * 8 * a * move);
      c.globalAlpha = Math.max(0, 1 - a * a);
      if (brickImg) blit(c, brickImg, 0, 0, w * 0.7);
      else {
        rr(c, -w * 0.3, -v.s * 0.16, w * 0.6, v.s * 0.32, 3);
        paint(c, BRICK_COLOURS[id % 4], worldOf(20).ink, 2);
        c.fillStyle = look.cap;
        circ(c, -w * 0.12, -v.s * 0.22, v.s * 0.07);
        c.fill();
        circ(c, w * 0.12, -v.s * 0.22, v.s * 0.07);
        c.fill();
      }
      c.restore();
    }
  }
}

function drawWall(p: P, wall: Wall, t: number) {
  const { c, v } = p;
  const x = sx(v, wall.x);
  const w = WALL_WIDTH * v.s;
  const gaps = [...wallGaps(wall, t, p.st)].sort((a, b) => a.y - b.y);
  // solid from the ground up to the first gap, between gaps, then up to the sky
  const pieces: Array<{ lo: number; hi: number; capTop: boolean; capBot: boolean }> = [];
  let lo = 0;
  gaps.forEach((g) => {
    pieces.push({ lo, hi: g.y - g.h / 2, capTop: true, capBot: lo > 0 });
    lo = g.y + g.h / 2;
  });
  pieces.push({ lo, hi: SKY + TOP_PAD, capTop: false, capBot: true });
  pieces[0].capBot = false;
  const smashAt = p.smashed?.get(wall.i);
  if (smashAt !== undefined) {
    const age = p.time - smashAt;
    if (age < 1) drawBricksBurst(p, wall, pieces, age);
    return;
  }
  for (const pc of pieces) {
    // the piece that starts at the ground has no bottom cap; the last has no top cap; middles have both
    const first = pc === pieces[0];
    const last = pc === pieces[pieces.length - 1];
    segment(p, wall, x, w, sy(v, pc.hi), sy(v, first ? -GROUND : pc.lo), !last, !first, t);
  }
  // a hub in the middle of the biggest solid piece (spinning walls), a padlock (gate walls)
  if (wall.spin || wall.gate) {
    let best = pieces[0];
    for (const pc of pieces) if (pc.hi - pc.lo > best.hi - best.lo) best = pc;
    const cy = sy(v, (Math.max(best.lo, 0) + Math.min(best.hi, SKY)) / 2);
    if (wall.spin) {
      c.save();
      c.translate(x + w / 2, cy);
      c.rotate(p.reduced ? 0.4 : p.time * 1.6);
      c.fillStyle = '#ffffff';
      c.strokeStyle = worldOf(p.n).ink;
      c.lineWidth = Math.max(2, v.s * 0.06);
      for (let k = 0; k < 4; k++) {
        c.save();
        c.rotate((k * TAU) / 4);
        rr(c, w * 0.1, -w * 0.09, w * 0.5, w * 0.18, w * 0.08);
        paint(c, k % 2 ? '#ffd23f' : '#ffffff', worldOf(p.n).ink, 2);
        c.restore();
      }
      circ(c, 0, 0, w * 0.2);
      paint(c, '#ef476f', worldOf(p.n).ink, Math.max(2, v.s * 0.06));
      c.restore();
    }
    if (wall.gate) padlock(c, x + w / 2, wall.spin ? cy + w * 0.9 : cy, Math.min(w * 1.1, v.s * 0.9), !!p.st?.keys?.[wall.gate.key]);
  }
}

/* ---------- zones, perches, nest ---------- */

function drawZone(p: P, z: Zone, t: number, k: number) {
  const { c, v } = p;
  const x0 = sx(v, z.x0);
  const x1 = sx(v, z.x1);
  if (x1 < -50 || x0 > v.w + 50) return;
  const on = zoneOn(z, t);
  const wob = p.reduced ? 0 : 1;
  if (z.kind === 'ghost') {
    const cx = (x0 + x1) / 2;
    const cy = sy(v, SKY / 2 + Math.sin(p.time * 1.7 + k) * 0.35 * wob);
    const s = v.s;
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fillRect(x0, sy(v, SKY), x1 - x0, v.s * SKY);
    // Christmas Coast: a pupil's grumpy Santa, leaning towards the bird as if chasing it.
    const santaImg = p.n === 11 ? picture(kidsArt('santa')) : null;
    const throwImg = p.boss ? picture(extraArt(`throw-${p.boss.slice(5)}`)) : null;
    const ghostImg = santaImg ?? throwImg ?? (p.boss ? null : picture(extraArt('ghost')));
    if (p.boss && !throwImg) {
      // a boss flight: the boss's throw (a puff, a bolt, an ink drop or a balloon) instead of a ghost
      c.save();
      c.translate(cx, cy);
      c.scale(s * 0.95, s * 0.95);
      c.lineJoin = 'round';
      c.lineCap = 'round';
      bossThrow(c, p.boss, p.reduced ? 0 : p.time, k);
      c.restore();
    } else if (santaImg) {
      c.save();
      c.translate(cx, cy);
      c.rotate(wob ? Math.sin(p.time * 2.3 + k) * 0.12 : 0);
      blit(c, santaImg, 0, 0, s * 3.4, 1);
      c.restore();
    } else if (ghostImg) blit(c, ghostImg, cx, cy, s * 2.0, 0.92);
    else {
    // wobbly sheet-ghost (drawn until the painting loads)
    c.beginPath();
    c.moveTo(cx - s * 0.8, cy + s * 1.0);
    c.lineTo(cx - s * 0.8, cy - s * 0.3);
    c.bezierCurveTo(cx - s * 0.8, cy - s * 1.3, cx + s * 0.8, cy - s * 1.3, cx + s * 0.8, cy - s * 0.3);
    c.lineTo(cx + s * 0.8, cy + s * 1.0);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo(cx + s * (0.6 - i * 0.4), cy + s * (1.3 + (i % 2 ? -0.15 : 0.15) * (wob ? Math.sin(p.time * 4 + i) + 1 : 1)), cx + s * (0.4 - i * 0.4), cy + s * 1.0);
    c.closePath();
    paint(c, 'rgba(255,255,255,0.92)', '#2b2a5c', Math.max(2, s * 0.06));
    c.fillStyle = '#2b2a5c';
    ell(c, cx - s * 0.28, cy - s * 0.3, s * 0.11, s * 0.17);
    c.fill();
    ell(c, cx + s * 0.28, cy - s * 0.3, s * 0.11, s * 0.17);
    c.fill();
    ell(c, cx, cy + s * 0.15, s * 0.14, s * 0.2);
    c.fill();
    }
    // arrow: which way it pushes
    const up = z.push > 0;
    c.strokeStyle = '#ffd84a';
    c.fillStyle = '#ffd84a';
    c.lineWidth = Math.max(3, s * 0.12);
    c.lineCap = 'round';
    const ay = up ? cy - s * 2.0 : cy + s * 2.0;
    c.beginPath();
    c.moveTo(cx, up ? ay + s * 1.0 : ay - s * 1.0);
    c.lineTo(cx, ay);
    c.stroke();
    poly(c, [cx - s * 0.35, up ? ay + s * 0.1 : ay - s * 0.1, cx + s * 0.35, up ? ay + s * 0.1 : ay - s * 0.1, cx, up ? ay - s * 0.45 : ay + s * 0.45]);
    c.fill();
  } else if (z.kind === 'gust') {
    const dir = z.push > 0 ? -1 : 1;
    if (!on) return;
    const gustImg = picture(extraArt('gust'));
    if (gustImg) {
      // the painted icy wind, tiled down the zone and blowing past
      const tw = Math.max(v.s * 2.2, (x1 - x0) * 0.6);
      const th = (tw * gustImg.naturalHeight) / gustImg.naturalWidth;
      const top = sy(v, SKY);
      const drift = wob ? (p.time * v.s * 2.5) % tw : 0;
      c.save();
      c.beginPath();
      c.rect(x0, top, x1 - x0, v.s * SKY);
      c.clip();
      c.globalAlpha = 0.85;
      for (let yy = top; yy < top + v.s * SKY; yy += th) for (let xx = x0 - drift; xx < x1; xx += tw) c.drawImage(gustImg, xx, yy, tw, th);
      c.restore();
    } else {
    c.strokeStyle = 'rgba(255,255,255,0.95)';
    c.lineCap = 'round';
    c.lineWidth = Math.max(2, v.s * 0.07);
    const count = Math.max(6, Math.floor((x1 - x0) / (v.s * 0.8)) * 3);
    for (let i = 0; i < count; i++) {
      const f = ((rnd(i, k) + (wob ? p.time * 0.9 : 0)) % 1);
      const px = x0 + ((i * 0.37 + rnd(i, 3)) % 1) * (x1 - x0);
      const py = sy(v, SKY) + f * v.s * SKY;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + v.s * 0.7, py + dir * v.s * 0.35);
      c.stroke();
    }
    }
    // big arrow
    const cx = (x0 + x1) / 2;
    const cy = sy(v, SKY / 2);
    c.fillStyle = 'rgba(255,255,255,0.75)';
    const up = z.push > 0;
    poly(c, [cx - v.s * 0.5, cy + (up ? v.s * 0.3 : -v.s * 0.3), cx + v.s * 0.5, cy + (up ? v.s * 0.3 : -v.s * 0.3), cx, cy + (up ? -v.s * 0.5 : v.s * 0.5)]);
    c.fill();
  } else if (z.kind === 'steam') {
    const phase = (t + (z.timed?.offset ?? 0)) % (z.timed?.period ?? 1);
    const warn = !on && phase >= (z.timed?.period ?? 0) - 36;
    const cx = (x0 + x1) / 2;
    // a vent on the ground
    ell(c, cx, sy(v, 0), v.s * 0.7, v.s * 0.22);
    paint(c, '#3B3434', '#1e1818', 2);
    if (on || warn) {
      const n = on ? 7 : 2;
      const puff = picture(extraArt('steam'));
      for (let i = 0; i < n; i++) {
        const f = on ? ((i / n + (wob ? p.time * 1.6 : 0)) % 1) : (i * 0.15 + 0.1);
        c.globalAlpha = (on ? 0.9 : 0.5) * (1 - f * 0.6);
        const px = cx + Math.sin(i * 2 + f * 5) * v.s * 0.35;
        const py = sy(v, 0.3 + f * (on ? 8 : 1.2));
        const r = v.s * (0.35 + f * 0.5);
        if (puff) blit(c, puff, px, py, r * 2.4);
        else {
          circ(c, px, py, r);
          paint(c, '#F1E9DF');
        }
      }
      c.globalAlpha = 1;
    }
  } else if (z.kind === 'flip') {
    // gravity flip: a purple band of arrows pointing up, and a FLIP! burst where it starts
    const top = sy(v, SKY);
    c.fillStyle = on ? 'rgba(170,80,230,0.2)' : 'rgba(170,80,230,0.08)';
    c.fillRect(x0, top, x1 - x0, v.s * SKY);
    c.strokeStyle = 'rgba(120,40,180,0.55)';
    c.lineWidth = Math.max(2, v.s * 0.05);
    c.strokeRect(x0, top, x1 - x0, v.s * SKY);
    c.save();
    c.beginPath();
    c.rect(x0, top, x1 - x0, v.s * SKY);
    c.clip();
    c.fillStyle = on ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.35)';
    const gapX = v.s * 1.6;
    const gapY = v.s * 2.2;
    const drift = wob ? (p.time * v.s * 1.2) % gapY : 0;
    for (let xx = x0 + gapX * 0.6; xx < x1; xx += gapX) {
      for (let yy = top + v.s * SKY + gapY - drift; yy > top - gapY; yy -= gapY) {
        const a = v.s * 0.4;
        poly(c, [xx - a, yy + a * 0.2, xx - a * 0.4, yy + a * 0.2, xx - a * 0.4, yy + a * 1.2, xx + a * 0.4, yy + a * 1.2, xx + a * 0.4, yy + a * 0.2, xx + a, yy + a * 0.2, xx, yy - a]);
        c.fill();
      }
    }
    c.restore();
    const bx = x0 + v.s * 1.3;
    const by = sy(v, SKY * 0.78);
    if (bx > -v.s * 2 && bx < v.w + v.s * 2) {
      c.save();
      c.translate(bx, by);
      c.rotate(wob ? Math.sin(p.time * 3 + k) * 0.06 : 0);
      star(c, 0, 0, v.s * 1.0, 9, 0.62);
      paint(c, '#ffe14d', '#6a1fa8', Math.max(2, v.s * 0.07));
      c.fillStyle = '#6a1fa8';
      c.font = `900 ${v.s * 0.46}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('FLIP!', 0, 0);
      c.restore();
    }
  } else if (z.kind === 'updraft') {
    // updraft: soft wavy lines and swirls rising
    const top = sy(v, SKY);
    c.fillStyle = 'rgba(255,255,255,0.1)';
    c.fillRect(x0, top, x1 - x0, v.s * SKY);
    c.save();
    c.beginPath();
    c.rect(x0, top, x1 - x0, v.s * SKY);
    c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.8)';
    c.lineCap = 'round';
    c.lineWidth = Math.max(2, v.s * 0.07);
    const cols = Math.max(2, Math.floor((x1 - x0) / (v.s * 0.9)));
    for (let i = 0; i < cols; i++) {
      const px = x0 + ((i + 0.5) / cols) * (x1 - x0);
      const len = v.s * (1.4 + rnd(i, k) * 1.2);
      const f = (rnd(i, k + 3) + (wob ? p.time * 0.35 : 0)) % 1;
      const yb = top + v.s * SKY - f * (v.s * SKY + len) + len;
      c.beginPath();
      for (let s = 0; s <= 10; s++) {
        const yy = yb - (s / 10) * len;
        const xx = px + Math.sin(s * 0.9 + i + (wob ? p.time * 2 : 0)) * v.s * 0.14;
        if (s === 0) c.moveTo(xx, yy);
        else c.lineTo(xx, yy);
      }
      c.globalAlpha = 0.35 + 0.5 * Math.sin(f * Math.PI);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.restore();
    // a rising arrow in the middle
    const cx = (x0 + x1) / 2;
    const cy = sy(v, SKY / 2);
    c.fillStyle = 'rgba(255,255,255,0.7)';
    poly(c, [cx - v.s * 0.5, cy + v.s * 0.3, cx + v.s * 0.5, cy + v.s * 0.3, cx, cy - v.s * 0.5]);
    c.fill();
  } else {
    // low gravity: a floaty bubble
    const cx = (x0 + x1) / 2;
    const rx = (x1 - x0) / 2;
    const cy = sy(v, SKY / 2);
    const bubbleImg = picture(extraArt('bubble'));
    if (bubbleImg) {
      // the painted bubble, see-through so the walls behind still show
      const a = c.globalAlpha;
      c.globalAlpha = 0.5;
      c.drawImage(bubbleImg, cx - rx, cy - v.s * SKY * 0.46, rx * 2, v.s * SKY * 0.92);
      c.globalAlpha = a;
      return;
    }
    ell(c, cx, cy, rx, v.s * SKY * 0.46);
    paint(c, 'rgba(180,220,255,0.18)', 'rgba(220,240,255,0.8)', Math.max(2, v.s * 0.06));
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(cx, cy, rx * 0.82, v.s * SKY * 0.38, 0, Math.PI * 1.1, Math.PI * 1.4);
    c.stroke();
    c.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      star(c, cx + (rnd(i, k) - 0.5) * rx * 1.3, cy + (rnd(i, k + 5) - 0.5) * v.s * 6 + (wob ? Math.sin(p.time * 1.5 + i) * 5 : 0), v.s * 0.14);
      c.fill();
    }
  }
}

/* ---------- World 2 things: springs, portals, keys, fireflies, the storm cloud ---------- */

/** A coiled spring and its pad, across a stretch of ground. */
function drawSpring(p: P, x0: number, x1: number, k: number) {
  const { c, v } = p;
  const a = sx(v, x0);
  const b = sx(v, x1);
  if (b < -40 || a > v.w + 40) return;
  const g = sy(v, 0);
  const img = picture(extraArt('spring'));
  const squash = p.reduced ? 1 : 1 - 0.12 * Math.max(0, Math.sin(p.time * 4 + k));
  const num = Math.max(1, Math.round((b - a) / (v.s * 1.3)));
  const cw = (b - a) / num;
  for (let i = 0; i < num; i++) {
    const cx = a + cw * (i + 0.5);
    if (img) {
      blit(c, img, cx, g - v.s * 0.2, Math.min(cw, v.s * 1.8));
      continue;
    }
    const h = v.s * 0.55 * squash;
    const half = Math.min(cw * 0.3, v.s * 0.4);
    c.strokeStyle = '#8a8f9a';
    c.lineWidth = Math.max(3, v.s * 0.09);
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(cx - half, g);
    for (let s = 0; s < 4; s++) {
      c.lineTo(cx + half, g - (h * (s + 0.5)) / 4);
      c.lineTo(cx - half, g - (h * (s + 1)) / 4);
    }
    c.stroke();
  }
  if (!img) {
    // the pad on top, and a base on the ground
    const h = v.s * 0.55 * squash;
    rr(c, a + cw * 0.05, g - h - v.s * 0.16, b - a - cw * 0.1, v.s * 0.18, v.s * 0.08);
    paint(c, '#e63946', '#3a1014', Math.max(2, v.s * 0.05));
    c.fillStyle = '#ffffffaa';
    c.fillRect(a + cw * 0.15, g - h - v.s * 0.13, (b - a) * 0.5, v.s * 0.04);
    rr(c, a, g - v.s * 0.05, b - a, v.s * 0.08, v.s * 0.03);
    paint(c, '#5a5f6a');
  }
}

const PORTAL_COLOURS = ['#ef476f', '#2f9cf0', '#7bd13a', '#ff9f1c'];

/** A comic-panel frame: the entry (swirl) or the exit (burst). */
function portalFrame(p: P, x: number, y: number, col: string, entry: boolean, alpha: number, i: number) {
  const { c, v } = p;
  const w = v.s * 1.0;
  const h = v.s * 1.5;
  const img = picture(extraArt('portal'));
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.rotate(entry ? -0.04 : 0.04);
  rr(c, -w / 2 - v.s * 0.08, -h / 2 - v.s * 0.08, w + v.s * 0.16, h + v.s * 0.16, v.s * 0.1);
  paint(c, col, '#111', Math.max(2, v.s * 0.06));
  if (img) {
    blit(c, img, 0, 0, w * 1.2);
  } else {
    rr(c, -w / 2, -h / 2, w, h, v.s * 0.06);
    paint(c, entry ? '#fffbe6' : '#ffffff', '#111', Math.max(2, v.s * 0.04));
    c.save();
    c.beginPath();
    c.rect(-w / 2, -h / 2, w, h);
    c.clip();
    if (entry) {
      c.strokeStyle = col;
      c.lineWidth = Math.max(2, v.s * 0.07);
      c.lineCap = 'round';
      c.rotate(p.reduced ? 0 : p.time * 1.5 + i);
      c.beginPath();
      for (let s = 0; s <= 24; s++) {
        const a = s * 0.5;
        const r = v.s * 0.03 * s;
        if (s === 0) c.moveTo(0, 0);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.stroke();
    } else {
      star(c, 0, 0, v.s * 0.6, 8, 0.5);
      paint(c, col, '#111', Math.max(2, v.s * 0.04));
      c.fillStyle = '#fff';
      circ(c, 0, 0, v.s * 0.14);
      c.fill();
    }
    c.restore();
  }
  c.restore();
}

function drawPortal(p: P, x: number, y: number, toY: number, i: number, used: boolean) {
  const { c, v } = p;
  const col = PORTAL_COLOURS[i % PORTAL_COLOURS.length];
  const alpha = used ? 0.22 : 1;
  const wob = p.reduced ? 0 : Math.sin(p.time * 3 + i) * v.s * 0.05;
  // the dotted arrow from the entry to the exit
  const a = sy(v, y);
  const b = sy(v, toY);
  const dir = b > a ? 1 : -1;
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = Math.max(3, v.s * 0.09);
  c.lineCap = 'round';
  c.setLineDash([v.s * 0.02, v.s * 0.28]);
  c.beginPath();
  c.moveTo(x, a + dir * v.s * 0.95);
  c.lineTo(x, b - dir * v.s * 1.0);
  c.stroke();
  c.setLineDash([]);
  const tip = b - dir * v.s * 0.95;
  poly(c, [x - v.s * 0.22, tip - dir * v.s * 0.3, x + v.s * 0.22, tip - dir * v.s * 0.3, x, tip]);
  c.fill();
  c.restore();
  portalFrame(p, x, a + wob, col, true, alpha, i);
  portalFrame(p, x, b - wob, col, false, alpha, i);
}

/** A golden key to grab. */
function drawKey(p: P, x: number, y: number) {
  const { c, v } = p;
  const img = picture(extraArt('key'));
  if (img) {
    blit(c, img, x, y, v.s * 1.2);
    return;
  }
  const s = v.s;
  c.save();
  c.translate(x, y);
  c.rotate(-0.5);
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, s * 0.9);
  glow.addColorStop(0, 'rgba(255,230,120,0.55)');
  glow.addColorStop(1, 'rgba(255,230,120,0)');
  c.fillStyle = glow;
  circ(c, 0, 0, s * 0.9);
  c.fill();
  c.lineCap = 'round';
  c.strokeStyle = '#7a5410';
  c.lineWidth = s * 0.2;
  c.beginPath();
  c.moveTo(-s * 0.1, 0);
  c.lineTo(s * 0.5, 0);
  c.moveTo(s * 0.32, 0);
  c.lineTo(s * 0.32, s * 0.2);
  c.moveTo(s * 0.5, 0);
  c.lineTo(s * 0.5, s * 0.2);
  c.stroke();
  c.strokeStyle = '#ffd23f';
  c.lineWidth = s * 0.1;
  c.stroke();
  circ(c, -s * 0.3, 0, s * 0.24);
  paint(c, '#ffd23f', '#7a5410', Math.max(2, s * 0.06));
  circ(c, -s * 0.3, 0, s * 0.09);
  paint(c, '#fff3b0', '#7a5410', Math.max(1.5, s * 0.04));
  c.restore();
}

/** A glowing firefly. */
function drawFirefly(p: P, x: number, y: number, k: number) {
  const { c, v } = p;
  const tw = p.reduced ? 1 : 0.65 + 0.35 * Math.sin(p.time * 4 + k * 2.3);
  const img = picture(extraArt('firefly'));
  if (img) {
    blit(c, img, x, y, v.s * 0.7, tw);
    return;
  }
  const r = v.s * 0.4;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(250,255,140,${0.85 * tw})`);
  g.addColorStop(1, 'rgba(250,255,140,0)');
  c.fillStyle = g;
  circ(c, x, y, r);
  c.fill();
  c.fillStyle = '#fffde0';
  circ(c, x, y, v.s * 0.06);
  c.fill();
}

/** A big goofy storm cloud chasing the bird, with silly angry eyes. `chase` 0 is a sliver at the left edge, 1 is right behind the bird. */
function drawStorm(p: P, chase: number, bx: number, by: number) {
  const { c, v } = p;
  const k = Math.max(0, Math.min(1, chase));
  const R = v.s * 2.1;
  const cx0 = -R * 1.38;
  const cx1 = bx - R * 1.6 - v.s * 0.5;
  const bob = p.reduced ? 0 : Math.sin(p.time * 2.4) * v.s * 0.12;
  const cx = cx0 + (cx1 - cx0) * k + (p.reduced ? 0 : Math.sin(p.time * 1.3) * v.s * 0.1 * k);
  const cy = sy(v, SKY * 0.55) + (by - sy(v, SKY * 0.55)) * k * 0.65 + bob;
  c.save();
  const img = picture(extraArt('storm-cloud'));
  if (img) {
    blit(c, img, cx + R * 0.4, cy, R * 3.4);
    c.restore();
    return;
  }
  // a little dark shade ahead of it
  const shade = c.createLinearGradient(0, 0, cx + R * 2.4, 0);
  shade.addColorStop(0, `rgba(30,35,60,${0.25 * k})`);
  shade.addColorStop(1, 'rgba(30,35,60,0)');
  c.fillStyle = shade;
  c.fillRect(0, 0, Math.max(0, cx + R * 2.4), v.h);
  const puffs: Array<[number, number, number]> = [[-0.95, 0.25, 0.7], [-0.4, -0.4, 0.85], [0.35, -0.5, 0.85], [1.0, -0.05, 0.75], [0.1, 0.35, 0.9], [0.8, 0.45, 0.6], [-0.7, 0.6, 0.55]];
  c.lineJoin = 'round';
  c.strokeStyle = '#1d2236';
  c.lineWidth = Math.max(4, v.s * 0.16);
  for (const [dx, dy, r] of puffs) {
    circ(c, cx + dx * R, cy + dy * R, r * R * 0.72);
    c.stroke();
  }
  for (const [dx, dy, r] of puffs) {
    circ(c, cx + dx * R, cy + dy * R, r * R * 0.72);
    c.fillStyle = dy > 0.3 ? '#4a526c' : '#5d6784';
    c.fill();
  }
  // goofy angry face
  const fx = cx + R * 0.2;
  const fy = cy - R * 0.05;
  for (const dx of [-0.38, 0.38]) {
    const ex = fx + dx * R;
    circ(c, ex, fy, R * 0.26);
    paint(c, '#ffffff', '#1d2236', Math.max(2, v.s * 0.07));
    const look = p.reduced ? 0.4 : Math.sin(p.time * 3 + dx * 5) * 0.2 + 0.4;
    circ(c, ex + R * 0.1 * look * 2, fy + R * 0.04, R * 0.11);
    c.fillStyle = '#111';
    c.fill();
    c.strokeStyle = '#111';
    c.lineWidth = Math.max(3, v.s * 0.12);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(ex + dx * R * 0.3, fy - R * 0.52);
    c.lineTo(ex - dx * R * 0.3, fy - R * 0.3);
    c.stroke();
  }
  // a wide wobbly mouth with one tooth
  c.beginPath();
  c.moveTo(fx - R * 0.5, fy + R * 0.38);
  c.quadraticCurveTo(fx, fy + R * 0.18, fx + R * 0.5, fy + R * 0.38);
  c.quadraticCurveTo(fx, fy + R * 0.68, fx - R * 0.5, fy + R * 0.38);
  paint(c, '#2b1230', '#111', 2);
  c.fillStyle = '#fff';
  c.fillRect(fx - R * 0.06, fy + R * 0.3, R * 0.14, R * 0.14);
  // a bolt and rain below
  if (p.reduced || Math.floor(p.time * 4) % 3 !== 0) {
    poly(c, [cx + R * 0.9, cy + R * 0.7, cx + R * 0.6, cy + R * 1.2, cx + R * 0.82, cy + R * 1.2, cx + R * 0.6, cy + R * 1.8, cx + R * 1.15, cy + R * 1.05, cx + R * 0.92, cy + R * 1.05, cx + R * 1.1, cy + R * 0.7]);
    paint(c, '#ffe14d', '#7a5410', 2);
  }
  c.strokeStyle = 'rgba(160,200,255,0.8)';
  c.lineWidth = Math.max(2, v.s * 0.06);
  for (let i = 0; i < 6; i++) {
    const f = p.reduced ? i / 6 : (p.time * 1.2 + i / 6) % 1;
    const rx = cx - R * 0.8 + i * R * 0.35;
    const ry = cy + R * 0.8 + f * R * 1.3;
    c.beginPath();
    c.moveTo(rx, ry);
    c.lineTo(rx - v.s * 0.1, ry + v.s * 0.3);
    c.stroke();
  }
  c.restore();
}

/* ---------- the bosses (Expansion 2): big stand-ins, drawn in unit space (about 2 across), facing left ---------- */

type BossPose = 'idle' | 'hurt' | 'defeated';

/** Two eyes the same way for every boss: wide and cross in idle, squeezed in a hurt, spirals when beaten. */
function bossEye(c: Ctx, x: number, y: number, r: number, pose: BossPose, look: number, time: number) {
  circ(c, x, y, r);
  paint(c, '#fff', '#111', 0.05);
  if (pose === 'hurt') {
    c.beginPath();
    c.moveTo(x - r * 0.6, y - r * 0.6);
    c.lineTo(x + r * 0.6, y + r * 0.6);
    c.moveTo(x + r * 0.6, y - r * 0.6);
    c.lineTo(x - r * 0.6, y + r * 0.6);
    c.lineWidth = 0.07;
    c.strokeStyle = '#111';
    c.stroke();
  } else if (pose === 'defeated') {
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * 0.55 + time * 2;
      const rr2 = r * 0.08 + (i / 24) * r * 0.72;
      if (i === 0) c.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
      else c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
    }
    c.lineWidth = 0.04;
    c.strokeStyle = '#111';
    c.stroke();
  } else {
    circ(c, x - r * 0.25 + look * r * 0.1, y + r * 0.05, r * 0.42);
    c.fillStyle = '#111';
    c.fill();
  }
}

function bossGrumble(c: Ctx, pose: BossPose, time: number) {
  const droop = pose === 'defeated' ? 0.12 : 0;
  const puffs: Array<[number, number, number]> = [[-0.85, 0.2, 0.5], [-0.4, -0.45, 0.6], [0.2, -0.55, 0.62], [0.8, -0.1, 0.55], [0.0, 0.2, 0.7], [0.6, 0.5, 0.42], [-0.6, 0.55, 0.4]];
  const shade = pose === 'hurt' ? ['#8a93ad', '#a4adc4'] : pose === 'defeated' ? ['#8d96ab', '#a7afc2'] : ['#4a526c', '#5d6784'];
  for (const [x, y, r] of puffs) {
    circ(c, x, y + droop, r);
    c.lineWidth = 0.09;
    c.strokeStyle = '#1d2236';
    c.stroke();
  }
  for (const [x, y, r] of puffs) {
    circ(c, x, y + droop, r);
    c.fillStyle = y > 0.3 ? shade[0] : shade[1];
    c.fill();
  }
  const look = Math.sin(time * 2) * 0.5;
  for (const dx of [-0.4, 0.28]) {
    bossEye(c, dx, -0.1 + droop, 0.26, pose, look, time);
    // bushy brows (flat and worried when beaten)
    c.beginPath();
    if (pose === 'defeated') {
      c.moveTo(dx - 0.25, -0.5);
      c.lineTo(dx + 0.25, -0.42);
    } else {
      c.moveTo(dx - Math.sign(dx + 0.06) * 0.3, -0.5);
      c.lineTo(dx + Math.sign(dx + 0.06) * 0.3, -0.34);
    }
    c.lineWidth = 0.14;
    c.lineCap = 'round';
    c.strokeStyle = '#1d2236';
    c.stroke();
  }
  // mouth: a grumpy frown, a wail when hit, a wobbly line when beaten
  c.beginPath();
  if (pose === 'hurt') {
    ell(c, -0.05, 0.38, 0.28, 0.2);
    paint(c, '#2b1230', '#111', 0.04);
  } else if (pose === 'defeated') {
    c.moveTo(-0.3, 0.4 + droop);
    c.bezierCurveTo(-0.15, 0.3, 0.05, 0.5, 0.2, 0.38);
    c.lineWidth = 0.06;
    c.strokeStyle = '#111';
    c.stroke();
  } else {
    c.moveTo(-0.35, 0.48);
    c.quadraticCurveTo(-0.05, 0.28, 0.25, 0.48);
    c.lineWidth = 0.08;
    c.strokeStyle = '#111';
    c.stroke();
  }
  // rain, and a little bolt while it is grumpy
  c.strokeStyle = 'rgba(160,200,255,0.85)';
  c.lineWidth = 0.05;
  for (let i = 0; i < 6; i++) {
    const f = (time * 1.4 + i / 6) % 1;
    c.beginPath();
    c.moveTo(-0.7 + i * 0.28, 0.85 + f * 0.6);
    c.lineTo(-0.73 + i * 0.28, 1.0 + f * 0.6);
    c.stroke();
  }
  if (pose === 'idle' && Math.floor(time * 4) % 3 !== 0) {
    poly(c, [0.75, 0.6, 0.55, 1.0, 0.7, 1.0, 0.5, 1.4, 0.95, 0.9, 0.8, 0.9, 0.95, 0.6]);
    paint(c, '#ffe14d', '#7a5410', 0.03);
  }
}

function bossCrow(c: Ctx, pose: BossPose, time: number) {
  const flap = pose === 'defeated' ? 0.2 : Math.sin(time * 8) * 0.3;
  const flame = pose === 'defeated' ? 0 : 0.2 + Math.abs(Math.sin(time * 18)) * 0.25;
  // jet pack
  rr(c, 0.5, -0.1, 0.4, 0.8, 0.1);
  paint(c, '#4a5568', '#111', 0.05);
  if (flame > 0) {
    poly(c, [0.55, 0.7, 0.7, 0.7 + flame * 2, 0.85, 0.7]);
    paint(c, '#ff9f1c', '#7a3a00', 0.03);
  }
  // wing
  c.save();
  c.translate(0.1, -0.1);
  c.rotate(flap);
  poly(c, [0, 0, 0.9, -0.5, 0.75, 0.1, 0.9, 0.35, 0.3, 0.45]);
  paint(c, '#4a5568', '#111', 0.06);
  c.restore();
  // body and head
  ell(c, 0.15, 0.3, 0.7, 0.55);
  paint(c, pose === 'hurt' ? '#a9b6cc' : '#7b8aa3', '#111', 0.07);
  for (let i = 0; i < 3; i++) {
    circ(c, 0.0 + i * 0.22, 0.45, 0.05);
    c.fillStyle = '#c3cde0';
    c.fill();
  }
  circ(c, -0.45, -0.3, 0.42);
  paint(c, pose === 'hurt' ? '#a9b6cc' : '#7b8aa3', '#111', 0.07);
  poly(c, [-0.8, -0.38, -1.3, -0.2, -0.8, -0.1]);
  paint(c, '#ffb43a', '#111', 0.05);
  // the one big eye
  circ(c, -0.5, -0.38, 0.2);
  paint(c, '#fff', '#111', 0.05);
  if (pose === 'defeated') {
    c.beginPath();
    c.moveTo(-0.6, -0.48);
    c.lineTo(-0.4, -0.28);
    c.moveTo(-0.4, -0.48);
    c.lineTo(-0.6, -0.28);
    c.lineWidth = 0.06;
    c.strokeStyle = '#111';
    c.stroke();
  } else {
    circ(c, -0.54, -0.38, pose === 'hurt' ? 0.05 : 0.11);
    c.fillStyle = Math.floor(time * 6) % 2 === 0 || pose === 'idle' ? '#ff2b4a' : '#ffd0d6';
    c.fill();
  }
  // antenna with a light
  c.beginPath();
  c.moveTo(-0.4, -0.7);
  c.lineTo(-0.3, -1.0);
  c.lineWidth = 0.05;
  c.strokeStyle = '#111';
  c.stroke();
  circ(c, -0.3, -1.02, 0.07);
  c.fillStyle = pose === 'defeated' ? '#555' : '#ff2b4a';
  c.fill();
  if (pose === 'defeated') {
    // smoke puffs
    for (let i = 0; i < 3; i++) {
      const f = (time * 0.7 + i / 3) % 1;
      circ(c, -0.2 + i * 0.1, -0.9 - f * 0.7, 0.1 + f * 0.12);
      c.fillStyle = `rgba(90,90,100,${0.7 * (1 - f)})`;
      c.fill();
    }
  }
}

function bossInk(c: Ctx, pose: BossPose, time: number) {
  const squash = pose === 'hurt' ? 1.15 : pose === 'defeated' ? 1.35 : 1;
  const tall = pose === 'hurt' ? 0.82 : pose === 'defeated' ? 0.5 : 1;
  c.save();
  c.translate(0, pose === 'defeated' ? 0.4 : 0);
  c.scale(squash, tall);
  c.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * TAU;
    const r = 0.95 + Math.sin(a * 4 + time * 3) * 0.07 + Math.sin(a * 7 - time * 2) * 0.04;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.9;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  paint(c, pose === 'hurt' ? '#5a4aa8' : '#2a1f5a', '#0d0a24', 0.07);
  // drips
  for (const [dx, len] of [[-0.5, 0.35], [0.1, 0.55], [0.55, 0.3]]) {
    const l = len + Math.sin(time * 2 + dx * 5) * 0.06;
    c.beginPath();
    c.moveTo(dx - 0.1, 0.75);
    c.quadraticCurveTo(dx - 0.08, 0.75 + l, dx, 0.82 + l);
    c.quadraticCurveTo(dx + 0.08, 0.75 + l, dx + 0.1, 0.75);
    c.fillStyle = '#2a1f5a';
    c.fill();
  }
  ell(c, -0.5, -0.5, 0.2, 0.1, -0.5);
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.fill();
  // googly eyes (they roll)
  const roll = pose === 'idle' ? Math.sin(time * 3) : 0;
  for (const [dx, r] of [[-0.35, 0.3], [0.25, 0.36]]) {
    circ(c, dx, -0.15, r);
    paint(c, '#fff', '#0d0a24', 0.05);
    if (pose === 'idle') {
      circ(c, dx + roll * r * 0.35, -0.15 + Math.cos(time * 3) * r * 0.2, r * 0.42);
      c.fillStyle = '#111';
      c.fill();
    } else {
      bossEye(c, dx, -0.15, r, pose, 0, time);
    }
  }
  // grin
  c.beginPath();
  if (pose === 'defeated') {
    c.moveTo(-0.35, 0.4);
    c.quadraticCurveTo(0, 0.3, 0.35, 0.4);
    c.lineWidth = 0.06;
    c.strokeStyle = '#fff';
    c.stroke();
  } else if (pose === 'hurt') {
    ell(c, 0, 0.42, 0.2, 0.15);
    paint(c, '#0d0a24', '#fff', 0.03);
  } else {
    c.moveTo(-0.5, 0.3);
    c.quadraticCurveTo(0, 0.8, 0.55, 0.3);
    c.quadraticCurveTo(0, 0.45, -0.5, 0.3);
    paint(c, '#fff', '#0d0a24', 0.04);
  }
  c.restore();
}

function bossBaron(c: Ctx, pose: BossPose, time: number) {
  const sway = Math.sin(time * 2) * 0.05;
  const deflate = pose === 'defeated' ? 0.7 : 1;
  const squash = pose === 'hurt' ? 1.1 : 1;
  c.save();
  c.translate(0, pose === 'defeated' ? 0.25 : 0);
  // ropes and basket
  c.beginPath();
  c.moveTo(-0.3, 0.7 * deflate);
  c.lineTo(-0.35, 1.0);
  c.moveTo(0.3, 0.7 * deflate);
  c.lineTo(0.35, 1.0);
  c.lineWidth = 0.05;
  c.strokeStyle = '#5a3a1a';
  c.stroke();
  rr(c, -0.45, 0.98 + sway, 0.9, 0.5, 0.08);
  paint(c, '#a56b32', '#3a2208', 0.06);
  for (const dx of [-0.25, 0, 0.25]) {
    c.beginPath();
    c.moveTo(dx, 1.0 + sway);
    c.lineTo(dx, 1.46 + sway);
    c.lineWidth = 0.03;
    c.strokeStyle = '#3a2208';
    c.stroke();
  }
  // the balloon
  c.save();
  c.scale(squash, deflate * (2 - squash));
  ell(c, 0, -0.2, 0.98, 0.98);
  paint(c, '#e63946', '#111', 0.07);
  c.save();
  ell(c, 0, -0.2, 0.98, 0.98);
  c.clip();
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#ffd23f' : '#1d8fe0';
    c.fillRect(-0.98 + i * 0.39, -1.3, 0.2, 2.2);
  }
  c.restore();
  ell(c, 0, -0.2, 0.98, 0.98);
  c.lineWidth = 0.07;
  c.strokeStyle = '#111';
  c.stroke();
  c.restore();
  // a tiny top hat
  rr(c, -0.22, -1.5 * deflate - 0.05, 0.44, 0.36, 0.05);
  paint(c, '#222', '#000', 0.04);
  c.fillStyle = '#e63946';
  c.fillRect(-0.22, -1.2 * deflate - 0.04, 0.44, 0.07);
  // face
  const fy = -0.25;
  for (const dx of [-0.32, 0.32]) {
    if (pose === 'idle') {
      circ(c, dx, fy, 0.2);
      paint(c, '#fff', '#111', 0.05);
      circ(c, dx + 0.03, fy + 0.02, 0.09);
      c.fillStyle = '#111';
      c.fill();
    } else bossEye(c, dx, fy, 0.2, pose, 0, time);
  }
  // monocle
  circ(c, 0.32, fy, 0.27);
  c.lineWidth = 0.04;
  c.strokeStyle = '#d4a017';
  c.stroke();
  // the curly moustache (droops when beaten, flaps when hit)
  const lift = pose === 'defeated' ? 0.2 : pose === 'hurt' ? -0.1 : 0;
  c.beginPath();
  c.moveTo(0, 0.12);
  c.bezierCurveTo(-0.2, 0.02, -0.55, 0.05 + lift, -0.78, 0.3 + lift);
  c.bezierCurveTo(-0.85, 0.05 + lift, -0.55, 0.25, -0.35, 0.3);
  c.bezierCurveTo(-0.15, 0.4, 0, 0.3, 0, 0.3);
  c.bezierCurveTo(0, 0.3, 0.15, 0.4, 0.35, 0.3);
  c.bezierCurveTo(0.55, 0.25, 0.85, 0.05 + lift, 0.78, 0.3 + lift);
  c.bezierCurveTo(0.55, 0.05 + lift, 0.2, 0.02, 0, 0.12);
  paint(c, '#3a2208', '#111', 0.03);
  c.restore();
}

/** One of a boss's throws (a boss flight's 'ghost' push zones): a puff, a bolt, an ink drop or a balloon. Unit space, about 2 across. */
function bossThrow(c: Ctx, id: string, time: number, k: number) {
  const bob = Math.sin(time * 3 + k) * 0.05;
  c.translate(0, bob);
  if (id === 'boss-grumble') {
    const puffs: Array<[number, number, number]> = [[-0.4, 0.1, 0.4], [0, -0.2, 0.48], [0.4, 0.1, 0.4], [0, 0.15, 0.45]];
    for (const [x, y, r] of puffs) {
      circ(c, x, y, r);
      c.lineWidth = 0.08;
      c.strokeStyle = '#1d2236';
      c.stroke();
    }
    for (const [x, y, r] of puffs) {
      circ(c, x, y, r);
      c.fillStyle = '#6b7491';
      c.fill();
    }
    for (const dx of [-0.17, 0.17]) {
      circ(c, dx, 0.0, 0.1);
      paint(c, '#fff', '#111', 0.03);
    }
    c.beginPath();
    c.moveTo(-0.28, -0.14);
    c.lineTo(-0.06, -0.06);
    c.moveTo(0.28, -0.14);
    c.lineTo(0.06, -0.06);
    c.lineWidth = 0.07;
    c.strokeStyle = '#111';
    c.stroke();
  } else if (id === 'boss-crow') {
    poly(c, [0.2, -0.9, -0.35, 0.05, -0.02, 0.05, -0.25, 0.9, 0.4, -0.1, 0.05, -0.1, 0.35, -0.9]);
    paint(c, '#ffe14d', '#7a5410', 0.05);
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + i * 2.1;
      star(c, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.1, 4, 0.4);
      paint(c, '#fff6b0');
    }
  } else if (id === 'boss-ink') {
    c.beginPath();
    c.moveTo(0, -0.85);
    c.bezierCurveTo(0.2, -0.4, 0.6, -0.1, 0.6, 0.25);
    c.bezierCurveTo(0.6, 0.65, 0.3, 0.85, 0, 0.85);
    c.bezierCurveTo(-0.3, 0.85, -0.6, 0.65, -0.6, 0.25);
    c.bezierCurveTo(-0.6, -0.1, -0.2, -0.4, 0, -0.85);
    paint(c, '#2a1f5a', '#0d0a24', 0.06);
    ell(c, -0.22, 0.25, 0.1, 0.2, 0.4);
    c.fillStyle = 'rgba(255,255,255,0.4)';
    c.fill();
    for (const dx of [-0.15, 0.17]) {
      circ(c, dx, 0.35, 0.09);
      paint(c, '#fff', '#0d0a24', 0.03);
      circ(c, dx + 0.02, 0.36, 0.04);
      c.fillStyle = '#111';
      c.fill();
    }
  } else {
    c.beginPath();
    c.moveTo(0, 0.75);
    c.bezierCurveTo(-0.1, 0.95, 0.1, 1.05, 0, 1.2);
    c.lineWidth = 0.03;
    c.strokeStyle = '#5a3a1a';
    c.stroke();
    ell(c, 0, -0.1, 0.6, 0.72);
    paint(c, k % 2 ? '#1d8fe0' : '#e63946', '#111', 0.06);
    ell(c, -0.2, -0.3, 0.12, 0.22, 0.4);
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.fill();
    poly(c, [-0.1, 0.62, 0.1, 0.62, 0, 0.78]);
    paint(c, k % 2 ? '#1d8fe0' : '#e63946', '#111', 0.04);
  }
}

/**
 * The boss, big on the right ahead of the bird. `hurtAge` is the seconds since its last hit (a big number: none yet);
 * `hits` is how many hits so far, `win` the hits it takes to beat it. A painted picture (boss-<id>-idle/hurt/defeated) replaces the stand-in.
 */
function drawBoss(p: P, id: string, hits: number, hurtAge: number, win: number) {
  const { c, v } = p;
  const beaten = hits >= win && hurtAge > 0.9;
  const hurt = hurtAge < 0.9 && hits > 0;
  const pose: BossPose = beaten ? 'defeated' : hurt ? 'hurt' : 'idle';
  const R = Math.min(v.s * 1.8, v.w * 0.17);
  const bob = p.reduced ? 0 : Math.sin(p.time * 1.6) * v.s * 0.18;
  const shake = hurt && !p.reduced ? Math.sin(hurtAge * 60) * v.s * 0.12 * (1 - hurtAge / 0.9) : 0;
  const cx = v.w - R * 1.15 + shake;
  const cy = sy(v, SKY * 0.55) + bob + (beaten && !p.reduced ? Math.min(1, (hurtAge - 0.9) * 0.5) * v.s * 0.5 : 0);
  c.save();
  // a white flash when it is hit
  if (hurt) {
    c.globalAlpha = Math.max(0, 0.55 * (1 - hurtAge / 0.5));
    circ(c, cx, cy, R * 1.5);
    c.fillStyle = '#ffffff';
    c.fill();
    c.globalAlpha = 1;
  }
  const img = picture(bossArt(id, pose));
  if (img) blit(c, img, cx, cy, R * 2.4);
  else {
    c.translate(cx, cy);
    c.scale(R, R);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (id === 'boss-grumble') bossGrumble(c, pose, p.time);
    else if (id === 'boss-crow') bossCrow(c, pose, p.time);
    else if (id === 'boss-ink') bossInk(c, pose, p.time);
    else bossBaron(c, pose, p.time);
  }
  c.restore();
  // a burst of stars over a fresh hit
  if (hurt && !p.reduced) {
    c.save();
    c.fillStyle = '#ffd23f';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + hurtAge * 4;
      star(c, cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 0.8 - R * 0.2, R * 0.14, 5, 0.5);
      c.fill();
    }
    c.restore();
  }
}

function drawPerch(p: P, x: number, y: number, passed: boolean) {
  const { c, v } = p;
  const px = sx(v, x);
  const top = sy(v, y - BIRD_HALF - 0.04);
  const post = v.s * 0.22;
  c.fillStyle = '#8a5a30';
  c.fillRect(px - post / 2, top, post, sy(v, 0) - top);
  c.strokeStyle = '#3d2412';
  c.lineWidth = 2;
  c.strokeRect(px - post / 2, top, post, sy(v, 0) - top);
  rr(c, px - v.s * 0.65, top - v.s * 0.04, v.s * 1.3, v.s * 0.2, v.s * 0.08);
  paint(c, '#c88a55', '#3d2412', 2);
  const img = picture(uiArt('perch'));
  if (img) {
    // the painted check post stands beside the bird, a green tick on it once you have been
    const cx = px + v.s * 0.95;
    const w = v.s * 1.3;
    const h = (w * img.naturalHeight) / img.naturalWidth;
    c.drawImage(img, cx - w / 2, top - h * 0.62, w, h);
    if (passed) {
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(3, v.s * 0.1);
      c.lineCap = 'round';
      const ty = top - h * 0.62 + h * 0.43;
      c.beginPath();
      c.moveTo(cx - w * 0.14, ty);
      c.lineTo(cx - w * 0.03, ty + w * 0.11);
      c.lineTo(cx + w * 0.16, ty - w * 0.12);
      c.stroke();
    }
    return;
  }
  // a small flag: a tick when you have been
  c.strokeStyle = '#3d2412';
  c.beginPath();
  c.moveTo(px + v.s * 0.55, top);
  c.lineTo(px + v.s * 0.55, top - v.s * 1.0);
  c.stroke();
  poly(c, [px + v.s * 0.55, top - v.s * 1.0, px + v.s * 1.15, top - v.s * 0.8, px + v.s * 0.55, top - v.s * 0.6]);
  paint(c, passed ? '#32c36c' : '#ffd23f', '#3d2412', 2);
}

function drawNest(p: P, x: number) {
  const { c, v } = p;
  const px = sx(v, x);
  const g = sy(v, 0);
  c.fillStyle = '#6a4a2a';
  c.fillRect(px - v.s * 0.15, g - v.s * 5.5, v.s * 0.3, v.s * 5.5);
  // a chequered flag
  const fx = px + v.s * 0.15;
  const fy = g - v.s * 5.5;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
    c.fillStyle = (a + b) % 2 ? '#222' : '#fff';
    c.fillRect(fx + a * v.s * 0.32, fy + b * v.s * 0.32, v.s * 0.32, v.s * 0.32);
  }
  const img = picture(uiArt('nest'));
  if (img) {
    blit(c, img, px, g - v.s * 0.55, v.s * 3.0);
    return;
  }
  c.beginPath();
  c.ellipse(px, g - v.s * 0.2, v.s * 1.3, v.s * 0.55, 0, 0, Math.PI);
  paint(c, '#b88a4a', '#5a3a14', 2.5);
  for (const dx of [-0.5, 0, 0.5]) {
    ell(c, px + dx * v.s, g - v.s * 0.55, v.s * 0.2, v.s * 0.27);
    paint(c, '#f4f0e0', '#5a3a14', 2);
  }
}

/** A pickup to grab: James's painting, or a drawn present, Matariki star or Easter egg (by world). */
function drawPresent(p: P, x: number, y: number) {
  const { c, v } = p;
  if (p.n === 22) {
    const img = picture(extraArt('star-pickup'));
    if (img) return blit(c, img, x, y, v.s * 1.1);
    const r = v.s * 0.42;
    const halo = c.createRadialGradient(x, y, 0, x, y, r * 1.8);
    halo.addColorStop(0, 'rgba(255,240,170,0.6)');
    halo.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = halo;
    circ(c, x, y, r * 1.8);
    c.fill();
    star(c, x, y, r, 5, 0.45);
    paint(c, '#ffe45e', '#a8741a', Math.max(2, v.s * 0.05));
    return;
  }
  if (p.n === 23) {
    const img = picture(extraArt('egg-pickup'));
    if (img) return blit(c, img, x, y, v.s * 1.1);
    const w = v.s * 0.34;
    const h = v.s * 0.46;
    ell(c, x, y, w, h);
    paint(c, ['#ffb3d9', '#bde7ff', '#fff4b0', '#c9f0c0'][Math.abs(Math.round(x / 97)) % 4], '#6b3a1e', Math.max(2, v.s * 0.05));
    c.save();
    ell(c, x, y, w, h);
    c.clip();
    c.beginPath();
    c.moveTo(x - w, y);
    for (let i = 1; i <= 6; i++) c.lineTo(x - w + (i * w) / 3, y + (i % 2 ? v.s * 0.1 : -v.s * 0.05));
    c.lineWidth = Math.max(3, v.s * 0.09);
    c.strokeStyle = 'rgba(255,255,255,0.85)';
    c.stroke();
    c.restore();
    return;
  }
  const img = picture(kidsArt('present')) ?? picture(extraArt('present'));
  if (img) {
    blit(c, img, x, y, v.s * 1.1);
    return;
  }
  const s = v.s * 0.75;
  c.fillStyle = '#d7263d';
  rr(c, x - s / 2, y - s / 2, s, s, 4);
  paint(c, '#d7263d', '#5a1414', 2);
  c.fillStyle = '#ffd166';
  c.fillRect(x - s * 0.09, y - s / 2, s * 0.18, s);
  c.fillRect(x - s / 2, y - s * 0.09, s, s * 0.18);
  ell(c, x - s * 0.18, y - s * 0.58, s * 0.2, s * 0.12, -0.4);
  paint(c, '#ffd166', '#a8741a', 1.5);
  ell(c, x + s * 0.18, y - s * 0.58, s * 0.2, s * 0.12, 0.4);
  paint(c, '#ffd166', '#a8741a', 1.5);
}

/** Sky Dash Christmas: falling snow, and a warm pulse round the edges on each beat (none with reduced motion). */
function drawBeat(p: P, beat: number) {
  const { c, v } = p;
  if (!p.reduced) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 40; i++) {
      const x = ((i * 97.3 + p.time * (14 + (i % 5) * 6)) % (v.w + 40)) - 20;
      const y = ((i * 53.7 + p.time * (30 + (i % 7) * 9)) % (v.h + 20)) - 10;
      c.beginPath();
      c.arc(v.w - x, y, 1.5 + (i % 3), 0, TAU);
      c.fill();
    }
  }
  if (beat <= 0 || p.reduced) return;
  const g = c.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * 0.3, v.w / 2, v.h / 2, Math.max(v.w, v.h) * 0.75);
  g.addColorStop(0, 'rgba(255,214,102,0)');
  g.addColorStop(1, `rgba(215,38,61,${0.35 * beat})`);
  c.fillStyle = g;
  c.fillRect(0, 0, v.w, v.h);
}

/* ---------- the scene ---------- */

export function drawScene(c: Ctx, o: SceneOpts): View {
  const { course, state: st } = o;
  const n = o.world ?? course.def.n;
  const world = worldOf(n);
  const view = makeView(st, o.w, o.h);
  const p: P = { c, v: view, n, time: o.time, reduced: o.reduced, st, smashed: o.smashed, boss: course.def.boss ? course.def.id : undefined };
  const v = view;
  c.save();
  if (o.shake > 0) c.translate((Math.random() - 0.5) * o.shake, (Math.random() - 0.5) * o.shake);

  // sky
  const sky = c.createLinearGradient(0, 0, 0, v.h);
  sky.addColorStop(0, world.skyTop);
  sky.addColorStop(1, world.skyBot);
  c.fillStyle = sky;
  c.fillRect(-20, -20, v.w + 40, v.h + 40);
  const backImg = picture(worldArt(n, 'back'));
  const midImg = picture(worldArt(n, 'mid'));
  if (backImg) tile(c, backImg, v, o.reduced ? 0 : view.camX * v.s * 0.15);
  else back(p);
  extras(p);
  if (midImg) tileOnGround(c, midImg, v, o.reduced ? 0 : view.camX * v.s * 0.4, sy(v, 0));
  else mid(p);
  // calm the back layers so the walls stand out
  c.fillStyle = n === 9 || n === 10 || n === 6 || n === 15 || n === 22 || n === 25 ? 'rgba(10,10,40,0.12)' : 'rgba(255,255,255,0.14)';
  c.fillRect(-20, -20, v.w + 40, v.h + 40);

  // ground
  const gy = sy(v, 0);
  c.fillStyle = world.ground;
  c.fillRect(-20, gy, v.w + 40, v.h);
  if (n === 4) {
    const t = v.s * 0.9;
    const off = (view.camX * v.s) % (t * 2);
    for (let x = -off - t * 2; x < v.w; x += t) {
      c.fillStyle = Math.round((x + off) / t) % 2 ? '#2b2b2b' : '#f3ead0';
      c.fillRect(x, gy, t, v.h);
    }
  }
  c.fillStyle = world.groundTop;
  c.fillRect(-20, gy, v.w + 40, Math.max(4, v.s * 0.14));
  if (n === 19 || n === 20) {
    // pixel blocks / brick studs along the ground
    const t = v.s * 0.5;
    const off = (view.camX * v.s) % (t * 2);
    c.fillStyle = n === 19 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.3)';
    for (let x = -off - t * 2; x < v.w; x += t * 2) {
      if (n === 19) c.fillRect(x, gy + t, t, t);
      else {
        circ(c, x + t * 0.5, gy + t * 0.5, t * 0.28);
        c.fill();
      }
    }
  }

  // the boss hangs in the sky on the right, behind the walls and its throws
  if (p.boss) drawBoss(p, p.boss, o.bossHits ?? 0, o.bossHurt ?? 99, BOSS_HITS);

  // zones sit behind the walls
  course.zones.forEach((z, i) => drawZone(p, z, st.t, i));
  course.springs?.forEach((sp, i) => drawSpring(p, sp.x0, sp.x1, i));

  const fog = course.def.features.includes('fog');
  const drawPerches = () => {
    course.perches.forEach((pe, i) => {
      if (sx(v, pe.x) > -80 && sx(v, pe.x) < v.w + 80) drawPerch(p, pe.x, pe.y, st.perches > i);
    });
    if (sx(v, course.nestX) < v.w + 100) drawNest(p, course.nestX);
  };
  if (!fog) drawPerches();

  // guide path for the first go
  if (o.ghostPath && st.mode !== 'done') {
    const pts = course.walls.slice(0, 3).filter((w) => w.x + WALL_WIDTH / 2 > st.x).map((w) => [w.x + WALL_WIDTH / 2, w.gaps[0].y] as const);
    if (pts.length) {
      c.save();
      c.setLineDash([v.s * 0.18, v.s * 0.3]);
      c.lineCap = 'round';
      c.lineWidth = Math.max(3, v.s * 0.1);
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.beginPath();
      c.moveTo(sx(v, Math.max(st.x, START_X)), sy(v, st.x <= START_X + 0.01 ? START_Y : st.y));
      let px = sx(v, st.x);
      let py = sy(v, st.y);
      for (const [wx, wy] of pts) {
        const nx = sx(v, wx);
        const ny = sy(v, wy);
        c.bezierCurveTo(px + (nx - px) * 0.5, py, px + (nx - px) * 0.5, ny, nx, ny);
        px = nx;
        py = ny;
      }
      c.stroke();
      c.restore();
    }
  }

  // walls
  for (const wall of course.walls) {
    const x = sx(v, wall.x);
    if (x > v.w + 40 || x + WALL_WIDTH * v.s < -40) continue;
    // in fog, walls further than about 6 units ahead are hidden, and fade in from there
    const clear = fog ? Math.max(0, Math.min(1, (FOG_FAR - (wall.x - st.x)) / (FOG_FAR - FOG_NEAR))) : 1;
    if (clear <= 0.02) continue;
    c.globalAlpha = clear;
    drawWall(p, wall, st.t);
    if (wall.answer !== undefined && !o.smashed?.has(wall.i)) drawGapMarks(p, wall, o.labels ? o.labels[wall.answer] : null, st.t);
    c.globalAlpha = 1;
  }

  if (fog) {
    // the mist thickens ahead of the bird; perches, the nest and the bird are drawn over it
    const fx0 = sx(v, st.x + FOG_NEAR - 1);
    const fx1 = sx(v, st.x + FOG_FAR);
    const mist = c.createLinearGradient(fx0, 0, fx1, 0);
    mist.addColorStop(0, 'rgba(205,215,220,0)');
    mist.addColorStop(1, 'rgba(205,215,220,0.88)');
    c.fillStyle = mist;
    c.fillRect(fx0, 0, v.w - fx0 + 20, sy(v, -GROUND));
    c.fillStyle = 'rgba(205,215,220,0.88)';
    c.fillRect(fx1, 0, v.w - fx1 + 20, sy(v, -GROUND));
    if (!o.reduced) {
      c.fillStyle = 'rgba(235,240,243,0.35)';
      for (let i = 0; i < 5; i++) {
        const mx = fx0 + ((i * 0.23 + o.time * 0.02) % 1) * (v.w - fx0);
        ell(c, mx, sy(v, 1 + rnd(i, 3) * 6), v.s * 1.6, v.s * 0.4);
        c.fill();
      }
    }
    drawPerches();
    // fireflies hover in the middle of the next opening
    const next = course.walls[st.nextWall];
    if (next && st.mode !== 'done' && next.x - st.x < 14) {
      const mx = sx(v, next.x) + (WALL_WIDTH * v.s) / 2;
      wallGaps(next, st.t, st).forEach((g, gi) => {
        for (let k = 0; k < 4; k++) {
          const a = (o.reduced ? 0 : o.time * (0.7 + k * 0.15)) + k * 1.7 + gi;
          const r = v.s * (0.35 + 0.25 * rnd(k, gi + 5));
          drawFirefly(p, mx + Math.cos(a) * r, sy(v, g.y) + Math.sin(a * 1.3) * r * 0.7, k + gi * 4);
        }
      });
    }
  }

  // portals and keys (World 2) hover in front of the walls
  course.portals?.forEach((po) => {
    const px = sx(v, po.x);
    if (px > -60 && px < v.w + 60) drawPortal(p, px, po.y, po.toY, po.i, !!st.ported?.[po.i]);
  });
  course.keys?.forEach((key) => {
    if (st.keys?.[key.i]) return;
    const px = sx(v, key.x);
    if (px < -60 || px > v.w + 60) return;
    drawKey(p, px, sy(v, key.y + (p.reduced ? 0 : Math.sin(p.time * 2.4 + key.i) * 0.1)));
  });

  // presents still to grab (Christmas Coast)
  course.presents.forEach((gift) => {
    if (st.got?.[gift.i]) return;
    const px = sx(v, gift.x);
    if (px < -60 || px > v.w + 60) return;
    drawPresent(p, px, sy(v, gift.y + (p.reduced ? 0 : Math.sin(p.time * 3 + gift.i) * 0.08)));
  });

  // ceiling
  c.fillStyle = world.skyTop;
  c.fillRect(-20, -20, v.w + 40, sy(v, SKY) + 20);
  c.fillStyle = world.ink;
  c.globalAlpha = 0.5;
  c.fillRect(-20, sy(v, SKY) - 2, v.w + 40, 3);
  c.globalAlpha = 1;

  // the storm cloud chasing (Mystery Woods)
  if (course.def.features.includes('chase')) drawStorm(p, o.chase ?? 0, sx(v, st.x), sy(v, st.y));

  // trail, then the flyer
  if (o.trail) drawTrail(c, o.trail, o.particles, (x) => sx(v, x), (y) => sy(v, y), v.s, o.time);
  const bx = sx(v, st.x);
  const by = sy(v, st.y);
  const size = BIRD_SIZE * v.s * BIRD_LOOK;
  c.save();
  c.translate(bx, by);
  c.rotate(Math.max(-0.5, Math.min(0.6, -st.vy * 0.06)) * (st.mode === 'hover' ? 0 : 1));
  drawFlyer(c, o.flyer, 0, 0, size, o.pose, o.shiny, o.reduced ? 0 : o.time);
  c.restore();
  if (o.beat !== undefined) drawBeat(p, o.beat);
  c.restore();
  return view;
}

/** The middle layer: the same scale as the back picture (768 rows = the screen), its bottom on the ground line. */
function tileOnGround(c: Ctx, img: HTMLImageElement, v: View, off: number, ground: number) {
  // Kept low and soft (at most a quarter of the sky) so it never looks like a wall.
  const h = Math.min(img.naturalHeight * (v.h / 768), ground * 0.28);
  const w = img.naturalWidth * (h / img.naturalHeight);
  c.save();
  c.globalAlpha = 0.75;
  for (let x = -(off % w) - w; x < v.w; x += w) c.drawImage(img, x, ground - h, w + 1, h);
  c.restore();
}

function tile(c: Ctx, img: HTMLImageElement, v: View, off: number) {
  const w = img.naturalWidth * (v.h / img.naturalHeight);
  for (let x = -(off % w) - w; x < v.w; x += w) c.drawImage(img, x, 0, w + 1, v.h);
}

/** The numbers (or arrows) in an answer wall's gaps. */
function drawGapMarks(p: P, wall: Wall, labels: readonly (number | string)[] | null, t: number) {
  const { c, v } = p;
  const gaps = wallGaps(wall, t, p.st);
  const x = sx(v, wall.x);
  const w = WALL_WIDTH * v.s;
  gaps.forEach((g, i) => {
    const cy = sy(v, g.y);
    if (labels) {
      const text = String(labels[i] ?? '');
      const fs = Math.max(15, Math.min(v.s * 0.62, 44));
      c.font = `900 ${fs}px system-ui, "Segoe UI", sans-serif`;
      const bw = Math.max(w * 0.98, c.measureText(text).width + fs * 0.7);
      const disc = picture(uiArt('badge')) ?? picture(uiArt('sign'));
      if (disc) blit(c, disc, x + w / 2, cy, Math.max(bw, fs * 1.9));
      else {
        rr(c, x + w / 2 - bw / 2, cy - fs * 0.7, bw, fs * 1.4, fs * 0.5);
        paint(c, '#fffbe6', '#1a1a2a', Math.max(2, fs * 0.09));
      }
      c.fillStyle = '#1a1a2a';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, x + w / 2, cy + fs * 0.04);
    } else {
      const a = Math.min(w * 0.4, v.s * 0.45);
      poly(c, [x + w / 2 - a, cy - a * 0.5, x + w / 2, cy - a * 0.5, x + w / 2, cy - a, x + w / 2 + a, cy, x + w / 2, cy + a, x + w / 2, cy + a * 0.5, x + w / 2 - a, cy + a * 0.5]);
      paint(c, '#fffbe6', '#1a1a2a', 2.5);
    }
  });
}

/* ---------- flyers ---------- */

function eyeDot(c: Ctx, x: number, y: number, r: number, look = 0.25) {
  circ(c, x, y, r);
  paint(c, '#fff', '#222', 0.045);
  circ(c, x + r * look, y, r * 0.5);
  c.fillStyle = '#111';
  c.fill();
}

function wingAngle(pose: FlyerPose, time: number) {
  if (pose === 'up') return -0.9 + Math.sin(time * 18) * 0.25;
  if (pose === 'dizzy') return 0.5;
  if (pose === 'perched') return 0.35;
  return Math.sin(time * 9) * 0.45;
}

function fantail(c: Ctx, rainbow: boolean, pose: FlyerPose, time: number, silver = false) {
  const cols = silver ? ['#aeb6c2', '#e8ecf1', '#aeb6c2', '#e8ecf1', '#aeb6c2'] : rainbow ? ['#ef476f', '#f78c2a', '#ffd166', '#06d6a0', '#118ab2'] : ['#3b3a4a', '#55546a', '#3b3a4a', '#55546a', '#3b3a4a'];
  const spread = pose === 'up' ? 0.34 : 0.26;
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + (k - 2) * spread;
    ell(c, -0.3 + Math.cos(a) * 0.4, 0.1 + Math.sin(a) * 0.4, 0.42, 0.13, a);
    paint(c, cols[k], '#222', 0.045);
    if (!rainbow) {
      ell(c, -0.3 + Math.cos(a) * 0.72, 0.1 + Math.sin(a) * 0.72, 0.1, 0.09, a);
      c.fillStyle = '#fff';
      c.fill();
    }
  }
  ell(c, 0.05, 0.1, 0.52, 0.38);
  paint(c, silver ? '#cfd5dd' : rainbow ? '#ffd166' : '#6b5a4a', '#222', 0.06);
  ell(c, 0.18, 0.24, 0.34, 0.17);
  paint(c, '#f6e7c8');
  circ(c, 0.5, -0.14, 0.27);
  paint(c, silver ? '#9aa3b0' : rainbow ? '#06d6a0' : '#4a4036', '#222', 0.06);
  c.beginPath();
  c.arc(0.46, -0.3, 0.2, Math.PI * 1.05, Math.PI * 1.65);
  c.lineWidth = 0.07;
  c.strokeStyle = '#fff';
  c.stroke();
  poly(c, [0.72, -0.2, 0.98, -0.1, 0.72, -0.04]);
  paint(c, '#ff9f1c', '#222', 0.04);
  eyeDot(c, 0.56, -0.17, 0.09);
  c.save();
  c.translate(-0.05, 0.02);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.15, 0, 0.38, 0.17);
  paint(c, silver ? '#f4f7fa' : rainbow ? '#ef476f' : '#8a7868', '#222', 0.05);
  c.restore();
  if (silver) {
    // a tiny clapperboard tucked under the wing, and a twinkle
    c.save();
    c.translate(0.18, 0.36);
    c.rotate(-0.2);
    c.fillStyle = '#1a1a1a';
    c.fillRect(-0.16, -0.1, 0.32, 0.22);
    c.fillStyle = '#fff';
    for (let k = 0; k < 3; k++) c.fillRect(-0.15 + k * 0.11, -0.1, 0.05, 0.07);
    c.restore();
    c.fillStyle = '#fff';
    star(c, 0.78, -0.5, 0.14, 4, 0.3);
    c.fill();
  }
}

/** Century Club's Ladder Lark: a golden lark with a little ladder for a tail. Looks only; the hit box is the same square. */
function ladderLark(c: Ctx, pose: FlyerPose, time: number) {
  // tail: two rails and three rungs
  c.save();
  c.translate(-0.62, 0.12);
  c.rotate(pose === 'up' ? -0.25 : 0.1);
  for (const y of [-0.16, 0.16]) {
    c.beginPath();
    c.moveTo(0.25, y);
    c.lineTo(-0.5, y * 1.5);
    c.lineWidth = 0.07;
    c.strokeStyle = '#8a5a14';
    c.stroke();
  }
  ['#ef476f', '#ffd166', '#06d6a0'].forEach((col, i) => {
    const x = 0.12 - i * 0.2;
    c.beginPath();
    c.moveTo(x, -0.16 - i * 0.03);
    c.lineTo(x, 0.16 + i * 0.03);
    c.lineWidth = 0.08;
    c.strokeStyle = col;
    c.stroke();
  });
  c.restore();
  ell(c, 0.05, 0.1, 0.52, 0.38);
  paint(c, '#ffc531', '#222', 0.06);
  ell(c, 0.18, 0.24, 0.34, 0.17);
  paint(c, '#fff3c4');
  circ(c, 0.5, -0.14, 0.27);
  paint(c, '#ffd75e', '#222', 0.06);
  // a little crest
  poly(c, [0.4, -0.38, 0.38, -0.62, 0.52, -0.42]);
  paint(c, '#ef476f', '#222', 0.04);
  poly(c, [0.72, -0.2, 0.98, -0.1, 0.72, -0.04]);
  paint(c, '#ff9f1c', '#222', 0.04);
  eyeDot(c, 0.56, -0.17, 0.09);
  c.save();
  c.translate(-0.05, 0.02);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.15, 0, 0.38, 0.17);
  paint(c, '#e8a317', '#222', 0.05);
  c.restore();
}

function puppyPlane(c: Ctx, pose: FlyerPose, time: number) {
  poly(c, [-0.95, -0.15, 0.95, 0.15, -0.55, 0.5]);
  paint(c, '#ffffff', '#445', 0.05);
  poly(c, [-0.95, -0.15, 0.95, 0.15, -0.3, 0.12]);
  paint(c, '#dfe8f5', '#445', 0.04);
  ell(c, -0.2, -0.05, 0.3, 0.25);
  paint(c, '#d9a066', '#222', 0.05);
  const flop = Math.sin(time * 9) * 0.1 + (pose === 'up' ? -0.3 : 0);
  ell(c, 0.02, -0.6, 0.13, 0.26, 0.3 + flop);
  paint(c, '#8a5a2e', '#222', 0.045);
  circ(c, 0.15, -0.38, 0.3);
  paint(c, '#d9a066', '#222', 0.05);
  ell(c, 0.4, -0.3, 0.2, 0.15);
  paint(c, '#f1d3a8', '#222', 0.04);
  circ(c, 0.55, -0.35, 0.06);
  c.fillStyle = '#111';
  c.fill();
  eyeDot(c, 0.24, -0.5, 0.075);
  ell(c, 0.4, -0.16, 0.07, 0.06);
  c.fillStyle = '#ff6f91';
  c.fill();
}

function rocketCarrot(c: Ctx, pose: FlyerPose, time: number) {
  for (let k = -1; k <= 1; k++) {
    ell(c, -0.85, 0.1 + k * 0.17, 0.2, 0.08, k * 0.45 + Math.sin(time * 10 + k) * 0.1);
    paint(c, '#3fae49', '#222', 0.04);
  }
  poly(c, [-0.7, -0.2, 0.95, 0.15, -0.7, 0.45]);
  paint(c, '#f28c28', '#222', 0.06);
  c.strokeStyle = '#c45f12';
  c.lineWidth = 0.05;
  for (const x of [-0.3, 0.1, 0.5]) {
    c.beginPath();
    c.moveTo(x, 0.12 + (x + 0.7) * 0.02);
    c.lineTo(x + 0.1, 0.28);
    c.stroke();
  }
  // the rabbit
  for (const dx of [-0.08, 0.1]) {
    ell(c, -0.05 + dx, -0.78, 0.07, 0.22, dx * 1.5);
    paint(c, '#f1ece6', '#222', 0.04);
  }
  circ(c, 0, -0.42, 0.26);
  paint(c, '#f1ece6', '#222', 0.05);
  eyeDot(c, 0.1, -0.46, 0.07);
  circ(c, 0.22, -0.38, 0.045);
  c.fillStyle = '#ff6f91';
  c.fill();
  ell(c, -0.12, -0.05, 0.22, 0.14);
  paint(c, '#f1ece6', '#222', 0.045);
  void pose;
}

function bathtub(c: Ctx, pose: FlyerPose, time: number) {
  const bob = Math.sin(time * 6) * 0.03;
  // fish in goggles
  ell(c, 0.05, -0.32 + bob, 0.3, 0.2);
  paint(c, '#ff8c42', '#222', 0.05);
  poly(c, [-0.2, -0.32 + bob, -0.45, -0.5 + bob, -0.45, -0.14 + bob]);
  paint(c, '#ff8c42', '#222', 0.045);
  circ(c, 0.15, -0.36 + bob, 0.1);
  paint(c, '#bfefff', '#2b6a8a', 0.05);
  circ(c, 0.15, -0.36 + bob, 0.04);
  c.fillStyle = '#111';
  c.fill();
  // bubbles
  for (let i = 0; i < 3; i++) {
    circ(c, -0.5 + i * 0.5, -0.72 + Math.sin(time * 4 + i) * 0.04, 0.1 - i * 0.015);
    paint(c, 'rgba(220,245,255,0.8)', '#5aa7c9', 0.03);
  }
  // the tub
  c.beginPath();
  c.moveTo(-0.85, -0.05);
  c.lineTo(0.85, -0.05);
  c.lineTo(0.7, 0.45);
  c.quadraticCurveTo(0.65, 0.6, 0.5, 0.6);
  c.lineTo(-0.5, 0.6);
  c.quadraticCurveTo(-0.65, 0.6, -0.7, 0.45);
  c.closePath();
  paint(c, '#f4f7fb', '#334', 0.06);
  rr(c, -0.92, -0.12, 1.84, 0.16, 0.08);
  paint(c, '#ffffff', '#334', 0.05);
  for (const x of [-0.55, 0.55]) {
    circ(c, x, 0.68, 0.1);
    paint(c, '#ffd23f', '#334', 0.04);
  }
  void pose;
}

function mouseTrap(c: Ctx, pose: FlyerPose, time: number) {
  rr(c, -0.85, 0.12, 1.7, 0.5, 0.08);
  paint(c, '#d9a35c', '#4a2c10', 0.06);
  c.strokeStyle = '#a8742f';
  c.lineWidth = 0.04;
  for (const x of [-0.45, 0, 0.45]) {
    c.beginPath();
    c.moveTo(x, 0.16);
    c.lineTo(x, 0.58);
    c.stroke();
  }
  c.strokeStyle = '#9aa4ad';
  c.lineWidth = 0.07;
  c.beginPath();
  c.moveTo(-0.65, 0.4);
  c.lineTo(-0.65, 0.05);
  c.lineTo(0.5, 0.05);
  c.lineTo(0.5, 0.4);
  c.stroke();
  // tail
  c.strokeStyle = '#ff9fb0';
  c.lineWidth = 0.06;
  c.beginPath();
  c.moveTo(-0.45, -0.05);
  c.quadraticCurveTo(-0.85, -0.2 + Math.sin(time * 8) * 0.1, -0.9, -0.55);
  c.stroke();
  ell(c, -0.1, -0.18, 0.45, 0.3);
  paint(c, '#9aa2ad', '#222', 0.06);
  circ(c, 0.35, -0.3, 0.26);
  paint(c, '#9aa2ad', '#222', 0.06);
  for (const dx of [-0.05, 0.2]) {
    circ(c, 0.15 + dx, -0.58, 0.14);
    paint(c, '#ffb3c1', '#222', 0.045);
  }
  circ(c, 0.58, -0.28, 0.06);
  c.fillStyle = '#ff6f91';
  c.fill();
  eyeDot(c, 0.42, -0.36, 0.075);
  void pose;
}

function donutCruiser(c: Ctx, pose: FlyerPose, time: number) {
  c.beginPath();
  c.arc(0, 0.22, 0.74, 0, TAU);
  c.moveTo(0.24, 0.22);
  c.arc(0, 0.22, 0.24, 0, TAU, true);
  c.fillStyle = '#ff8fb8';
  c.fill('evenodd');
  c.lineWidth = 0.06;
  c.strokeStyle = '#7a3350';
  c.stroke();
  circ(c, 0, 0.22, 0.24);
  c.lineWidth = 0.045;
  c.stroke();
  const cols = ['#fff', '#ffe45e', '#5ec8ff', '#7be37b', '#b88bff'];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const r = 0.4 + (i % 3) * 0.12;
    c.save();
    c.translate(Math.cos(a) * r, 0.22 + Math.sin(a) * r);
    c.rotate(i);
    c.fillStyle = cols[i % 5];
    c.fillRect(-0.07, -0.025, 0.14, 0.05);
    c.restore();
  }
  // a cheerful man in a blue cap
  ell(c, 0, -0.38, 0.2, 0.24);
  paint(c, '#2f80ed', '#222', 0.045);
  circ(c, 0.02, -0.7, 0.2);
  paint(c, '#f1c9a0', '#222', 0.05);
  c.beginPath();
  c.arc(0.02, -0.74, 0.21, Math.PI, 0);
  paint(c, '#1f6fd0', '#222', 0.05);
  rr(c, 0.1, -0.78, 0.26, 0.07, 0.03);
  paint(c, '#1f6fd0', '#222', 0.04);
  eyeDot(c, 0.08, -0.66, 0.05);
  c.beginPath();
  c.arc(0.05, -0.62, 0.08, 0.2, Math.PI - 0.2);
  c.lineWidth = 0.035;
  c.strokeStyle = '#222';
  c.stroke();
  void pose;
  void time;
}

function miniVan(c: Ctx, pose: FlyerPose, time: number) {
  const flap = Math.sin(time * 14) * 0.25 + (pose === 'up' ? -0.4 : 0);
  for (const dx of [-0.25, 0.1]) {
    c.save();
    c.translate(dx, -0.2);
    c.rotate(-0.5 + flap);
    ell(c, 0, -0.28, 0.14, 0.34);
    paint(c, '#fff4d6', '#222', 0.045);
    c.restore();
  }
  rr(c, -0.9, -0.2, 1.8, 0.72, 0.18);
  paint(c, '#f28c38', '#222', 0.06);
  rr(c, -0.65, -0.22, 1.15, 0.28, 0.12);
  paint(c, '#fff4d6', '#222', 0.04);
  rr(c, -0.55, -0.15, 0.45, 0.2, 0.05);
  paint(c, '#bfe6ff', '#222', 0.035);
  rr(c, 0.0, -0.15, 0.42, 0.2, 0.05);
  paint(c, '#bfe6ff', '#222', 0.035);
  circ(c, 0.82, 0.18, 0.07);
  paint(c, '#ffe45e', '#222', 0.03);
  for (const x of [-0.5, 0.5]) {
    circ(c, x, 0.55, 0.21);
    paint(c, '#2a2a33', '#111', 0.03);
    circ(c, x, 0.55, 0.09);
    c.fillStyle = '#fff4d6';
    c.fill();
  }
}

function toiletRocket(c: Ctx, pose: FlyerPose, time: number) {
  const f = 0.8 + Math.sin(time * 22) * 0.2;
  poly(c, [-0.75, 0.2, -0.75 - 0.45 * f, 0.35, -0.75, 0.5]);
  paint(c, '#ff9f1c', '#222', 0.04);
  poly(c, [-0.75, 0.28, -0.75 - 0.25 * f, 0.35, -0.75, 0.42]);
  paint(c, '#ffe45e');
  rr(c, -0.78, -0.45, 0.42, 0.7, 0.07);
  paint(c, '#f4f7fb', '#334', 0.06);
  ell(c, 0.1, 0.12, 0.62, 0.3);
  paint(c, '#ffffff', '#334', 0.06);
  c.beginPath();
  c.moveTo(-0.15, 0.3);
  c.lineTo(0.0, 0.62);
  c.lineTo(0.35, 0.62);
  c.lineTo(0.4, 0.38);
  paint(c, '#e6ecf3', '#334', 0.05);
  // a little round boy
  circ(c, 0.1, -0.12, 0.3);
  paint(c, '#d8452f', '#222', 0.05);
  circ(c, 0.1, -0.5, 0.24);
  paint(c, '#f1c9a0', '#222', 0.05);
  c.beginPath();
  c.arc(0.1, -0.56, 0.25, Math.PI, 0);
  paint(c, '#2f9e5a', '#222', 0.05);
  circ(c, 0.1, -0.84, 0.07);
  paint(c, '#ffe45e', '#222', 0.04);
  eyeDot(c, 0.18, -0.5, 0.055);
  c.beginPath();
  c.arc(0.14, -0.43, 0.07, 0.2, Math.PI - 0.2);
  c.lineWidth = 0.035;
  c.strokeStyle = '#222';
  c.stroke();
  void pose;
}

function lavaLizard(c: Ctx, pose: FlyerPose, time: number) {
  const g = 0.18 + Math.sin(time * 5) * 0.06;
  circ(c, 0, 0.3, 0.8);
  c.fillStyle = `rgba(255,170,60,${g})`;
  c.fill();
  poly(c, [-0.85, 0.5, -0.7, 0.1, -0.2, 0.0, 0.4, 0.05, 0.85, 0.2, 0.8, 0.55, 0.2, 0.7, -0.5, 0.65]);
  paint(c, '#5a4a45', '#222', 0.06);
  c.strokeStyle = '#ffb347';
  c.lineWidth = 0.06;
  c.beginPath();
  c.moveTo(-0.4, 0.15);
  c.lineTo(-0.15, 0.4);
  c.lineTo(0.1, 0.3);
  c.lineTo(0.3, 0.55);
  c.moveTo(0.55, 0.15);
  c.lineTo(0.5, 0.35);
  c.stroke();
  c.strokeStyle = '#e8532b';
  c.lineWidth = 0.15;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-0.3, -0.12);
  c.quadraticCurveTo(-0.7, -0.05, -0.9, -0.5 + Math.sin(time * 7) * 0.1);
  c.stroke();
  ell(c, 0.05, -0.2, 0.5, 0.2);
  paint(c, '#e8532b', '#222', 0.055);
  ell(c, 0.5, -0.3, 0.25, 0.17, -0.1);
  paint(c, '#e8532b', '#222', 0.055);
  for (let i = 0; i < 4; i++) {
    poly(c, [-0.3 + i * 0.22, -0.34 - i * 0.01, -0.2 + i * 0.22, -0.52, -0.1 + i * 0.22, -0.36]);
    paint(c, '#ffd166', '#222', 0.03);
  }
  eyeDot(c, 0.55, -0.35, 0.07);
  void pose;
}

function jetBot(c: Ctx, pose: FlyerPose, time: number) {
  const f = 0.75 + Math.sin(time * 24) * 0.25;
  poly(c, [-0.62, 0.2, -0.62 - 0.2, 0.45 + 0.35 * f, -0.4, 0.2]);
  paint(c, '#ff9f1c', '#222', 0.04);
  rr(c, -0.7, -0.4, 0.3, 0.6, 0.1);
  paint(c, '#e0592a', '#222', 0.05);
  rr(c, -0.4, -0.25, 0.85, 0.7, 0.14);
  paint(c, '#9fb4c7', '#222', 0.06);
  rr(c, -0.25, -0.75, 0.6, 0.45, 0.14);
  paint(c, '#b7c8d8', '#222', 0.06);
  rr(c, -0.12, -0.65, 0.5, 0.22, 0.08);
  paint(c, '#3ee0ff', '#222', 0.04);
  circ(c, 0.08, -0.54, 0.04);
  c.fillStyle = '#fff';
  c.fill();
  circ(c, 0.26, -0.54, 0.04);
  c.fill();
  c.strokeStyle = '#222';
  c.lineWidth = 0.04;
  c.beginPath();
  c.moveTo(0.05, -0.75);
  c.lineTo(0.05, -0.92);
  c.stroke();
  circ(c, 0.05, -0.94, 0.06);
  paint(c, '#ff3e9a', '#222', 0.03);
  circ(c, 0.1, 0.1, 0.1);
  paint(c, '#ffd84a', '#222', 0.04);
  rr(c, 0.4, -0.05, 0.4, 0.14, 0.07);
  paint(c, '#9fb4c7', '#222', 0.045);
  void pose;
}

function saucerKid(c: Ctx, pose: FlyerPose, time: number) {
  circ(c, 0, -0.1, 0.5);
  paint(c, 'rgba(190,240,255,0.55)', '#4a7a99', 0.05);
  circ(c, 0.02, -0.15, 0.3);
  paint(c, '#8be28b', '#222', 0.05);
  for (const dx of [-0.12, 0.14]) {
    ell(c, dx, -0.2, 0.08, 0.12, dx > 0 ? -0.4 : 0.4);
    c.fillStyle = '#111';
    c.fill();
  }
  c.strokeStyle = '#6ac96a';
  c.lineWidth = 0.04;
  for (const dx of [-0.13, 0.13]) {
    c.beginPath();
    c.moveTo(dx, -0.4);
    c.lineTo(dx * 1.6, -0.7);
    c.stroke();
    circ(c, dx * 1.6, -0.72, 0.06);
    c.fillStyle = '#ffe45e';
    c.fill();
  }
  c.beginPath();
  c.arc(0.02, -0.08, 0.08, 0.2, Math.PI - 0.2);
  c.lineWidth = 0.035;
  c.strokeStyle = '#222';
  c.stroke();
  ell(c, 0, 0.3, 0.92, 0.28);
  paint(c, '#c9d3e0', '#222', 0.06);
  ell(c, 0, 0.4, 0.7, 0.12);
  paint(c, '#9aa7b8');
  for (let i = 0; i < 5; i++) {
    circ(c, -0.6 + i * 0.3, 0.32, 0.055);
    c.fillStyle = (Math.floor(time * 4) + i) % 2 ? '#ffe45e' : '#ff6f91';
    c.fill();
  }
  void pose;
}

/* World 2's flyers (drawn in the same -1 to 1 square, facing right) */

/** A stud on a toy brick. */
function stud(c: Ctx, x: number, y: number, r: number, col: string) {
  rr(c, x - r, y - r * 0.6, r * 2, r * 1.2, r * 0.4);
  paint(c, col, '#222', 0.03);
}

function tinCopter(c: Ctx, pose: FlyerPose, time: number) {
  // the can
  rr(c, -0.55, -0.05, 1.1, 0.85, 0.12);
  paint(c, '#cfd6de', '#222', 0.06);
  c.fillStyle = '#e63946';
  c.fillRect(-0.55, 0.22, 1.1, 0.3);
  c.strokeStyle = '#8a929c';
  c.lineWidth = 0.04;
  for (const y of [0.0, 0.76]) {
    c.beginPath();
    c.moveTo(-0.55, y);
    c.lineTo(0.55, y);
    c.stroke();
  }
  rr(c, -0.55, -0.05, 1.1, 0.85, 0.12);
  paint(c, null, '#222', 0.06);
  // a cat on top, waving
  circ(c, 0.15, -0.3, 0.3);
  paint(c, '#f2a65a', '#222', 0.05);
  poly(c, [-0.08, -0.45, -0.1, -0.78, 0.1, -0.55]);
  paint(c, '#f2a65a', '#222', 0.04);
  poly(c, [0.22, -0.55, 0.42, -0.78, 0.4, -0.42]);
  paint(c, '#f2a65a', '#222', 0.04);
  eyeDot(c, 0.27, -0.32, 0.08);
  eyeDot(c, 0.04, -0.32, 0.08);
  c.beginPath();
  c.arc(0.15, -0.22, 0.07, 0.2, Math.PI - 0.2);
  c.lineWidth = 0.035;
  c.strokeStyle = '#222';
  c.stroke();
  const wave = Math.sin(time * 8) * 0.35;
  c.save();
  c.translate(0.45, -0.1);
  c.rotate(-0.9 + wave);
  ell(c, 0.15, 0, 0.2, 0.08);
  paint(c, '#f2a65a', '#222', 0.04);
  c.restore();
  // the propeller on a mast
  c.beginPath();
  c.moveTo(-0.3, -0.05);
  c.lineTo(-0.3, -0.5);
  c.lineWidth = 0.06;
  c.strokeStyle = '#555';
  c.stroke();
  const blade = pose === 'dizzy' ? 0.3 : 0.12 + 0.55 * Math.abs(Math.cos(time * 22));
  ell(c, -0.3, -0.52, blade, 0.06);
  paint(c, '#ffd166', '#222', 0.04);
}

function paperKite(c: Ctx, pose: FlyerPose, time: number) {
  // a wavy tail with bows
  c.beginPath();
  c.moveTo(-0.3, 0.1);
  for (let s = 1; s <= 8; s++) c.lineTo(-0.3 - s * 0.085, 0.1 + 0.35 + Math.sin(s * 0.9 + time * 7) * 0.08 - s * 0.02);
  c.lineWidth = 0.035;
  c.strokeStyle = '#444';
  c.stroke();
  for (let s = 2; s <= 8; s += 3) {
    const bx = -0.3 - s * 0.085;
    const by = 0.1 + 0.35 + Math.sin(s * 0.9 + time * 7) * 0.08 - s * 0.02;
    poly(c, [bx, by, bx - 0.1, by - 0.08, bx - 0.1, by + 0.08]);
    paint(c, s === 5 ? '#2563eb' : '#e63946', '#222', 0.025);
  }
  // the kite: newspaper
  poly(c, [0.15, -0.95, 0.75, -0.35, 0.2, 0.2, -0.45, -0.35]);
  paint(c, '#f4ecd2', '#222', 0.06);
  c.strokeStyle = '#9a9276';
  c.lineWidth = 0.03;
  for (let k = 0; k < 5; k++) {
    c.beginPath();
    c.moveTo(-0.2 + k * 0.05, -0.55 + k * 0.17);
    c.lineTo(0.5 - k * 0.07, -0.55 + k * 0.17);
    c.stroke();
  }
  c.fillStyle = '#2a2a2a';
  c.fillRect(-0.12, -0.78, 0.3, 0.1);
  c.beginPath();
  c.moveTo(0.15, -0.95);
  c.lineTo(0.2, 0.2);
  c.moveTo(-0.45, -0.35);
  c.lineTo(0.75, -0.35);
  c.lineWidth = 0.035;
  c.strokeStyle = '#6b5a3a';
  c.stroke();
  // a kid in a stripy shirt, holding on
  circ(c, 0.15, 0.38, 0.19);
  paint(c, '#f1c9a0', '#222', 0.045);
  c.beginPath();
  c.arc(0.15, 0.34, 0.2, Math.PI * 1.05, Math.PI * 1.95);
  c.lineWidth = 0.08;
  c.strokeStyle = '#6a3a1a';
  c.stroke();
  eyeDot(c, 0.2, 0.4, 0.06);
  rr(c, 0.0, 0.55, 0.3, 0.38, 0.06);
  paint(c, '#ffffff', '#222', 0.045);
  c.fillStyle = '#e63946';
  for (let k = 0; k < 3; k++) c.fillRect(0.0, 0.6 + k * 0.12, 0.3, 0.06);
  c.beginPath();
  c.moveTo(0.28, 0.6);
  c.lineTo(0.2, 0.2);
  c.lineWidth = 0.06;
  c.strokeStyle = '#f1c9a0';
  c.stroke();
  void pose;
}

function gummyBalloon(c: Ctx, pose: FlyerPose, time: number) {
  const sway = Math.sin(time * 3) * 0.03;
  // ropes and basket
  c.strokeStyle = '#6b4a2b';
  c.lineWidth = 0.035;
  for (const dx of [-0.3, 0.3]) {
    c.beginPath();
    c.moveTo(dx * 1.1, 0.25);
    c.lineTo(dx * 0.6 + sway, 0.62);
    c.stroke();
  }
  rr(c, -0.28 + sway, 0.6, 0.56, 0.32, 0.06);
  paint(c, '#c88a4a', '#222', 0.05);
  c.strokeStyle = '#8a5a2a';
  c.lineWidth = 0.03;
  for (const y of [0.7, 0.8]) {
    c.beginPath();
    c.moveTo(-0.28 + sway, y);
    c.lineTo(0.28 + sway, y);
    c.stroke();
  }
  // gummy bear ears and the balloon
  for (const dx of [-0.38, 0.38]) {
    circ(c, dx, -0.78, 0.2);
    paint(c, '#ff4f6d', '#222', 0.05);
    circ(c, dx, -0.78, 0.1);
    c.fillStyle = '#ff9fb0';
    c.fill();
  }
  ell(c, 0, -0.3, 0.7, 0.62);
  paint(c, 'rgba(255,79,109,0.92)', '#222', 0.06);
  ell(c, -0.28, -0.55, 0.17, 0.1, -0.6);
  c.fillStyle = 'rgba(255,255,255,0.6)';
  c.fill();
  // the bear's face
  eyeDot(c, -0.2, -0.38, 0.09);
  eyeDot(c, 0.2, -0.38, 0.09);
  ell(c, 0, -0.18, 0.15, 0.1);
  paint(c, '#ff9fb0', '#222', 0.03);
  circ(c, 0, -0.22, 0.04);
  c.fillStyle = '#222';
  c.fill();
  c.beginPath();
  c.arc(0, -0.12, 0.07, 0.2, Math.PI - 0.2);
  c.lineWidth = 0.03;
  c.strokeStyle = '#222';
  c.stroke();
  void pose;
}

function lanternOwl(c: Ctx, pose: FlyerPose, time: number) {
  // the lantern hangs from a stick
  const glow = c.createRadialGradient(0.55, 0.5, 0, 0.55, 0.5, 0.65);
  glow.addColorStop(0, 'rgba(255,220,110,0.7)');
  glow.addColorStop(1, 'rgba(255,220,110,0)');
  c.fillStyle = glow;
  circ(c, 0.55, 0.5, 0.65);
  c.fill();
  c.beginPath();
  c.moveTo(0.2, 0.1);
  c.lineTo(0.55, 0.2);
  c.lineWidth = 0.05;
  c.strokeStyle = '#5a3a1a';
  c.stroke();
  rr(c, 0.43, 0.25, 0.24, 0.32, 0.06);
  paint(c, '#ffd84a', '#222', 0.05);
  c.fillStyle = '#5a3a1a';
  c.fillRect(0.4, 0.22, 0.3, 0.05);
  c.fillRect(0.4, 0.55, 0.3, 0.05);
  // the owl
  ell(c, -0.1, 0.05, 0.55, 0.6);
  paint(c, '#8a6a4a', '#222', 0.06);
  ell(c, -0.05, 0.25, 0.32, 0.32);
  paint(c, '#e8d3ae');
  poly(c, [-0.4, -0.45, -0.45, -0.8, -0.18, -0.55]);
  paint(c, '#6a4a2a', '#222', 0.045);
  poly(c, [0.12, -0.55, 0.28, -0.8, 0.3, -0.42]);
  paint(c, '#6a4a2a', '#222', 0.045);
  for (const dx of [-0.25, 0.2]) {
    circ(c, dx, -0.25, 0.23);
    paint(c, '#fff6d0', '#222', 0.045);
    circ(c, dx + 0.06, -0.25, 0.1);
    c.fillStyle = '#111';
    c.fill();
  }
  poly(c, [0.0, -0.18, 0.12, -0.05, -0.05, -0.05]);
  paint(c, '#ff9f1c', '#222', 0.035);
  c.save();
  c.translate(-0.45, 0.05);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.1, 0.1, 0.34, 0.2, 0.3);
  paint(c, '#6a4a2a', '#222', 0.05);
  c.restore();
}

function heroPigeon(c: Ctx, pose: FlyerPose, time: number) {
  // the cape streams out behind
  const f = Math.sin(time * 10) * 0.08;
  c.beginPath();
  c.moveTo(0.1, -0.1);
  c.quadraticCurveTo(-0.5, -0.2 + f, -0.95, 0.15 + f * 2);
  c.lineTo(-0.85, 0.45 + f);
  c.quadraticCurveTo(-0.3, 0.45, 0.1, 0.3);
  c.closePath();
  paint(c, '#e63946', '#222', 0.05);
  // the pigeon
  ell(c, 0.05, 0.1, 0.5, 0.38);
  paint(c, '#9aa4b8', '#222', 0.06);
  ell(c, 0.18, 0.24, 0.32, 0.17);
  paint(c, '#d8deea');
  star(c, 0.12, 0.2, 0.15, 5, 0.5);
  paint(c, '#ffd23f', '#222', 0.025);
  circ(c, 0.5, -0.14, 0.27);
  paint(c, '#7d879c', '#222', 0.06);
  ell(c, 0.5, -0.14, 0.3, 0.1);
  paint(c, '#2a2a3a');
  poly(c, [0.72, -0.15, 0.98, -0.06, 0.72, 0.0]);
  paint(c, '#ffb870', '#222', 0.04);
  for (const dx of [0.42, 0.6]) {
    circ(c, dx, -0.15, 0.065);
    c.fillStyle = '#fff';
    c.fill();
  }
  c.save();
  c.translate(-0.05, 0.02);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.15, 0, 0.38, 0.17);
  paint(c, '#6d7890', '#222', 0.05);
  c.restore();
}

function unicycleBird(c: Ctx, pose: FlyerPose, time: number) {
  // the wheel, stripy and turning
  c.save();
  c.translate(0, 0.62);
  c.rotate(time * 5);
  circ(c, 0, 0, 0.34);
  paint(c, '#fff', '#222', 0.06);
  for (let k = 0; k < 6; k++) {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 0.34, (k * TAU) / 6, ((k + 0.5) * TAU) / 6);
    c.closePath();
    c.fillStyle = k % 2 ? '#2563eb' : '#e63946';
    c.fill();
  }
  circ(c, 0, 0, 0.34);
  paint(c, null, '#222', 0.06);
  circ(c, 0, 0, 0.06);
  paint(c, '#ffd23f', '#222', 0.03);
  c.restore();
  // long legs
  c.strokeStyle = '#ff9f1c';
  c.lineWidth = 0.06;
  c.beginPath();
  c.moveTo(-0.08, 0.1);
  c.lineTo(-0.12, 0.5);
  c.moveTo(0.1, 0.1);
  c.lineTo(0.14, 0.5);
  c.stroke();
  // the bird
  ell(c, 0, -0.18, 0.45, 0.35);
  paint(c, '#59b8d6', '#222', 0.06);
  ell(c, 0.1, -0.08, 0.28, 0.16);
  paint(c, '#e8f6fb');
  circ(c, 0.38, -0.5, 0.22);
  paint(c, '#59b8d6', '#222', 0.06);
  poly(c, [0.55, -0.55, 0.8, -0.47, 0.55, -0.4]);
  paint(c, '#ff9f1c', '#222', 0.035);
  eyeDot(c, 0.43, -0.53, 0.07);
  // a propeller hat
  c.beginPath();
  c.arc(0.36, -0.58, 0.17, Math.PI, 0);
  paint(c, '#e63946', '#222', 0.04);
  ell(c, 0.36, -0.82, 0.05 + 0.4 * Math.abs(Math.cos(time * 20)), 0.04);
  paint(c, '#ffd166', '#222', 0.03);
  c.save();
  c.translate(-0.15, -0.15);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.1, 0, 0.3, 0.13);
  paint(c, '#3a97b5', '#222', 0.045);
  c.restore();
}

function leafGlider(c: Ctx, pose: FlyerPose, time: number) {
  // a big leaf
  c.beginPath();
  c.moveTo(-0.95, 0.35);
  c.bezierCurveTo(-0.5, -0.05, 0.5, -0.05, 0.98, 0.3);
  c.bezierCurveTo(0.5, 0.85, -0.5, 0.85, -0.95, 0.35);
  c.closePath();
  paint(c, '#5fc060', '#222', 0.06);
  c.beginPath();
  c.moveTo(-0.9, 0.35);
  c.quadraticCurveTo(0, 0.4, 0.9, 0.3);
  c.lineWidth = 0.04;
  c.strokeStyle = '#2f8a3a';
  c.stroke();
  for (let k = -2; k <= 2; k++) {
    c.beginPath();
    c.moveTo(k * 0.28, 0.38);
    c.lineTo(k * 0.28 + 0.14, 0.62);
    c.moveTo(k * 0.28, 0.38);
    c.lineTo(k * 0.28 + 0.14, 0.14);
    c.stroke();
  }
  // a fluffy round critter
  const puff = Math.sin(time * 6) * 0.015;
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    circ(c, Math.cos(a) * (0.4 + puff), -0.15 + Math.sin(a) * (0.4 + puff), 0.14);
    c.fillStyle = '#f3b6d2';
    c.fill();
  }
  circ(c, 0, -0.15, 0.4);
  paint(c, '#f8cde0', '#222', 0.04);
  eyeDot(c, -0.08, -0.22, 0.09);
  eyeDot(c, 0.22, -0.22, 0.09);
  ell(c, 0.07, -0.05, 0.07, 0.05);
  paint(c, '#ff7ab0', '#222', 0.03);
  for (const dx of [-0.2, 0.2]) {
    circ(c, dx, 0.28, 0.07);
    paint(c, '#d98bb0', '#222', 0.03);
  }
  void pose;
}

const DRAGON = [
  '........rr..',
  '.rr....gggg.',
  'rrrr..ggwkgg',
  '.rr..ggggggo',
  'dd.gggggggoo',
  '.ddgyyggggg.',
  '..dgyyygg...',
  '...ggyyg....',
  '...gg.gg....',
  '..dgg.dgg...',
];
const DRAGON_COL: Record<string, string> = { g: '#4ec04a', d: '#2c8a2c', y: '#ffe45e', w: '#ffffff', k: '#111111', r: '#e63946', o: '#ff9f1c' };

function pixelDragon(c: Ctx, pose: FlyerPose, time: number) {
  const u = 0.15;
  const flap = pose === 'dizzy' ? 0 : Math.round(Math.sin(time * 10)) * u;
  DRAGON.forEach((row, r) => {
    for (let k = 0; k < row.length; k++) {
      const ch = row[k];
      if (ch === '.') continue;
      const wing = ch === 'r' && k < 5;
      c.fillStyle = DRAGON_COL[ch];
      c.fillRect(-0.9 + k * u, -0.75 + r * u + (wing ? flap : 0), u + 0.005, u + 0.005);
    }
  });
  // a hard dark outline around the whole sprite's cells
  c.strokeStyle = '#1a1a1a';
  c.lineWidth = 0.025;
  DRAGON.forEach((row, r) => {
    for (let k = 0; k < row.length; k++) {
      if (row[k] === '.') continue;
      const open = (dk: number, dr: number) => (DRAGON[r + dr]?.[k + dk] ?? '.') === '.';
      const x = -0.9 + k * u;
      const y = -0.75 + r * u;
      c.beginPath();
      if (open(0, -1)) { c.moveTo(x, y); c.lineTo(x + u, y); }
      if (open(0, 1)) { c.moveTo(x, y + u); c.lineTo(x + u, y + u); }
      if (open(-1, 0)) { c.moveTo(x, y); c.lineTo(x, y + u); }
      if (open(1, 0)) { c.moveTo(x + u, y); c.lineTo(x + u, y + u); }
      c.stroke();
    }
  });
}

function brickBiplane(c: Ctx, pose: FlyerPose, time: number) {
  // tail fin
  rr(c, -0.95, -0.45, 0.22, 0.5, 0.03);
  paint(c, '#1e88e5', '#222', 0.05);
  // wings, bottom then top
  rr(c, -0.6, 0.38, 1.2, 0.2, 0.03);
  paint(c, '#fdd835', '#222', 0.05);
  // struts
  c.strokeStyle = '#222';
  c.lineWidth = 0.05;
  for (const dx of [-0.4, 0.4]) {
    c.beginPath();
    c.moveTo(dx, 0.4);
    c.lineTo(dx, -0.4);
    c.stroke();
  }
  // fuselage
  rr(c, -0.85, -0.02, 1.6, 0.42, 0.05);
  paint(c, '#e53935', '#222', 0.06);
  c.fillStyle = 'rgba(255,255,255,0.3)';
  c.fillRect(-0.8, 0.0, 1.5, 0.07);
  for (let k = 0; k < 4; k++) stud(c, -0.55 + k * 0.4, -0.08, 0.1, '#e53935');
  // the pilot: a little round head and a cap
  rr(c, -0.2, -0.38, 0.32, 0.38, 0.04);
  paint(c, '#43a047', '#222', 0.045);
  circ(c, -0.04, -0.52, 0.17);
  paint(c, '#ffd23f', '#222', 0.045);
  c.beginPath();
  c.arc(-0.04, -0.55, 0.18, Math.PI, 0);
  paint(c, '#1e88e5', '#222', 0.04);
  eyeDot(c, 0.02, -0.5, 0.045);
  // top wing
  rr(c, -0.7, -0.68, 1.4, 0.2, 0.03);
  paint(c, '#fdd835', '#222', 0.05);
  for (let k = 0; k < 4; k++) stud(c, -0.5 + k * 0.33, -0.74, 0.08, '#fdd835');
  // nose and propeller
  rr(c, 0.72, 0.02, 0.16, 0.34, 0.04);
  paint(c, '#9aa3ad', '#222', 0.045);
  ell(c, 0.92, 0.19, 0.04, 0.12 + 0.28 * Math.abs(Math.cos(time * 22)));
  paint(c, '#444', '#222', 0.02);
  void pose;
}

function superToaster(c: Ctx, pose: FlyerPose, time: number) {
  // speed streaks from the cape
  const f = Math.sin(time * 9) * 0.07;
  c.beginPath();
  c.moveTo(0.05, -0.12);
  c.quadraticCurveTo(-0.5, -0.25 + f, -0.97, -0.02 + f * 2);
  c.lineTo(-0.85, 0.3);
  c.quadraticCurveTo(-0.4, 0.2, -0.05, 0.12);
  c.closePath();
  paint(c, '#e63946', '#222', 0.05);
  // the toaster
  rr(c, -0.5, 0.0, 1.05, 0.72, 0.16);
  paint(c, '#c9d2dc', '#222', 0.06);
  rr(c, -0.42, 0.06, 0.4, 0.2, 0.08);
  paint(c, 'rgba(255,255,255,0.55)');
  c.fillStyle = '#e63946';
  circ(c, 0.35, 0.5, 0.07);
  c.fill();
  rr(c, 0.48, 0.14, 0.12, 0.2, 0.04);
  paint(c, '#5a5f6a', '#222', 0.03);
  // the slots, with a slice of toast and the hamster peeking out
  rr(c, -0.38, -0.08, 0.34, 0.1, 0.04);
  paint(c, '#2a2a2a');
  rr(c, -0.34, -0.38, 0.26, 0.34, 0.07);
  paint(c, '#e6b25a', '#222', 0.04);
  circ(c, 0.28, -0.2, 0.26);
  paint(c, '#e8b878', '#222', 0.05);
  circ(c, 0.14, -0.4, 0.09);
  paint(c, '#e8b878', '#222', 0.04);
  circ(c, 0.42, -0.4, 0.09);
  paint(c, '#e8b878', '#222', 0.04);
  ell(c, 0.28, -0.26, 0.26, 0.09);
  paint(c, '#1d4ed8', '#222', 0.035);
  for (const dx of [0.2, 0.37]) {
    circ(c, dx, -0.26, 0.05);
    c.fillStyle = '#fff';
    c.fill();
  }
  circ(c, 0.28, -0.12, 0.04);
  c.fillStyle = '#ff7ab0';
  c.fill();
  void pose;
}

/* ---------- Expansion 2 flyers: seasonal skies and the boss flyers ---------- */

function nightRuru(c: Ctx, pose: FlyerPose, time: number) {
  // a round sleepy ruru with a little star on its chest
  ell(c, -0.05, 0.05, 0.6, 0.62);
  paint(c, '#7a5a3a', '#222', 0.06);
  ell(c, -0.02, 0.28, 0.36, 0.34);
  paint(c, '#e8d3ae');
  poly(c, [-0.42, -0.5, -0.5, -0.82, -0.2, -0.58]);
  paint(c, '#5a3d22', '#222', 0.045);
  poly(c, [0.2, -0.58, 0.4, -0.82, 0.42, -0.44]);
  paint(c, '#5a3d22', '#222', 0.045);
  for (const dx of [-0.25, 0.22]) {
    circ(c, dx, -0.22, 0.24);
    paint(c, '#ffe9a6', '#222', 0.045);
    // sleepy lids
    c.fillStyle = '#7a5a3a';
    c.beginPath();
    c.arc(dx, -0.22, 0.24, Math.PI, 0);
    c.closePath();
    c.fill();
    circ(c, dx + 0.04, -0.15, 0.09);
    c.fillStyle = '#111';
    c.fill();
  }
  poly(c, [0.0, -0.12, 0.1, 0.02, -0.06, 0.02]);
  paint(c, '#ffb43a', '#222', 0.035);
  star(c, 0, 0.3, 0.14, 5, 0.45);
  paint(c, '#ffd84a', '#8a6a10', 0.03);
  c.save();
  c.translate(-0.5, 0.05);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.12, 0.1, 0.36, 0.2, 0.3);
  paint(c, '#5a3d22', '#222', 0.05);
  c.restore();
}

function starKite(c: Ctx, pose: FlyerPose, time: number) {
  // a bird-shaped kite, glowing, with a ribbon tail of tiny stars
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, 'rgba(255,240,150,0.55)');
  glow.addColorStop(1, 'rgba(255,240,150,0)');
  c.fillStyle = glow;
  circ(c, 0, 0, 1);
  c.fill();
  const f = Math.sin(time * 6) * 0.08;
  c.beginPath();
  c.moveTo(-0.3, 0.15);
  c.quadraticCurveTo(-0.65, 0.3 + f, -0.95, 0.1 + f * 2);
  c.lineWidth = 0.05;
  c.strokeStyle = '#ffe58a';
  c.stroke();
  for (const [x, y] of [[-0.6, 0.25 + f], [-0.9, 0.1 + f * 2]]) {
    star(c, x, y, 0.1, 4, 0.4);
    paint(c, '#fff6b0');
  }
  poly(c, [0.6, 0.0, 0.0, -0.45, -0.5, 0.0, 0.0, 0.55]);
  paint(c, '#ffd84a', '#8a6a10', 0.06);
  poly(c, [0.0, -0.45, -0.5, 0.0, 0.0, 0.0]);
  paint(c, '#fff0a0');
  poly(c, [0.6, 0.0, 0.78, 0.06, 0.6, 0.12]);
  paint(c, '#ff9f1c', '#222', 0.03);
  circ(c, 0.28, -0.05, 0.09);
  paint(c, '#fff', '#222', 0.03);
  circ(c, 0.31, -0.05, 0.04);
  c.fillStyle = '#111';
  c.fill();
  c.save();
  c.translate(-0.05, -0.1);
  c.rotate(wingAngle(pose, time) * 0.8);
  poly(c, [0, 0, -0.2, -0.5, 0.25, -0.2]);
  paint(c, '#ffc53d', '#8a6a10', 0.04);
  c.restore();
}

function bunnyCopter(c: Ctx, pose: FlyerPose, time: number) {
  // a bunny spinning its long ears like a helicopter
  const spin = time * 14;
  ell(c, 0, 0.2, 0.5, 0.5);
  paint(c, '#fff4f8', '#222', 0.06);
  ell(c, 0.05, 0.38, 0.28, 0.26);
  paint(c, '#ffd1e8');
  circ(c, 0.1, -0.22, 0.32);
  paint(c, '#fff4f8', '#222', 0.06);
  c.save();
  c.translate(0.1, -0.5);
  for (const dir of [-1, 1]) {
    c.save();
    c.rotate(Math.sin(spin) * 0.4 * dir + dir * 1.15);
    ell(c, 0, -0.34, 0.12, 0.38);
    paint(c, '#fff4f8', '#222', 0.05);
    ell(c, 0, -0.34, 0.06, 0.28);
    paint(c, '#ffb3d9');
    c.restore();
  }
  c.restore();
  for (const dx of [0.0, 0.22]) {
    circ(c, dx, -0.25, 0.08);
    c.fillStyle = '#111';
    c.fill();
  }
  circ(c, 0.12, -0.14, 0.06);
  c.fillStyle = '#ff7ab0';
  c.fill();
  ell(c, -0.5, 0.3, 0.14, 0.14);
  paint(c, '#fff', '#222', 0.04);
  void pose;
}

function eggPod(c: Ctx, pose: FlyerPose, time: number) {
  // a shiny golden egg with a chick peeking out and little wings
  c.save();
  c.translate(-0.45, 0.1);
  c.rotate(wingAngle(pose, time));
  ell(c, -0.1, 0.05, 0.3, 0.16, 0.3);
  paint(c, '#fff4b0', '#222', 0.045);
  c.restore();
  ell(c, 0.05, 0.12, 0.52, 0.66);
  paint(c, '#ffc53d', '#7a4a00', 0.06);
  c.beginPath();
  c.moveTo(-0.47, 0.1);
  for (let i = 0; i <= 6; i++) c.lineTo(-0.47 + i * 0.17, 0.1 + (i % 2 ? 0.1 : -0.04));
  c.lineWidth = 0.05;
  c.strokeStyle = '#fff4b0';
  c.stroke();
  ell(c, -0.1, -0.08, 0.1, 0.2, 0.5);
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.fill();
  circ(c, 0.05, -0.5, 0.26);
  paint(c, '#ffe45e', '#222', 0.05);
  poly(c, [0.28, -0.5, 0.46, -0.45, 0.28, -0.4]);
  paint(c, '#ff9f1c', '#222', 0.03);
  for (const dx of [-0.05, 0.14]) {
    circ(c, dx, -0.56, 0.06);
    c.fillStyle = '#111';
    c.fill();
  }
  // the broken shell edge
  poly(c, [-0.35, -0.3, -0.2, -0.42, -0.08, -0.28, 0.06, -0.4, 0.2, -0.28, 0.34, -0.4, 0.42, -0.22, 0.4, -0.1, -0.35, -0.1]);
  paint(c, '#ffc53d', '#7a4a00', 0.05);
}

function littleGrumble(c: Ctx, pose: FlyerPose, time: number) {
  // a small grumpy grey rain cloud with bushy eyebrows
  const puffs: Array<[number, number, number]> = [[-0.5, 0.1, 0.38], [-0.15, -0.28, 0.45], [0.3, -0.2, 0.42], [0.55, 0.12, 0.34], [0.05, 0.12, 0.5]];
  for (const [x, y, r] of puffs) {
    circ(c, x, y, r);
    c.lineWidth = 0.09;
    c.strokeStyle = '#1d2236';
    c.stroke();
  }
  for (const [x, y, r] of puffs) {
    circ(c, x, y, r);
    c.fillStyle = '#7d879f';
    c.fill();
  }
  for (const dx of [-0.2, 0.28]) {
    circ(c, dx, 0.0, 0.16);
    paint(c, '#fff', '#1d2236', 0.04);
    circ(c, dx + 0.04, 0.02, 0.07);
    c.fillStyle = '#111';
    c.fill();
    c.beginPath();
    c.moveTo(dx - Math.sign(dx - 0.04) * 0.2, -0.26);
    c.lineTo(dx + Math.sign(dx - 0.04) * 0.2, -0.14);
    c.lineWidth = 0.1;
    c.strokeStyle = '#2b2b2b';
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-0.15, 0.32);
  c.quadraticCurveTo(0.05, 0.2, 0.25, 0.32);
  c.lineWidth = 0.05;
  c.strokeStyle = '#1d2236';
  c.stroke();
  c.strokeStyle = 'rgba(150,200,255,0.9)';
  c.lineWidth = 0.05;
  for (let i = 0; i < 3; i++) {
    const f = (time * 1.6 + i / 3) % 1;
    c.beginPath();
    c.moveTo(-0.2 + i * 0.3, 0.55 + f * 0.3);
    c.lineTo(-0.23 + i * 0.3, 0.68 + f * 0.3);
    c.stroke();
  }
  void pose;
}

function roboCrow(c: Ctx, pose: FlyerPose, time: number) {
  // a little clanky robot crow with a jet pack and one glowing eye
  const flame = 0.2 + Math.abs(Math.sin(time * 18)) * 0.18;
  poly(c, [-0.5, 0.15, -0.5 - flame * 1.6, 0.3, -0.5, 0.45]);
  paint(c, '#ff9f1c', '#7a3a00', 0.03);
  rr(c, -0.62, -0.1, 0.3, 0.6, 0.08);
  paint(c, '#5a6475', '#222', 0.05);
  ell(c, 0, 0.2, 0.55, 0.45);
  paint(c, '#7b8aa3', '#222', 0.06);
  ell(c, 0.05, 0.32, 0.3, 0.22);
  paint(c, '#a9b6cc');
  circ(c, 0.28, -0.3, 0.3);
  paint(c, '#7b8aa3', '#222', 0.06);
  poly(c, [0.5, -0.36, 0.85, -0.25, 0.5, -0.15]);
  paint(c, '#ffb43a', '#222', 0.04);
  circ(c, 0.34, -0.36, 0.12);
  paint(c, '#fff', '#222', 0.035);
  circ(c, 0.36, -0.36, 0.06);
  c.fillStyle = '#ff2b4a';
  c.fill();
  c.beginPath();
  c.moveTo(0.28, -0.6);
  c.lineTo(0.22, -0.78);
  c.lineWidth = 0.04;
  c.strokeStyle = '#222';
  c.stroke();
  circ(c, 0.22, -0.8, 0.05);
  c.fillStyle = '#ff2b4a';
  c.fill();
  c.save();
  c.translate(-0.1, 0.05);
  c.rotate(wingAngle(pose, time));
  rr(c, -0.5, -0.06, 0.55, 0.2, 0.06);
  paint(c, '#4a5568', '#222', 0.05);
  c.restore();
}

function inky(c: Ctx, pose: FlyerPose, time: number) {
  // a small wobbly ink blob with googly eyes and a cheeky grin
  const w = Math.sin(time * 5) * 0.04;
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * TAU;
    const r = 0.62 + Math.sin(a * 3 + time * 3) * 0.06 + w;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.85 + 0.05;
    if (i === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.closePath();
  paint(c, '#2a1f5a', '#0d0a24', 0.06);
  // a drip
  c.beginPath();
  c.moveTo(0.1, 0.62);
  c.quadraticCurveTo(0.14, 0.92, 0.18, 0.95);
  c.quadraticCurveTo(0.24, 0.9, 0.2, 0.62);
  c.fillStyle = '#2a1f5a';
  c.fill();
  ell(c, -0.3, -0.25, 0.1, 0.06, -0.5);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fill();
  for (const [dx, r, px] of [[-0.2, 0.2, 0.05], [0.22, 0.24, -0.04]]) {
    circ(c, dx, -0.1, r);
    paint(c, '#fff', '#0d0a24', 0.04);
    circ(c, dx + px + Math.sin(time * 4 + dx) * 0.03, -0.06, r * 0.45);
    c.fillStyle = '#111';
    c.fill();
  }
  c.beginPath();
  c.moveTo(-0.25, 0.22);
  c.quadraticCurveTo(0.0, 0.5, 0.3, 0.2);
  c.quadraticCurveTo(0.0, 0.3, -0.25, 0.22);
  paint(c, '#fff', '#0d0a24', 0.035);
  void pose;
}

function baronBalloon(c: Ctx, pose: FlyerPose, time: number) {
  // a little patchwork hot-air balloon with a curly moustache
  const sway = Math.sin(time * 3) * 0.04;
  c.beginPath();
  c.moveTo(-0.15, 0.4);
  c.lineTo(-0.2, 0.62);
  c.moveTo(0.15, 0.4);
  c.lineTo(0.2, 0.62);
  c.lineWidth = 0.035;
  c.strokeStyle = '#5a3a1a';
  c.stroke();
  rr(c, -0.26, 0.6 + sway, 0.52, 0.32, 0.06);
  paint(c, '#a56b32', '#3a2208', 0.05);
  ell(c, 0, -0.1, 0.62, 0.62);
  paint(c, '#e63946', '#222', 0.06);
  c.save();
  ell(c, 0, -0.1, 0.62, 0.62);
  c.clip();
  const cols = ['#ffd23f', '#1d8fe0', '#ffd23f', '#1d8fe0'];
  for (let i = 0; i < 4; i++) {
    c.fillStyle = cols[i];
    c.fillRect(-0.62 + i * 0.31, (i % 2) * 0.3 - 0.5, 0.15, 0.4);
  }
  c.restore();
  ell(c, 0, -0.1, 0.62, 0.62);
  c.lineWidth = 0.06;
  c.strokeStyle = '#222';
  c.stroke();
  for (const dx of [-0.2, 0.2]) {
    circ(c, dx, -0.2, 0.1);
    paint(c, '#fff', '#222', 0.035);
    circ(c, dx + 0.02, -0.19, 0.045);
    c.fillStyle = '#111';
    c.fill();
  }
  // moustache
  c.beginPath();
  c.moveTo(0, 0.0);
  c.bezierCurveTo(-0.15, -0.08, -0.4, -0.04, -0.46, 0.1);
  c.bezierCurveTo(-0.3, 0.05, -0.15, 0.1, 0, 0.06);
  c.bezierCurveTo(0.15, 0.1, 0.3, 0.05, 0.46, 0.1);
  c.bezierCurveTo(0.4, -0.04, 0.15, -0.08, 0, 0.0);
  paint(c, '#3a2208', '#111', 0.02);
  void pose;
}

/** The flyer itself (painted or stand-in), centred on the origin and fitting a square `size` wide. */
function flyerSprite(c: Ctx, flyerId: string, size: number, pose: FlyerPose, time: number): void {
  const u = size / 2;
  const img = picture(flyerArt(flyerId, pose));
  if (img) {
    c.drawImage(img, -u, -u, size, size);
    return;
  }
  c.save();
  c.scale(u, u);
  switch (flyerId) {
      case 'puppy-plane': puppyPlane(c, pose, time); break;
      case 'rocket-carrot': rocketCarrot(c, pose, time); break;
      case 'bathtub-boat': bathtub(c, pose, time); break;
      case 'mousetrap-glider': mouseTrap(c, pose, time); break;
      case 'donut-cruiser': donutCruiser(c, pose, time); break;
      case 'mini-van': miniVan(c, pose, time); break;
      case 'toilet-rocket': toiletRocket(c, pose, time); break;
      case 'lava-lizard': lavaLizard(c, pose, time); break;
      case 'jet-bot': jetBot(c, pose, time); break;
      case 'saucer-kid': saucerKid(c, pose, time); break;
      case 'rainbow': fantail(c, true, pose, time); break;
      case 'silver-screen': fantail(c, false, pose, time, true); break;
      case 'tin-copter': tinCopter(c, pose, time); break;
      case 'paper-kite': paperKite(c, pose, time); break;
      case 'gummy-balloon': gummyBalloon(c, pose, time); break;
      case 'lantern-owl': lanternOwl(c, pose, time); break;
      case 'hero-pigeon': heroPigeon(c, pose, time); break;
      case 'unicycle-bird': unicycleBird(c, pose, time); break;
      case 'leaf-glider': leafGlider(c, pose, time); break;
      case 'pixel-dragon': pixelDragon(c, pose, time); break;
      case 'brick-biplane': brickBiplane(c, pose, time); break;
      case 'super-toaster': superToaster(c, pose, time); break;
      case 'century-lark': ladderLark(c, pose, time); break;
      case 'night-ruru': nightRuru(c, pose, time); break;
      case 'star-kite': starKite(c, pose, time); break;
      case 'bunny-copter': bunnyCopter(c, pose, time); break;
      case 'egg-pod': eggPod(c, pose, time); break;
      case 'little-grumble': littleGrumble(c, pose, time); break;
      case 'robo-crow': roboCrow(c, pose, time); break;
      case 'inky': inky(c, pose, time); break;
      case 'baron-balloon': baronBalloon(c, pose, time); break;
      default: fantail(c, false, pose, time);
  }
  c.restore();
}

/**
 * Draws with a colour tint over the flyer's own shape (a see-through copy is drawn, then the colour is laid over only where
 * it was drawn). False if there is no canvas to do it on (the flyer is then drawn plain).
 */
const tintCanvases = new Map<number, HTMLCanvasElement>();
function tinted(c: Ctx, hex: string, size: number, draw: (c: Ctx) => void): boolean {
  if (typeof document === 'undefined') return false;
  const scale = typeof c.getTransform === 'function' ? Math.max(1, Math.hypot(c.getTransform().a, c.getTransform().b)) : 1;
  const side = Math.max(8, Math.ceil(size * 1.7 * scale));
  let off = tintCanvases.get(side);
  if (!off) {
    off = document.createElement('canvas');
    off.width = side;
    off.height = side;
    tintCanvases.set(side, off);
  }
  const o = off.getContext('2d');
  if (!o) return false;
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, side, side);
  o.save();
  o.translate(side / 2, side / 2);
  o.scale(scale, scale);
  o.lineJoin = 'round';
  o.lineCap = 'round';
  draw(o);
  o.restore();
  o.globalCompositeOperation = 'source-atop';
  o.globalAlpha = 0.5;
  o.fillStyle = hex;
  o.fillRect(0, 0, side, side);
  o.globalAlpha = 1;
  o.globalCompositeOperation = 'source-over';
  c.drawImage(off, (-side / 2) / scale, (-side / 2) / scale, side / scale, side / scale);
  return true;
}

/** A Workshop hat on top of the head (painted, or its emoji until it is painted). */
function drawHat(c: Ctx, id: string, u: number): void {
  const x = u * 0.2;
  const y = -u * 0.82;
  const img = picture(hatArt(id));
  if (img) return blit(c, img, x, y, u * 0.95);
  const emoji = HATS.find((h) => h.id === id)?.emoji;
  if (emoji) emojiAt(c, emoji, x, y, u * 0.8);
}

/** A Workshop sticker, small on the body. */
function drawSticker(c: Ctx, id: string, u: number): void {
  const x = -u * 0.12;
  const y = u * 0.3;
  const img = picture(stickerArt(id));
  if (img) return blit(c, img, x, y, u * 0.55);
  const emoji = STICKERS.find((h) => h.id === id)?.emoji;
  if (emoji) emojiAt(c, emoji, x, y, u * 0.45);
}

function emojiAt(c: Ctx, emoji: string, x: number, y: number, size: number): void {
  c.save();
  c.font = `${Math.max(8, Math.round(size))}px sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#000';
  c.fillText(emoji, x, y);
  c.restore();
}

/**
 * Draws one flyer centred on (x, y), fitting a square `size` wide (the hit box). Facing right. Tilt the context before calling.
 * Pose and time make it flap; `shiny` adds a gold edge and sparkles. A painted picture (art/art.ts) replaces the stand-in.
 */
export function drawFlyer(c: Ctx, flyerId: string, x: number, y: number, size: number, pose: FlyerPose, shiny: boolean, time: number, look?: Look): void {
  c.save();
  c.translate(x, y);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const u = size / 2;
  if (shiny) {
    c.beginPath();
    c.arc(0, 0, u * 1.15, 0, TAU);
    c.fillStyle = 'rgba(255,214,64,0.28)';
    c.fill();
    c.lineWidth = Math.max(2, u * 0.12);
    c.strokeStyle = '#ffd23f';
    c.stroke();
  }
  const tint = look?.colour ? COLOURS.find((k) => k.id === look.colour)?.hex : undefined;
  if (!tint || !tinted(c, tint, size, (cc) => flyerSprite(cc, flyerId, size, pose, time))) flyerSprite(c, flyerId, size, pose, time);
  if (look?.sticker) drawSticker(c, look.sticker, u);
  if (look?.hat) drawHat(c, look.hat, u);
  const ring = pose === 'dizzy' ? picture(extraArt('bump-stars')) : null;
  if (ring) {
    // the painted ring of stars, turning slowly above the head
    c.save();
    c.translate(0, -u * 0.95);
    c.rotate(time * 1.5);
    c.drawImage(ring, -u * 0.8, -u * 0.8, u * 1.6, u * 1.6);
    c.restore();
  } else if (pose === 'dizzy') {
    c.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + (i * TAU) / 3;
      star(c, Math.cos(a) * u * 0.7, -u * 1.0 + Math.sin(a) * u * 0.18, u * 0.2, 5, 0.5);
      c.fill();
    }
  }
  if (shiny) {
    c.fillStyle = '#fff6b0';
    for (let i = 0; i < 3; i++) {
      const k = (time * 1.2 + i / 3) % 1;
      const a = i * 2.1 + 0.5;
      star(c, Math.cos(a) * u * 1.1, Math.sin(a) * u * 1.1, u * 0.3 * Math.sin(k * Math.PI), 4, 0.3);
      c.fill();
    }
  }
  c.restore();
}

/* ---------- trails ---------- */

/** Adds and ages the particles behind the flyer. `moving` is false while the bird hovers. */
export function stepTrail(list: TrailParticle[], birdX: number, birdY: number, dt: number, moving: boolean): void {
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i];
    q.age += dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.age >= q.life) list.splice(i, 1);
  }
  if (moving && list.length < 40) {
    const last = list[list.length - 1];
    if (!last || last.age > 0.07 || Math.abs(last.x - birdX) > 0.35) {
      list.push({ x: birdX - 0.35, y: birdY + (Math.random() - 0.5) * 0.3, vx: -0.4, vy: (Math.random() - 0.5) * 0.8, age: 0, life: 0.9 + Math.random() * 0.4, k: Math.random() });
    }
  }
}

function drawParticle(c: Ctx, id: string, x: number, y: number, r: number, k: number, time: number) {
  c.save();
  c.translate(x, y);
  c.lineJoin = 'round';
  c.rotate(k * 6 + time * (k > 0.5 ? 1 : -1));
  switch (id) {
    case 'flowers':
      for (let i = 0; i < 5; i++) {
        ell(c, Math.cos((i * TAU) / 5) * r * 0.5, Math.sin((i * TAU) / 5) * r * 0.5, r * 0.4, r * 0.25, (i * TAU) / 5);
        c.fillStyle = k > 0.5 ? '#ff7fc8' : '#ffffff';
        c.fill();
      }
      circ(c, 0, 0, r * 0.25);
      paint(c, '#ffd23f');
      break;
    case 'cookies':
      circ(c, 0, 0, r * 0.9);
      paint(c, '#c98a4b', '#7a4a1c', 1.5);
      c.fillStyle = '#4a2a14';
      for (const [a, b] of [[-0.3, -0.2], [0.3, 0.1], [-0.1, 0.4], [0.2, -0.4]]) c.fillRect(a * r, b * r, r * 0.22, r * 0.22);
      break;
    case 'donut-crumbs':
      poly(c, [-r * 0.5, -r * 0.2, r * 0.1, -r * 0.5, r * 0.5, r * 0.1, -r * 0.1, r * 0.4]);
      paint(c, k > 0.5 ? '#ff8fb8' : '#e9c28f');
      c.fillStyle = ['#5ec8ff', '#ffe45e', '#7be37b'][Math.floor(k * 3)];
      c.fillRect(r * 0.2, -r * 0.7, r * 0.5, r * 0.18);
      break;
    case 'pineapples':
      ell(c, 0, r * 0.15, r * 0.5, r * 0.65);
      paint(c, '#ffd23f', '#a8741a', 1.5);
      c.strokeStyle = '#d99a1a';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-r * 0.4, -r * 0.2);
      c.lineTo(r * 0.4, r * 0.6);
      c.moveTo(r * 0.4, -r * 0.2);
      c.lineTo(-r * 0.4, r * 0.6);
      c.stroke();
      poly(c, [-r * 0.3, -r * 0.4, 0, -r * 1.0, r * 0.3, -r * 0.4]);
      paint(c, '#3fae49');
      break;
    case 'cheese':
      poly(c, [-r * 0.7, r * 0.4, r * 0.7, r * 0.4, r * 0.7, -r * 0.1, -r * 0.7, -r * 0.5]);
      paint(c, '#F2C744', '#a8801a', 1.5);
      c.fillStyle = '#d9a82a';
      circ(c, -r * 0.2, 0, r * 0.14);
      c.fill();
      circ(c, r * 0.3, r * 0.15, r * 0.1);
      c.fill();
      break;
    case 'mouse-tail':
      c.strokeStyle = '#ff9fb0';
      c.lineWidth = Math.max(2, r * 0.3);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-r, 0);
      c.quadraticCurveTo(-r * 0.4, -r * 0.8, 0, 0);
      c.quadraticCurveTo(r * 0.4, r * 0.8, r, 0);
      c.stroke();
      break;
    case 'film-strip':
      rr(c, -r * 0.5, -r * 0.8, r, r * 1.6, r * 0.08);
      paint(c, '#1a1a1a', '#555', 1);
      c.fillStyle = '#f4f4f4';
      for (let i = 0; i < 4; i++) {
        c.fillRect(-r * 0.42, -r * 0.7 + i * r * 0.4, r * 0.14, r * 0.2);
        c.fillRect(r * 0.28, -r * 0.7 + i * r * 0.4, r * 0.14, r * 0.2);
      }
      c.fillStyle = k > 0.5 ? '#9a9a9a' : '#dcdcdc';
      c.fillRect(-r * 0.22, -r * 0.6, r * 0.44, r * 1.2);
      break;
    case 'ink-splats':
      circ(c, 0, 0, r * 0.55);
      c.fillStyle = k > 0.5 ? '#16162a' : '#0b0b0b';
      c.fill();
      for (let i = 0; i < 5; i++) {
        circ(c, Math.cos(i * 1.3 + k * 6) * r * 0.8, Math.sin(i * 1.3 + k * 6) * r * 0.8, r * (0.12 + 0.06 * ((i + 1) % 3)));
        c.fill();
      }
      break;
    case 'pow-stars':
      star(c, 0, 0, r * 1.0, 9, 0.55);
      paint(c, '#ffe14d', '#e63946', 2);
      star(c, 0, 0, r * 0.45, 5, 0.5);
      paint(c, '#ffffff');
      break;
    case 'pixel-blocks': {
      c.rotate(-(k * 6 + time * (k > 0.5 ? 1 : -1)));
      const q = r * 0.5;
      c.fillStyle = ['#4ec04a', '#3d9bff', '#ffd23f', '#e63946'][Math.floor(k * 4) % 4];
      c.fillRect(-q, -q, q * 2, q * 2);
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.fillRect(-q, -q, q * 0.8, q * 0.8);
      c.strokeStyle = '#10204a';
      c.lineWidth = 1.5;
      c.strokeRect(-q, -q, q * 2, q * 2);
      break;
    }
    case 'sprinkles':
      for (let i = 0; i < 4; i++) {
        c.save();
        c.rotate(i * 1.7 + k * 3);
        rr(c, r * (0.1 + 0.2 * i) - r * 0.35, r * (i % 2 ? 0.25 : -0.3), r * 0.7, r * 0.2, r * 0.1);
        c.fillStyle = ['#ff7ab8', '#5ec8ff', '#ffe45e', '#8ee6c0'][(i + Math.floor(k * 4)) % 4];
        c.fill();
        c.restore();
      }
      break;
    case 'star-dust':
      // tiny twinkling stars in soft yellows and whites
      star(c, 0, 0, r * 0.9, 4, 0.35);
      paint(c, k > 0.5 ? '#fff6b0' : '#ffffff', '#e8c040', 1);
      circ(c, r * 0.5, -r * 0.4, r * 0.18);
      paint(c, 'rgba(255,255,255,0.8)');
      break;
    case 'jelly-beans':
      // little bean shapes in sweet colours
      ell(c, 0, 0, r * 0.8, r * 0.5, k * 3);
      paint(c, ['#ff7ab8', '#ffe45e', '#8ee6c0', '#5ec8ff', '#ff9f4a'][Math.floor(k * 5) % 5], 'rgba(0,0,0,0.25)', 1);
      ell(c, -r * 0.2, -r * 0.15, r * 0.2, r * 0.1, k * 3);
      paint(c, 'rgba(255,255,255,0.55)');
      break;
    case 'thunder-bolts':
      poly(c, [r * 0.3, -r, -r * 0.5, r * 0.1, -r * 0.05, r * 0.1, -r * 0.3, r, r * 0.55, -r * 0.2, r * 0.1, -r * 0.2]);
      paint(c, k > 0.5 ? '#ffe14d' : '#fff6b0', '#7a5410', 1.5);
      break;
    case 'century-trail': {
      // a rainbow rung, like a ladder step
      const hue = Math.floor((k * 360 + time * 60) % 360);
      poly(c, [-r * 0.9, -r * 0.25, r * 0.9, -r * 0.25, r * 0.9, r * 0.25, -r * 0.9, r * 0.25]);
      paint(c, `hsl(${hue} 90% 58%)`, '#fff', 1.5);
      break;
    }
    default:
      star(c, 0, 0, r * 0.9, 5, 0.45);
      paint(c, `hsl(${Math.floor((k * 360 + time * 120) % 360)} 95% 60%)`, '#fff', 1);
  }
  c.restore();
}

/** The trail behind the flyer: small pictures that drift back and fade. A painted picture (art/art.ts) is used when there is one. */
export function drawTrail(c: Ctx, id: string, parts: readonly TrailParticle[], toX: (x: number) => number, toY: (y: number) => number, s: number, time: number): void {
  const img = picture(trailArt(id));
  for (const q of parts) {
    const f = q.age / q.life;
    c.globalAlpha = Math.max(0, 1 - f);
    const r = s * 0.2 * (1 - f * 0.4);
    if (img) c.drawImage(img, toX(q.x) - r, toY(q.y) - r, r * 2, r * 2);
    else drawParticle(c, id, toX(q.x), toY(q.y), r, q.k, time);
  }
  c.globalAlpha = 1;
}

/** A few trail pieces in a row, for the Hangar. */
export function drawTrailSwatch(c: Ctx, id: string, w: number, h: number, time: number): void {
  const img = picture(trailArt(id));
  for (let i = 0; i < 4; i++) {
    const r = h * (0.2 - i * 0.025);
    const x = w * (0.85 - i * 0.22);
    const y = h / 2 + Math.sin(i * 1.7 + time) * h * 0.12;
    c.globalAlpha = 1 - i * 0.2;
    if (img) c.drawImage(img, x - r, y - r, r * 2, r * 2);
    else drawParticle(c, id, x, y, r, (i * 0.37) % 1, time);
  }
  c.globalAlpha = 1;
}
