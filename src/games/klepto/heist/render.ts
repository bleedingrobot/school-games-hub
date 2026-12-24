/**
 * Draws a mansion on a canvas, looking like the original KleptoKitty (walls in the mansion's palette with a brick face
 * underneath, a speckled floor, the cat's slide trail, torch beams, red lasers), with painted pictures in place of the
 * original's 8-pixel sprites where they are painted (docs/KLEPTO-ART-PLAN.md). Until a picture is painted, the original
 * sprite sheet (sheet.gif, from the original game, MIT) stands in.
 */
import type { Mansion, Vec } from './engine';
import type { Palette } from './levels';
import sheetUrl from './sheet.gif';

type RGB = [number, number, number];

/** The original's palettes (public/globals.js): light (wall top), mid (wall face), dark (floor). */
export const PALETTES: Record<Palette, [RGB, RGB, RGB]> = {
  R: [[0.9, 0.6, 0.2], [0.9, 0.4, 0.1], [0.4, 0.2, 0.1]],
  G: [[0.3, 0.7, 0.2], [0.2, 0.5, 0.1], [0.2, 0.3, 0.2]],
  B: [[0.7, 0.86, 0.9], [0.2, 0.6, 0.9], [0, 0.3, 0.5]],
  S: [[0.9, 0.9, 0.8], [0.6, 0.6, 0.5], [0.3, 0.3, 0.2]],
};

const css = ([r, g, b]: RGB, scale = 1, a = 1) => `rgba(${Math.round(r * scale * 255)},${Math.round(g * scale * 255)},${Math.round(b * scale * 255)},${a})`;

/** The original's loot colours (hues), one per painted treasure kind. */
const LOOT_HUES = [0.75, 0, 0.1, 0.5];

// ------------------------------------------------------------------------------------------------ pictures

