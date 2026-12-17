// Ported from WYRDLOOM src/fx/ground_item.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Loot pictures: wyrdloom's glowing ground diamond in the item's rarity colour with its name above it, as a Canvas 2D drawing,
 * plus a drawn icon per slot and tier for the bag and the loot pop-up. Rarity is never colour alone (colour-blind safe): common
 * is plain, magic has one star, rare two stars and epic a crown, and the word is always written beside it on the screens.
 */
import { artUrl, picture } from './art';
import { glow, OUTLINE, paint, poly, rrect, sparkle, TAU } from './drawKit';

export type RarityName = 'common' | 'magic' | 'rare' | 'epic';
export type SlotName = 'weapon' | 'armour' | 'charm';

export const RARITY_COLOUR: Record<RarityName, string> = { common: '#c3c8d4', magic: '#5ab0ff', rare: '#ffd23a', epic: '#c77bff' };
export const RARITY_WORD: Record<RarityName, string> = { common: 'Common', magic: 'Magic', rare: 'Rare', epic: 'Epic' };
/** The rarity's mark, for text: nothing, one star, two stars, a crown. */
export const RARITY_MARK: Record<RarityName, string> = { common: '', magic: '★', rare: '★★', epic: '♛' };

const TIER_METAL = ['#9a7a5a', '#b8c4d4', '#e6eef8', '#8af0ff'];

/** The rarity's shape: none, one star, two stars or a crown, centred at (x, y). */
export function drawRarityMark(ctx: CanvasRenderingContext2D, rarity: RarityName, x: number, y: number, r: number): void {
  const colour = RARITY_COLOUR[rarity];
  const star = (cx: number) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      ctx.lineTo(cx + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    paint(ctx, colour, OUTLINE, Math.max(1, r * 0.2));
  };
  if (rarity === 'magic') star(x);
  else if (rarity === 'rare') {
    star(x - r * 0.95);
    star(x + r * 0.95);
  } else if (rarity === 'epic') {
    poly(ctx, [x - r * 1.3, y + r * 0.7, x - r * 1.3, y - r * 0.5, x - r * 0.6, y, x, y - r * 0.9, x + r * 0.6, y, x + r * 1.3, y - r * 0.5, x + r * 1.3, y + r * 0.7]);
    paint(ctx, colour, OUTLINE, Math.max(1, r * 0.2));
  }
}

/** An item's icon, `size` pixels square with its middle at (x, y): a sword, a vest or a charm in its tier's metal. */
export function drawItemIcon(ctx: CanvasRenderingContext2D, slot: string, tier: number, rarity: RarityName, x: number, y: number, size: number, time = 0): void {
  const s = size / 40;
  const colour = RARITY_COLOUR[rarity] ?? RARITY_COLOUR.common;
  ctx.save();
  // A soft rarity glow behind (a beam for rare and epic).
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, y, size * 0.6, colour, rarity === 'common' ? 0.25 : 0.55);
  ctx.globalCompositeOperation = 'source-over';
  const t = Math.max(1, Math.min(4, Math.round(tier)));
  const name = `items/${slot}-${t}`;
  const img = artUrl(name) ? picture(name) : null;
  if (img) {
    ctx.drawImage(img, x - size * 0.45, y - size * 0.45, size * 0.9, size * 0.9);
  } else {
    ctx.translate(x, y);
    ctx.scale(s, s);
    const metal = TIER_METAL[t - 1];
    if (slot === 'weapon') {
      ctx.rotate(-Math.PI / 4);
      rrect(ctx, -3, -18, 6, 26, 3);
      paint(ctx, metal, OUTLINE, 2);
      rrect(ctx, -9, 7, 18, 4, 2);
      paint(ctx, '#ffd23a', OUTLINE, 1.6);
      rrect(ctx, -2.5, 11, 5, 8, 2);
      paint(ctx, '#8a5a30', OUTLINE, 1.6);
      if (t === 4) {
        ctx.globalCompositeOperation = 'lighter';
        glow(ctx, 0, -6, 12, 'rgba(140, 240, 255, 0.8)');
      }
    } else if (slot === 'armour') {
      poly(ctx, [-14, -12, -6, -16, 0, -12, 6, -16, 14, -12, 12, 2, 10, 16, -10, 16, -12, 2]);
      paint(ctx, metal, OUTLINE, 2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 16);
      ctx.moveTo(-10, 4);
      ctx.lineTo(10, 4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#ffd23a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -8, 10, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 4, 10, 0, TAU);
      paint(ctx, metal, OUTLINE, 2);
      poly(ctx, [0, -2, 5, 4, 0, 10, -5, 4]);
      paint(ctx, colour, OUTLINE, 1.4);
    }
  }
  ctx.restore();
  ctx.save();
  drawRarityMark(ctx, rarity, x + size * 0.28, y - size * 0.32, size * 0.12);
  if (rarity === 'epic' || rarity === 'rare') sparkle(ctx, x - size * 0.3, y + size * 0.25 - Math.sin(time * 3) * size * 0.04, size * 0.07, '#ffffff');
  ctx.restore();
}

/**
 * Wyrdloom's ground item: a glowing diamond in the rarity colour that breathes, with the name above in that colour. Drawn where a
 * chest just gave its loot, for a moment, before it flies into the bag.
 */
export function drawGroundItem(ctx: CanvasRenderingContext2D, name: string, rarity: RarityName, sx: number, sy: number, z: number, age: number): void {
  const colour = RARITY_COLOUR[rarity] ?? RARITY_COLOUR.common;
  const s = 0.92 + 0.08 * Math.sin(age * 3.6);
  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.7 + 0.3 * Math.sin(age * 3.6));
  const hw = (32 - 8) * z * s;
  const hh = (16 - 4) * z * s;
  poly(ctx, [sx, sy - hh, sx + hw, sy, sx, sy + hh, sx - hw, sy]);
  ctx.globalAlpha *= 0.55;
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(1.5, 2 * z);
  ctx.stroke();
  // A light beam for rare and epic.
  if (rarity === 'rare' || rarity === 'epic') {
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(sx, sy - 80 * z, sx, sy);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, colour);
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = g;
    ctx.fillRect(sx - 7 * z, sy - 80 * z, 14 * z, 80 * z);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  ctx.font = `bold ${Math.max(11, Math.round(11 * z))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1a1814';
  ctx.lineJoin = 'round';
  const label = `${RARITY_MARK[rarity] ? `${RARITY_MARK[rarity]} ` : ''}${name}`;
  ctx.strokeText(label, sx, sy - 16 * z - 4);
  ctx.fillStyle = colour;
  ctx.fillText(label, sx, sy - 16 * z - 4);
  ctx.restore();
}
