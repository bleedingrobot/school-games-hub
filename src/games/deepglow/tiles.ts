// Ported from WYRDLOOM src/fx/tiles.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * The cave's tiles, drawn in code (Canvas 2D paths in place of wyrdloom's Pixi Graphics): floor diamonds in each cave's colours
 * (mossy green, crystal blue, ember orange), chunky wall blocks that stack a tall block on a floor diamond (so they hide what
 * stands behind them, as in wyrdloom), the glowing stairs and the rune doors. Every function draws at screen pixel (sx, sy), the
 * tile's centre, with `z` screen pixels to one iso pixel (TILE_W is 64 iso pixels). A painted tile (art.ts) replaces the drawn
 * one when it has loaded.
 */
import { TILE_H, TILE_W } from '../../../shared/deepglow/iso';
import { caveName, picture } from './art';
import { glow, OUTLINE, paint, poly, sparkle, TAU } from './drawKit';

/** Wyrdloom's WALL_HEIGHT was 22; ours is chunkier so walls read as big friendly blocks. */
export const WALL_HEIGHT = 30;

interface CaveLook {
  floor: [string, string];
  line: string;
  speck: string;
  top: string;
  topLight: string;
  faceL: string;
  faceR: string;
  edge: string;
  /** Glow-worm and crystal light. */
  glow: string;
  void: string;
}

export const CAVE_LOOK: Record<number, CaveLook> = {
  1: { floor: ['#5fae5a', '#4f9c4d'], line: '#2f6b33', speck: '#a6e57a', top: '#8fb86a', topLight: '#c2e88f', faceL: '#5a7a4a', faceR: '#46633c', edge: '#22361f', glow: '#7dffd0', void: '#071a14' },
  2: { floor: ['#4f86d4', '#4277c4'], line: '#1f4a8a', speck: '#c4ecff', top: '#8a9ee8', topLight: '#c2d0ff', faceL: '#4a5aaa', faceR: '#3a468e', edge: '#1a1f4a', glow: '#9fe8ff', void: '#060a22' },
  3: { floor: ['#c8693a', '#b55c32'], line: '#6e2a12', speck: '#ffd27a', top: '#a06a56', topLight: '#d49a7a', faceL: '#6c4438', faceR: '#56362c', edge: '#241210', glow: '#ffb35a', void: '#1a0806' },
};

const look = (cave: number): CaveLook => CAVE_LOOK[cave] ?? CAVE_LOOK[1];