const painted = import.meta.glob<string>('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const byName = new Map<string, string>(Object.entries(painted).map(([path, url]) => [path.replace(/^.*\/art\//, '').replace(/\.webp$/, ''), url]));

const images = new Map<string, HTMLImageElement>();
function picture(name: string): HTMLImageElement | null {
  const url = name === 'sheet' ? sheetUrl : byName.get(name);
  if (!url) return null;
  let img = images.get(name);
  if (!img) {
    img = new Image();
    img.src = url;
    images.set(name, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** Is a painted picture there (so the stand-in isn't needed)? */
export const hasPainting = (name: string) => byName.has(name);
/** The url of a painted picture, for the menus. */
export const paintingUrl = (name: string) => byName.get(name) ?? null;

/** Starts every picture loading (called once when the game opens). */
export function preloadPictures(): void {
  picture('sheet');
  for (const name of byName.keys()) picture(name);
}

/** The original sheet's 8 px tile i (4 across). */
function drawSheetTile(ctx: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number): boolean {
  const sheet = picture('sheet');
  if (!sheet) return false;
  ctx.drawImage(sheet, (i % 4) * 8, Math.floor(i / 4) * 8, 8, 8, x, y, w, h);
  return true;
}

const tinted = new Map<string, HTMLCanvasElement>();
/** A sheet tile in one colour (the original tints its white sprites). */
function tintedTile(i: number, colour: string): HTMLCanvasElement | null {
  const id = `${i}:${colour}`;
  const kept = tinted.get(id);
  if (kept) return kept;
  const sheet = picture('sheet');
  if (!sheet) return null;
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 8;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(sheet, (i % 4) * 8, Math.floor(i / 4) * 8, 8, 8, 0, 0, 8, 8);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = colour;
  g.fillRect(0, 0, 8, 8);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(sheet, (i % 4) * 8, Math.floor(i / 4) * 8, 8, 8, 0, 0, 8, 8);
  tinted.set(id, c);
  return c;
}

// ------------------------------------------------------------------------------------------------ the view

export interface View {
  /** Tile size in canvas pixels. */
  tile: number;
  /** The world point at the middle of the canvas. */
  centre: Vec;
  width: number;
  height: number;
}

/** How big a tile is: about the original's 13.5 by 24 tiles on a phone, closer in on big screens. */
export function tileSize(width: number, height: number): number {
  return Math.max(Math.min(width / 13.5, height / 24), Math.min(width, height) / 16);
}

/** `topPad` is canvas pixels covered by buttons at the top: the camera may go that far past the top wall. */
export function viewFor(m: Mansion, width: number, height: number, focus: Vec, topPad = 0, rail = 0): View {
  // A phone held sideways: the whole mansion, between two rails that hold the buttons and chips.
  if (rail > 0) return { tile: Math.min((width - rail * 2) / m.width, height / m.height), width, height, centre: { x: m.width / 2, y: m.height / 2 } };
  const tile = tileSize(width, height);
  const pad = topPad / tile;
  const halfW = width / tile / 2;
  const halfH = height / tile / 2;
  const clampAxis = (v: number, half: number, size: number) => (size <= half * 2 ? size / 2 : Math.min(Math.max(v, half), size - half));
  return { tile, width, height, centre: { x: clampAxis(focus.x, halfW, m.width), y: clampAxis(focus.y, halfH, m.height + pad) } };
}

const toScreen = (v: View, p: Vec) => ({ x: (p.x - v.centre.x) * v.tile + v.width / 2, y: v.height / 2 - (p.y - v.centre.y) * v.tile });

/** The mansion's floor and walls, drawn once at a tile size (redrawn when the size changes or a painting arrives). */
export class Backdrop {
  private canvas: HTMLCanvasElement | null = null;
  private key = '';

  constructor(private m: Mansion, private palette: Palette) {}

  get(tile: number): HTMLCanvasElement | null {
    const t = Math.max(4, Math.round(tile));
    const ready = [`floor-${this.palette}`, `wall-${this.palette}`, `face-${this.palette}`].map((n) => (picture(n) ? '1' : '0')).join('') + (picture('sheet') ? 's' : '');
    const key = `${t}:${ready}`;
    if (this.canvas && key === this.key) return this.canvas;
    const c = document.createElement('canvas');
    c.width = this.m.width * t;
    c.height = this.m.height * t;
    const g = c.getContext('2d');
    if (!g) return null;
    g.imageSmoothingEnabled = true;
    const [light, mid, dark] = PALETTES[this.palette];
    const H = this.m.height;
    const yOf = (row: number) => (H - 1 - row) * t;
    // Floor: painted, or the original's 2 by 2 speckled squares.
    const floor = picture(`floor-${this.palette}`);
    if (floor) {
      const pat = g.createPattern(floor, 'repeat');
      if (pat) {
        pat.setTransform(new DOMMatrix().scale((t * 4) / floor.naturalWidth));
        g.fillStyle = pat;
        g.fillRect(0, 0, c.width, c.height);
      }
    } else {
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let y = 0; y < H; y += 2) {
        for (let x = 0; x < this.m.width; x += 2) {
          g.fillStyle = css(dark, 0.75 + rnd() * 0.25);
          g.fillRect(x * t, yOf(y + 1), t * 2, t * 2);
        }
      }
    }
    // Walls: a top, and a brick face on the floor tile under a wall (the original's 3/4 look).
    const wall = picture(`wall-${this.palette}`);
    const face = picture(`face-${this.palette}`);
    const wallPat = wall ? g.createPattern(wall, 'repeat') : null;
    wallPat?.setTransform(new DOMMatrix().scale((t * 4) / (wall as HTMLImageElement).naturalWidth));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < this.m.width; x++) {
        if (!this.m.walls[y][x]) continue;
        g.fillStyle = wallPat ?? css(light);
        g.fillRect(x * t, yOf(y), t, t);
        if (y > 0 && !this.m.walls[y - 1][x]) {
          if (face) g.drawImage(face, x * t, yOf(y - 1), t, t);
          else {
            const brick = tintedTile(this.palette === 'R' || this.palette === 'B' ? 9 : 8, css(mid));
            if (brick) g.drawImage(brick, x * t, yOf(y - 1), t, t);
            else {
              g.fillStyle = css(mid);
              g.fillRect(x * t, yOf(y - 1), t, t);
            }
          }
        }
      }
    }
    this.canvas = c;
    this.key = key;
    return c;
  }
}

export interface DrawOptions {
  /** The look the cat is wearing (its painted hat, or its emoji until painted), if any. */
  hat: { id: string; emoji: string } | null;
  /** Seconds since the page opened (for bobbing and glints). */
  now: number;
}

/** One frame of the mansion. */
export function drawMansion(ctx: CanvasRenderingContext2D, m: Mansion, backdrop: Backdrop, v: View, o: DrawOptions): void {
  const T = v.tile;
  ctx.fillStyle = '#141634';
  ctx.fillRect(0, 0, v.width, v.height);
  const bg = backdrop.get(T);
  const origin = toScreen(v, { x: 0, y: m.height });
  if (bg) ctx.drawImage(bg, origin.x, origin.y, m.width * T, m.height * T);

  const at = (p: Vec) => toScreen(v, p);
  const t = o.now;

  // The way out.
  {
    const p = at({ x: m.exit.x + 0.5, y: m.exit.y + 0.5 });
    const open = m.hasKey;
    const pic = picture(open ? 'exit-open' : 'exit-shut');
    if (pic) drawPic(ctx, pic, p.x, p.y, T * 1.15, false);
    else {
      ctx.fillStyle = '#000';
      ctx.fillRect(p.x - T / 2, p.y - T / 2, T, T);
      ctx.fillStyle = open ? '#ff0' : 'rgb(153,102,25)';
      ctx.fillRect(p.x - T * 0.4, p.y - T * 0.4, T * 0.8, T * 0.8);
      if (!open) {
        ctx.fillStyle = '#000';
        ctx.fillRect(p.x - T * 0.3, p.y - T * 0.1, T * 0.2, T * 0.2);
      } else {
        const s = Math.abs(Math.sin(t * 2)) * 0.8;
        ctx.fillStyle = '#f80';
        ctx.fillRect(p.x - (T * s) / 2, p.y - (T * s) / 2, T * s, T * s);
      }
    }
    if (open) glow(ctx, p.x, p.y, T * 0.9, 'rgba(255,220,80,0.35)');
  }

  // Spikes (all rise together).
  const wave = m.spikeWave();
  for (const s of m.spikes) {
    const p = at({ x: s.x + 0.5, y: s.y + 0.5 });
    if (wave <= 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ellipse(ctx, p.x - T * 0.25, p.y + T * 0.2, T * 0.25, T * 0.1);
      ellipse(ctx, p.x + T * 0.25, p.y + T * 0.2, T * 0.25, T * 0.1);
      continue;
    }
    const h = T * wave;
    const pic = picture('spike');
    const lift = (1 - wave) * T * 0.3;
    if (pic) ctx.drawImage(pic, p.x - T / 2, p.y + T * 0.45 - h - lift + T * 0.05, T, h);
    else drawSheetTile(ctx, 5, p.x - T / 2, p.y + T / 2 - h - lift, T, h);
  }

  // Loot, each with the original's glint.
  for (const l of m.loot) {
    if (l.taken) continue;
    const p = at({ x: l.x + 0.5, y: l.y + 0.5 });
    shadow(ctx, p.x, p.y + T * 0.4, T * 0.4, T * 0.12);
    const pic = picture(`gem-${l.kind}`);
    if (pic) drawPic(ctx, pic, p.x, p.y, T * 0.95, false);
    else {
      const gem = tintedTile(11, hsl(LOOT_HUES[l.kind], 1, 0.6));
      if (gem) ctx.drawImage(gem, p.x - T * 0.45, p.y - T * 0.35, T * 0.9, T * 0.7);
    }
    const phase = Math.sin(t * 2 + l.x * 0.7 + l.y * 1.3);
    if (Math.cos(t * 2 + l.x * 0.7 + l.y * 1.3) > 0) {
      const off = Math.max(-0.2, Math.min(0.2, phase * 0.5)) * T;
      ctx.fillStyle = '#fff';
      ctx.fillRect(p.x + off - T * 0.1, p.y - off - T * 0.1, T * 0.2, T * 0.2);
      if (off >= 0.19 * T) {
        ctx.fillRect(p.x + off - T * 0.3, p.y - off - T * 0.05, T * 0.6, T * 0.1);
        ctx.fillRect(p.x + off - T * 0.05, p.y - off - T * 0.3, T * 0.1, T * 0.6);
      }
    }
  }

  // The key: bobbing, then flying off once taken.
  if (!m.hasKey || m.keyFlight < 50) {
    const fly = m.hasKey ? m.keyFlight : 0;
    const p = at({ x: m.key.x + 0.5 + fly * 0.5, y: m.key.y + 0.5 + fly * 0.4 + (m.hasKey ? 0 : Math.sin(t * 3) * 0.08) });
    if (!m.hasKey) shadow(ctx, p.x, p.y + T * 0.45, T * 0.35, T * 0.1);
    const pic = picture('key');
    if (pic) drawPic(ctx, pic, p.x, p.y, T * 1.05, false);
    else drawSheetTile(ctx, 3, p.x - T / 2, p.y - T / 2, T, T);
    if (!m.hasKey) glow(ctx, p.x, p.y, T * 0.8, 'rgba(255,230,120,0.25)');
  }

  // Cameras and their lasers.
  for (const cam of m.cameras) {
    const a = at(cam.pos);
    const b = at(cam.end);
    ctx.strokeStyle = 'rgba(255,0,0,1)';
    ctx.lineWidth = T * 0.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    if (cam.hitWall) {
      ctx.fillStyle = '#f00';
      ellipse(ctx, b.x, b.y, T * 0.3, T * 0.3);
    }
    const pic = picture('camera');
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(-cam.angle);
    if (pic) drawPic(ctx, pic, 0, 0, T * 0.95, false);
    else drawSheetTile(ctx, 12, -T * 0.4, -T * 0.4, T * 0.8, T * 0.8);
    ctx.restore();
  }

  // Guard dogs: torch beam while on patrol, red while chasing.
  const dogPic = picture('dog');
  for (const dog of m.dogs) {
    const p = at(dog.pos);
    if (!dog.chasing && m.frame >= 5) {
      const s = at(dog.sight);
      ctx.strokeStyle = 'rgba(230,204,102,0.5)';
      ctx.lineWidth = T * 0.5;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(s.x - dog.facing * T * 0.5, s.y);
      ctx.stroke();
      glow(ctx, s.x - dog.facing * T * 0.25, s.y, T * 0.6, 'rgba(230,204,102,0.55)');
    }
    shadow(ctx, p.x, p.y + T * 0.45, T * 0.45, T * 0.13);
    const bob = Math.sin(t * 30 + dog.start.x) > 0 ? 1 : 0;
    if (dogPic) {
      ctx.save();
      if (dog.chasing) ctx.filter = 'sepia(1) saturate(6) hue-rotate(-50deg)';
      drawPic(ctx, dogPic, p.x, p.y - bob * T * 0.04, T * 1.25, dog.facing < 0);
      ctx.restore();
    } else {
      const tile = tintedTile(13 + bob, dog.chasing ? '#f00' : '#fff');
      if (tile) drawFlipped(ctx, tile, p.x, p.y, T * 0.9, dog.facing < 0);
      ctx.fillStyle = dog.chasing ? '#000' : '#f00';
      ctx.fillRect(p.x + (dog.facing < 0 ? -0.5 : -0.1) * T, p.y - T * 0.25, T * 0.6, T * 0.3 * 0.5);
    }
    if (dog.chasing) bang(ctx, p.x, p.y - T * 0.95, T);
  }

  // The cat.
  const c = m.catPos();
  const p = at(c);
  if (m.dead) {
    const pic = picture('cat');
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.PI / 2);
    ctx.globalAlpha = 0.85;
    if (pic) {
      ctx.filter = 'brightness(0.25)';
      drawPic(ctx, pic, 0, 0, T * 1.2, false);
    } else drawSheetTile(ctx, 2, -T * 0.6, -T * 0.6, T * 1.2, T * 1.2);
    ctx.restore();
  } else if (!m.out) {
    const blink = m.safeFrames > 0 && Math.floor(m.safeFrames / 6) % 2 === 0;
    if (m.moving) {
      // The original's speed lines behind a sliding cat.
      const [dx, dy] = m.dir === 'left' ? [-1, 0] : m.dir === 'right' ? [1, 0] : m.dir === 'up' ? [0, 1] : [0, -1];
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = T * 0.2;
      for (const [len, off] of [[1.6, 0], [0.9, 0.3]] as const) {
        const a = at({ x: c.x + (dy ? off : 0), y: c.y + (dx ? off : 0) });
        const b = at({ x: c.x - dx * len + (dy ? off : 0), y: c.y - dy * len + (dx ? off : 0) });
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    shadow(ctx, p.x, p.y + T * 0.38, T * 0.45, T * 0.13);
    if (!blink) {
      const pic = picture('cat');
      const hop = m.moving ? Math.abs(Math.sin(t * 25)) * T * 0.06 : Math.sin(t * 3) * T * 0.015;
      if (pic) drawPic(ctx, pic, p.x, p.y - T * 0.12 - hop, T * 1.25, m.facingLeft);
      else {
        const frame = m.moving && Math.sin(t * 50) > 0 ? 1 : 0;
        ctx.fillStyle = '#fff';
        ctx.fillRect(p.x + (m.facingLeft ? -0.5 : -0.1) * T, p.y - T * 0.3, T * 0.6, T * 0.2);
        const sheet = picture('sheet');
        if (sheet) {
          ctx.save();
          ctx.translate(p.x, p.y - T * 0.2);
          if (m.facingLeft) ctx.scale(-1, 1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(sheet, frame * 8, 0, 8, 8, -T / 2, -T / 2, T, T);
          ctx.restore();
        }
      }
      if (o.hat) {
        const hat = picture(`looks/${o.hat.id}`);
        const hx = p.x + (m.facingLeft ? -0.12 : 0.12) * T;
        if (hat) drawPic(ctx, hat, hx, p.y - T * 0.72 - hop, T * 0.7, m.facingLeft);
        else {
          ctx.font = `${Math.round(T * 0.55)}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(o.hat.emoji, hx, p.y - T * 0.62 - hop);
        }
      }
    }
    if (m.lockedOut > 0) label(ctx, 'LOCKED', p.x, p.y - T * 1.4, T * 0.8, '#f33');
  }

  // Caught: the screen goes red (as the original).
  if (m.dead) {
    ctx.fillStyle = 'rgba(255,0,0,0.3)';
    ctx.fillRect(0, 0, v.width, v.height);
  }
}

// ------------------------------------------------------------------------------------------------ little helpers

function drawPic(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, size: number, flip: boolean): void {
  const s = size / Math.max(img.naturalWidth, img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  if (!flip) {
    ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawFlipped(ctx: CanvasRenderingContext2D, img: CanvasImageSource, x: number, y: number, size: number, flip: boolean): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  ctx.fill();
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, x, y, rx, ry);
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colour: string): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function bang(ctx: CanvasRenderingContext2D, x: number, y: number, T: number): void {
  label(ctx, '!', x, y, T * 0.9, '#ff3b3b');
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, colour: string): void {
  ctx.save();
  ctx.font = `900 ${Math.round(size)}px "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 5;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}
