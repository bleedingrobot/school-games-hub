/** Shared drawing helpers for Deepglow's stand-in pictures (tiles.ts, sprites.ts, items.ts). Canvas 2D only. */
import { picture, type SpriteName } from './art';

export const TAU = Math.PI * 2;
export const OUTLINE = '#1c1438';

/**
 * How a painting is posed this frame (looks only): moved by (dx, dy) screen pixels, tipped by `rot` radians round its feet,
 * squashed by (sx, sy), and washed toward `tint` by `tintA` (0..1: a white hit flash, a red hurt flash).
 */
export interface Pose {
  dx?: number;
  dy?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  tint?: string;
  tintA?: number;
}

/** Draws a painting with its bottom centre at (x, y), `w` pixels wide (keeping its shape). True if it was drawn. */
export function pic(ctx: CanvasRenderingContext2D, name: SpriteName, x: number, y: number, w: number, flip = false, pose?: Pose): boolean {
  const img = picture(name);
  if (!img) return false;
  const h = w * (img.naturalHeight / img.naturalWidth);
  ctx.save();
  ctx.translate(x + (pose?.dx ?? 0), y + (pose?.dy ?? 0));
  if (pose?.rot) ctx.rotate(pose.rot);
  if (pose && (pose.sx !== undefined || pose.sy !== undefined)) ctx.scale(pose.sx ?? 1, pose.sy ?? 1);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -h, w, h);
  const a = pose?.tintA ?? 0;
  if (a > 0.01 && pose?.tint) {
    const sil = silhouette(img, pose.tint);
    if (sil) {
      ctx.globalAlpha *= Math.min(1, a);
      ctx.drawImage(sil, -w / 2, -h, w, h);
    }
  }
  ctx.restore();
  return true;
}

/** A painting's shape filled with one colour (made once per picture and colour), for hit flashes. */
const silhouettes = new Map<HTMLImageElement, Map<string, HTMLCanvasElement | null>>();
function silhouette(img: HTMLImageElement, colour: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  let byColour = silhouettes.get(img);
  if (!byColour) {
    byColour = new Map();
    silhouettes.set(img, byColour);
  }
  let c = byColour.get(colour);
  if (c === undefined) {
    c = document.createElement('canvas');
    // Half size is plenty for a flash that lasts a fifth of a second.
    c.width = Math.max(1, Math.round(img.naturalWidth / 2));
    c.height = Math.max(1, Math.round(img.naturalHeight / 2));
    const x = c.getContext('2d');
    if (x) {
      x.drawImage(img, 0, 0, c.width, c.height);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = colour;
      x.fillRect(0, 0, c.width, c.height);
    } else c = null;
    byColour.set(colour, c);
  }
  return c;
}

export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
}

export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A closed polygon path from flat [x0, y0, x1, y1, …] (Pixi's `poly`). */
export function poly(ctx: CanvasRenderingContext2D, pts: readonly number[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

/** Fill then outline the current path. */
export function paint(ctx: CanvasRenderingContext2D, fill: string | CanvasGradient, stroke: string = OUTLINE, width = 2): void {
  ctx.fillStyle = fill;
  ctx.fill();
  if (width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** A shiny ball with a light top-left. */
export function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, light: string, dark: string, width = 2): void {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  paint(ctx, g, OUTLINE, width);
}

/** Two big cute eyes looking toward `look` (-1 left .. 1 right), blinking now and then. */
export function eyes(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, gap: number, time: number, look = 0, seed = 0, sleepy = false): void {
  const blink = sleepy || Math.sin(time * 1.7 + seed * 7.3) > 0.985;
  for (const d of [-1, 1]) {
    const ex = x + d * gap;
    if (blink) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = Math.max(1.5, r * 0.35);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, y - r * 0.1, r * 0.7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.beginPath();
    ctx.arc(ex, y, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(ex + look * r * 0.3, y + r * 0.12, r * 0.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + look * r * 0.3 - r * 0.2, y - r * 0.15, r * 0.2, 0, TAU);
    ctx.fill();
  }
}

/** A little smile (or an "o" when surprised). */
export function smile(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, open = false): void {
  ctx.strokeStyle = OUTLINE;
  ctx.fillStyle = '#6a1f3a';
  ctx.lineWidth = Math.max(1.2, w * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (open) {
    ctx.ellipse(x, y + w * 0.2, w * 0.35, w * 0.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.arc(x, y - w * 0.2, w * 0.6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
}

/** A soft round glow (added light). */
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string, alpha = 1): void {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A four-point sparkle. */
export function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** A cut gem (the gems you collect): a hexagon with facets. */
export function gem(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour = '#4af0c8'): void {
  ctx.save();
  ctx.translate(x, y);
  poly(ctx, [0, -r, r * 0.8, -r * 0.35, r * 0.6, r * 0.6, 0, r, -r * 0.6, r * 0.6, -r * 0.8, -r * 0.35]);
  paint(ctx, colour, OUTLINE, Math.max(1, r * 0.18));
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  poly(ctx, [0, -r * 0.7, r * 0.45, -r * 0.3, 0, 0, -r * 0.45, -r * 0.3]);
  ctx.fill();
  ctx.restore();
}