/** A tiny fixed random number per tile (looks only). */
export const tileNoise = (tx: number, ty: number, k = 0): number => {
  let h = (tx * 374761393 + ty * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** The floor diamond's path (wyrdloom makeFloorSprite). */
function diamond(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, inset = 0): void {
  const hw = (TILE_W / 2 - inset) * z;
  const hh = (TILE_H / 2 - inset / 2) * z;
  poly(ctx, [sx, sy - hh, sx + hw, sy, sx, sy + hh, sx - hw, sy]);
}

export function drawFloor(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, cave: number, tx: number, ty: number): void {
  const img = picture(`tiles/${caveName(cave)}-floor`);
  if (img) {
    ctx.drawImage(img, sx - (TILE_W / 2) * z, sy - (TILE_H / 2) * z, TILE_W * z, TILE_H * z);
    return;
  }
  const c = look(cave);
  diamond(ctx, sx, sy, z);
  ctx.fillStyle = (tx + ty) % 2 === 0 ? c.floor[0] : c.floor[1];
  ctx.fill();
  ctx.strokeStyle = c.line;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = Math.max(1, z);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // A few specks: moss tufts, crystal glints or ember cracks.
  const n = tileNoise(tx, ty);
  if (n < 0.55) {
    const ox = (tileNoise(tx, ty, 1) - 0.5) * TILE_W * 0.5 * z;
    const oy = (tileNoise(tx, ty, 2) - 0.5) * TILE_H * 0.45 * z;
    ctx.fillStyle = c.speck;
    if (cave === 3) {
      ctx.strokeStyle = c.speck;
      ctx.lineWidth = Math.max(1, 1.6 * z);
      ctx.beginPath();
      ctx.moveTo(sx + ox - 6 * z, sy + oy);
      ctx.lineTo(sx + ox - 1 * z, sy + oy - 2 * z);
      ctx.lineTo(sx + ox + 4 * z, sy + oy + 1 * z);
      ctx.stroke();
    } else if (cave === 2) {
      sparkle(ctx, sx + ox, sy + oy, 3 * z, c.speck);
    } else {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(sx + ox + (i - 1) * 3 * z, sy + oy - Math.abs(i - 1) * z, 1.8 * z, 1.2 * z, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
}

/** A wall block (wyrdloom makeWallSprite: two side faces, then the top diamond). `alpha` < 1 when it stands in front of the hero. */
export function drawWall(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, cave: number, tx: number, ty: number, alpha = 1, lowFront = false): void {
  const H = (lowFront ? WALL_HEIGHT * 0.45 : WALL_HEIGHT) * z;
  const hw = (TILE_W / 2) * z;
  const hh = (TILE_H / 2) * z;
  ctx.save();
  ctx.globalAlpha = alpha;
  const img = picture(`tiles/${caveName(cave)}-wall`);
  if (img) {
    const w = TILE_W * z;
    const h = w * (img.naturalHeight / img.naturalWidth);
    ctx.drawImage(img, sx - w / 2, sy + hh - h, w, h);
    ctx.restore();
    return;
  }
  const c = look(cave);
  const lw = Math.max(1, 1.4 * z);
  // Left face, then right face.
  poly(ctx, [sx - hw, sy, sx, sy + hh, sx, sy + hh - H, sx - hw, sy - H]);
  paint(ctx, c.faceL, c.edge, lw);
  poly(ctx, [sx + hw, sy, sx, sy + hh, sx, sy + hh - H, sx + hw, sy - H]);
  paint(ctx, c.faceR, c.edge, lw);
  // Stone lines on the faces.
  ctx.strokeStyle = c.edge;
  ctx.globalAlpha = alpha * 0.35;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(sx - hw, sy - H * 0.5);
  ctx.lineTo(sx, sy + hh - H * 0.5);
  ctx.lineTo(sx + hw, sy - H * 0.5);
  ctx.stroke();
  ctx.globalAlpha = alpha;
  // Top diamond with a soft light edge.
  poly(ctx, [sx, sy - hh - H, sx + hw, sy - H, sx, sy + hh - H, sx - hw, sy - H]);
  paint(ctx, c.top, c.edge, lw);
  poly(ctx, [sx, sy - hh - H + 3 * z, sx + hw - 8 * z, sy - H, sx, sy - H - hh + 9 * z, sx - hw + 8 * z, sy - H]);
  ctx.fillStyle = c.topLight;
  ctx.globalAlpha = alpha * 0.55;
  ctx.fill();
  ctx.globalAlpha = alpha;
  // Crystal Deep walls grow crystals; Ember Depths walls have glowing seams; Mossglow walls have moss.
  const n = tileNoise(tx, ty, 3);
  if (cave === 2 && n < 0.35) {
    const cx = sx + (tileNoise(tx, ty, 4) - 0.5) * hw;
    const cy = sy - H - 2 * z;
    poly(ctx, [cx - 4 * z, cy, cx, cy - 14 * z, cx + 4 * z, cy]);
    paint(ctx, '#bfe9ff', OUTLINE, Math.max(1, z));
    poly(ctx, [cx + 3 * z, cy + 1 * z, cx + 7 * z, cy - 8 * z, cx + 9 * z, cy + 1 * z]);
    paint(ctx, '#e3a8ff', OUTLINE, Math.max(1, z));
  } else if (cave === 3 && n < 0.3) {
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = Math.max(1, 2 * z);
    ctx.beginPath();
    ctx.moveTo(sx - hw * 0.7, sy - H * 0.8);
    ctx.lineTo(sx - hw * 0.45, sy - H * 0.45);
    ctx.lineTo(sx - hw * 0.25, sy - H * 0.2);
    ctx.stroke();
  } else if (cave === 1 && n < 0.45) {
    ctx.fillStyle = '#8fd06a';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(sx - hw * 0.6 + i * hw * 0.4, sy - H + 2 * z + (i % 2) * 2 * z, 5 * z, 2.6 * z, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** The dark beyond the map edge, under walls (keeps the void from looking like a hole). */
export function drawVoid(ctx: CanvasRenderingContext2D, w: number, h: number, cave: number): void {
  const c = look(cave);
  ctx.fillStyle = c.void;
  ctx.fillRect(0, 0, w, h);
}

/**
 * The far-off cave painted into the darkness (the renderer's dark layer, before the lantern and rooms are cut out of it):
 * the cave's own backdrop (back/play-<cave>.webp), faint and drifting a little with the camera so it reads as far away,
 * with a dark edge so the lit rooms stay the brightest thing on screen. `camX`/`camY` are the camera in world pixels.
 */
export function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, cave: number, camX: number, camY: number, alpha: number): void {
  const c = look(cave);
  const img = picture(`back/play-${caveName(cave)}`);
  if (!img) return;
  // Cover the screen with room to drift: 12% bigger than cover, moved by 4% of the camera, held inside the margin.
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * 1.12;
  const iw = img.naturalWidth * scale;
  const ih = img.naturalHeight * scale;
  const mx = (iw - w) / 2;
  const my = (ih - h) / 2;
  const dx = Math.max(-mx, Math.min(mx, -camX * 0.04));
  const dy = Math.max(-my, Math.min(my, -camY * 0.04));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (w - iw) / 2 + dx, (h - ih) / 2 + dy, iw, ih);
  ctx.restore();
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, c.void);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** The glowing stairs down: a hole with steps and a light column. `shown` false on a boss floor before the boss falls. */
export function drawStairs(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, time: number, shown = true): void {
  if (!shown) return;
  const img = picture('props/stairs');
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  glow(ctx, sx, sy, 46 * z * pulse, 'rgba(255, 236, 140, 0.55)');
  if (img) {
    const w = TILE_W * z;
    ctx.drawImage(img, sx - w / 2, sy - (TILE_H / 2) * z - 6 * z, w, w * (img.naturalHeight / img.naturalWidth));
    return;
  }
  // Steps going down into the floor (three shrinking diamonds).
  const steps = ['#fff3b0', '#ffd65a', '#d9902a', '#5a3410'];
  for (let i = 0; i < steps.length; i++) {
    diamond(ctx, sx + i * 3 * z, sy + i * 1.5 * z, z, 4 + i * 6);
    paint(ctx, steps[i], '#6a3a08', Math.max(1, z));
  }
  // Light column.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(sx, sy - 60 * z, sx, sy);
  g.addColorStop(0, 'rgba(255, 240, 150, 0)');
  g.addColorStop(1, `rgba(255, 230, 120, ${0.45 * pulse})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(sx - 16 * z, sy);
  ctx.lineTo(sx - 10 * z, sy - 60 * z);
  ctx.lineTo(sx + 10 * z, sy - 60 * z);
  ctx.lineTo(sx + 16 * z, sy);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const k = (time * 0.6 + i / 4) % 1;
    sparkle(ctx, sx + Math.sin(i * 2.1 + time) * 9 * z, sy - k * 56 * z, 3 * z * (1 - k), '#fff8d0');
  }
  ctx.restore();
}

/**
 * A rune door across a corridor tile: a chunky stone arch with a glowing rune slab. `across` is true when the corridor runs
 * along tx (the slab faces down-left), false when it runs along ty. Open doors are an empty arch.
 */
export function drawDoor(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, time: number, open: boolean, across: boolean, tries = 0): void {
  const H = WALL_HEIGHT * 1.25 * z;
  const hw = (TILE_W / 2) * z;
  const hh = (TILE_H / 2) * z;
  const d = across ? 1 : -1;
  const pulse = 0.65 + 0.35 * Math.sin(time * 4);
  if (!open) {
    const img = picture('props/door');
    if (img) {
      glow(ctx, sx, sy - H * 0.5, 40 * z * pulse, 'rgba(160, 120, 255, 0.6)');
      const w = TILE_W * z;
      ctx.save();
      if (!across) {
        ctx.translate(sx, 0);
        ctx.scale(-1, 1);
        ctx.translate(-sx, 0);
      }
      ctx.drawImage(img, sx - w / 2, sy + hh - w * (img.naturalHeight / img.naturalWidth), w, w * (img.naturalHeight / img.naturalWidth));
      ctx.restore();
      return;
    }
    glow(ctx, sx, sy - H * 0.5, 44 * z * pulse, 'rgba(170, 120, 255, 0.55)');
    // The slab: a thick panel along the tile's middle line.
    const ax = sx - d * hw * 0.5;
    const ay = sy - hh * 0.5;
    const bx = sx + d * hw * 0.5;
    const by = sy + hh * 0.5;
    poly(ctx, [ax, ay, bx, by, bx, by - H, ax, ay - H]);
    const g = ctx.createLinearGradient(sx, sy - H, sx, sy);
    g.addColorStop(0, '#8a6ae0');
    g.addColorStop(1, '#4a2f9a');
    paint(ctx, g, OUTLINE, Math.max(1.5, 2 * z));
    // Glowing runes, fewer as tries are used up (a crack shows instead).
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(160, 255, 240, ${0.6 + 0.4 * pulse})`;
    ctx.lineWidth = Math.max(1.5, 2.2 * z);
    ctx.lineCap = 'round';
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2 - H * 0.55;
    ctx.beginPath();
    ctx.arc(mx, my, 6 * z, 0, TAU);
    ctx.moveTo(mx, my - 11 * z);
    ctx.lineTo(mx, my + 11 * z);
    ctx.moveTo(mx - 8 * z, my - 4 * z * d);
    ctx.lineTo(mx + 8 * z, my + 4 * z * d);
    ctx.stroke();
    ctx.restore();
    if (tries > 0) {
      ctx.strokeStyle = '#1a0c3a';
      ctx.lineWidth = Math.max(1, 1.6 * z);
      ctx.beginPath();
      ctx.moveTo(mx - 2 * z, my - H * 0.35);
      ctx.lineTo(mx + 3 * z, my - H * 0.15);
      ctx.lineTo(mx - 1 * z, my);
      if (tries > 1) ctx.lineTo(mx + 4 * z, my + H * 0.25);
      ctx.stroke();
    }
  }
  // The two posts and lintel (always).
  for (const k of [-1, 1]) {
    const px = sx + k * d * hw * 0.55;
    const py = sy + k * hh * 0.55;
    poly(ctx, [px - 5 * z, py, px + 5 * z, py, px + 5 * z, py - H - 4 * z, px - 5 * z, py - H - 4 * z]);
    paint(ctx, '#7a6a88', OUTLINE, Math.max(1, 1.5 * z));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    sparkle(ctx, px, py - H * 0.6, 3 * z * (open ? 0.6 : pulse), '#b8a0ff');
    ctx.restore();
  }
  const lx0 = sx - d * hw * 0.62;
  const ly0 = sy - hh * 0.62 - H - 4 * z;
  const lx1 = sx + d * hw * 0.62;
  const ly1 = sy + hh * 0.62 - H - 4 * z;
  poly(ctx, [lx0, ly0 - 6 * z, lx1, ly1 - 6 * z, lx1, ly1 + 2 * z, lx0, ly0 + 2 * z]);
  paint(ctx, '#9a88aa', OUTLINE, Math.max(1, 1.5 * z));
}

/** Glow-worm dots hanging on wall tops and the dark: little blue-green lights that twinkle (Waitomo style). Drawn with 'lighter'. */
export function drawGlowWorms(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, cave: number, tx: number, ty: number, time: number): void {
  const n = tileNoise(tx, ty, 7);
  if (n > 0.5) return;
  const c = look(cave);
  const count = 1 + Math.floor(n * 6);
  for (let i = 0; i < count; i++) {
    const ox = (tileNoise(tx, ty, 10 + i) - 0.5) * TILE_W * 0.8 * z;
    const oy = -WALL_HEIGHT * z - (tileNoise(tx, ty, 20 + i) * 26 + 4) * z;
    const tw = 0.5 + 0.5 * Math.sin(time * (1.2 + n) + i * 1.9 + tx);
    ctx.globalAlpha = 0.35 + 0.65 * tw;
    ctx.fillStyle = c.glow;
    ctx.beginPath();
    ctx.arc(sx + ox, sy + oy, Math.max(0.8, 1.6 * z), 0, TAU);
    ctx.fill();
    // A thin silk thread below some of them.
    if (i % 2 === 0) {
      ctx.globalAlpha = 0.25 * tw;
      ctx.strokeStyle = c.glow;
      ctx.lineWidth = Math.max(0.5, 0.6 * z);
      ctx.beginPath();
      ctx.moveTo(sx + ox, sy + oy);
      ctx.lineTo(sx + ox, sy + oy + 8 * z);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
