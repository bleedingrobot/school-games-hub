/** Shared drawing helpers for Falcon Flight's stand-in pictures (sprites.ts, spritesFar.ts). */
import { picture, type SpriteName } from './art';

export const TAU = Math.PI * 2;

/** Draws a painting centred at (x, y), `w` field units wide (keeping its shape), turned by `rot`. True if it was drawn. */
export function pic(ctx: CanvasRenderingContext2D, name: SpriteName, x: number, y: number, w: number, T: number, rot = 0): boolean {
  const img = picture(name);
  if (!img) return false;
  const pw = w * T;
  const ph = pw * (img.naturalHeight / img.naturalWidth);
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
  ctx.restore();
  return true;
}

export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const OUTLINE = '#2a1550';

export function visor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number): void {
  ctx.fillStyle = '#a8e6ff';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, h * 0.12);
  rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  rrect(ctx, x - w * 0.38, y - h * 0.32, w * 0.34, h * 0.22, h * 0.1);
  ctx.fill();
  // Two eyes inside the visor, looking down the screen.
  ctx.fillStyle = '#1b2b5a';
  const blink = Math.sin(time * 2 + x) > 0.97 ? 0.15 : 1;
  ctx.beginPath();
  ctx.ellipse(x - w * 0.18, y + h * 0.05, w * 0.07, h * 0.2 * blink, 0, 0, TAU);
  ctx.ellipse(x + w * 0.18, y + h * 0.05, w * 0.07, h * 0.2 * blink, 0, 0, TAU);
  ctx.fill();
}

export function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: [string, string]): void {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, c[0]);
  g.addColorStop(1, c[1]);
  ctx.fillStyle = g;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

