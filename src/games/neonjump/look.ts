/**
 * How things look, shared by the run, the Workshop and the map: each level's neon colours, the Workshop looks as colours,
 * the glow sprites (pre-rendered once, so the run never needs shadowBlur on many shapes each frame) and Bit Bot himself,
 * the painted robot with his looks laid over it in code (or a drawn stand-in until the picture loads).
 */
import type { Wearing } from '../../../shared/neonjump/collection';
import { picture } from './art';

/** Each level's neon: line colour, second colour, and the faint fill inside solid blocks. */
export const LEVEL_TINT: Record<string, { a: string; b: string; fill: string }> = {
  '1': { a: '#3ef0ff', b: '#62ff9a', fill: 'rgba(30, 140, 170, 0.16)' },
  '2': { a: '#3ef0ff', b: '#ff3fd8', fill: 'rgba(40, 120, 190, 0.16)' },
  '3': { a: '#ff3fd8', b: '#3ef0ff', fill: 'rgba(150, 40, 150, 0.16)' },
  '4': { a: '#ff4d6d', b: '#ff3fd8', fill: 'rgba(170, 30, 60, 0.16)' },
  '5': { a: '#ffa23e', b: '#3ef0ff', fill: 'rgba(170, 90, 30, 0.16)' },
  '6': { a: '#ff7a3e', b: '#ff3fd8', fill: 'rgba(170, 60, 30, 0.16)' },
  '7': { a: '#3ef0ff', b: '#a66bff', fill: 'rgba(60, 60, 170, 0.18)' },
  '8': { a: '#8fd8ff', b: '#ffffff', fill: 'rgba(80, 130, 190, 0.16)' },
  '9': { a: '#62ff9a', b: '#ff3fd8', fill: 'rgba(30, 120, 70, 0.18)' },
  '10': { a: '#ff3fd8', b: '#ffd23e', fill: 'rgba(150, 30, 120, 0.18)' },
};
export const tintOf = (level: string) => LEVEL_TINT[level] ?? LEVEL_TINT['1'];

/** Visor colours by look id (the rainbow one cycles). */
export const VISOR: Record<string, string> = {
  'visor-cyan': '#3ef0ff', 'visor-magenta': '#ff3fd8', 'visor-lime': '#9dff3e', 'visor-red': '#ff3e4d',
  'visor-white': '#ffffff', 'visor-gold': '#ffd23e', 'visor-violet': '#9b5cff', 'visor-rainbow': '#ff3fd8',
};
/** Shell tints (null: the painting as it is). */
export const SHELL: Record<string, string | null> = {
  'shell-classic': null, 'shell-chrome': '#b8c6dc', 'shell-carbon': '#3d3a55', 'shell-neon': '#3ef0ff', 'shell-glitch': '#8f3dff', 'shell-gold': '#ffc23a',
};
export const TRAIL: Record<string, string> = {
  'trail-line': '#3ef0ff', 'trail-pixels': '#ff3fd8', 'trail-sparks': '#ff9a3e', 'trail-rainbow': '#ff3fd8', 'trail-flames': '#4d8bff', 'trail-code': '#62ff9a',
};
export const ANTENNA_COLOUR: Record<string, string> = {
  'antenna-spark': '#ffe14d', 'antenna-dish': '#3ef0ff', 'antenna-heart': '#ff4d8d', 'antenna-bolt': '#ffd23e', 'antenna-star': '#ff3fd8', 'antenna-crown': '#ffc23a',
};

export const rainbow = (time: number, offset = 0) => `hsl(${Math.floor((time * 120 + offset) % 360)}, 100%, 62%)`;

/* ---------------------------------------------------------------------------------------------- glow sprites ---- */

const glows = new Map<string, HTMLCanvasElement>();

/** A soft round glow of `colour`, 64 px, drawn with 'lighter' to make light. Made once per colour. */
export function glowSprite(colour: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  let g = glows.get(colour);
  if (!g) {
    g = document.createElement('canvas');
    g.width = g.height = 64;
    const c = g.getContext('2d');
    if (c) {
      const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, colour);
      grad.addColorStop(0.25, colour);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = 1;
      c.fillStyle = grad;
      c.fillRect(0, 0, 64, 64);
      // A white-hot middle.
      const hot = c.createRadialGradient(32, 32, 0, 32, 32, 10);
      hot.addColorStop(0, 'rgba(255,255,255,0.9)');
      hot.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hot;
      c.fillRect(0, 0, 64, 64);
    }
    glows.set(colour, g);
  }
  return g;
}

/** Draws a glow of `colour` centred at (x, y), `r` px across its half. */
export function glow(ctx: CanvasRenderingContext2D, colour: string, x: number, y: number, r: number, alpha = 1): void {
  const g = glowSprite(colour);
  if (!g || r <= 0 || alpha <= 0) return;
  const op = ctx.globalCompositeOperation;
  const a = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a * Math.min(1, alpha);
  ctx.drawImage(g, x - r, y - r, r * 2, r * 2);
  ctx.globalCompositeOperation = op;
  ctx.globalAlpha = a;
}

/* ------------------------------------------------------------------------------------------------- Bit Bot ---- */

/** Where things are on each painting (source pixels): the crop, the visor and the top of the head. */
const POSES = {
  run: { path: 'hero/bitbot', sx: 130, sy: 0, sw: 254, sh: 333, visor: [115, 58, 108, 95], head: 0.1 },
  jump: { path: 'hero/bitbot-jump', sx: 0, sy: 0, sw: 293, sh: 384, visor: [128, 52, 95, 92], head: 0.1 },
} as const;
export type BotPose = keyof typeof POSES;

const dressed = new Map<string, HTMLCanvasElement>();

/** The painting with the shell and visor colours laid over it (cached per look). Null until the picture loads. */
function dressedBot(pose: BotPose, shell: string | null, visor: string | null): HTMLCanvasElement | HTMLImageElement | null {
  const p = POSES[pose];
  const img = picture(p.path);
  if (!img) return null;
  const key = `${pose}|${shell}|${visor}`;
  let out = dressed.get(key);
  if (out) return out;
  out = document.createElement('canvas');
  out.width = p.sw;
  out.height = p.sh;
  const c = out.getContext('2d');
  if (!c) return img;
  c.drawImage(img, p.sx, p.sy, p.sw, p.sh, 0, 0, p.sw, p.sh);
  if (shell) {
    c.globalCompositeOperation = 'color';
    c.fillStyle = shell;
    c.fillRect(0, 0, p.sw, p.sh);
  }
  if (visor) {
    const [vx, vy, vw, vh] = p.visor;
    c.globalCompositeOperation = 'color';
    c.fillStyle = visor;
    c.fillRect(vx, vy, vw, vh);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.25;
    c.fillRect(vx + vw * 0.1, vy + vh * 0.15, vw * 0.8, vh * 0.7);
    c.globalAlpha = 1;
  }
  // Keep only the robot's own pixels.
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(img, p.sx, p.sy, p.sw, p.sh, 0, 0, p.sw, p.sh);
  c.globalCompositeOperation = 'source-over';
  if (dressed.size > 40) dressed.clear();
  dressed.set(key, out);
  return out;
}

export interface BotLook {
  wearing: Wearing;
  /** Seconds, for the rainbow visor and the glitch flicker. */
  time: number;
  /** The Century Club Abacus Bot look (a local choice, never sent to the server). */
  abacus?: boolean;
}

/** Abacus Bot is kept in this browser only; it is a look, not something the server checks. */
const ABACUS_KEY = 'neonjump-abacus';
export const abacusWorn = (): boolean => {
  try { return localStorage.getItem(ABACUS_KEY) === '1'; } catch { return false; }
};
export const setAbacusWorn = (on: boolean): void => {
  try { localStorage.setItem(ABACUS_KEY, on ? '1' : '0'); } catch { /* private mode: not kept */ }
};

const BEAD_ROWS = ['#ff3fd8', '#3ef0ff', '#ffd23e'];
/** Stand-in Abacus Bot trim: a wooden frame over his middle with three rows of sliding beads. Origin at his feet. */
function drawAbacusBeads(ctx: CanvasRenderingContext2D, h: number, time: number): void {
  const s = h / 10;
  const x0 = -2 * s, w = 4 * s, y0 = -5.4 * s;
  ctx.save();
  ctx.fillStyle = 'rgba(80, 40, 10, 0.55)';
  ctx.strokeStyle = '#ffd89a';
  ctx.lineWidth = Math.max(1.2, s * 0.25);
  ctx.fillRect(x0, y0, w, 2.6 * s);
  ctx.strokeRect(x0, y0, w, 2.6 * s);
  BEAD_ROWS.forEach((c, r) => {
    const y = y0 + (0.5 + r * 0.8) * s;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 + w, y);
    ctx.stroke();
    ctx.fillStyle = c;
    for (let i = 0; i < 4; i++) {
      // Beads slide a little, each row at its own pace.
      const slide = Math.sin(time * (1 + r * 0.4) + i) * 0.15 * s;
      ctx.beginPath();
      ctx.arc(x0 + (0.6 + i * 0.9) * s + slide, y, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function visorColour(look: BotLook): string {
  return look.wearing.visor === 'visor-rainbow' ? `hsl(${Math.floor(look.time * 2) * 60 % 360}, 100%, 60%)` : VISOR[look.wearing.visor] ?? VISOR['visor-cyan'];
}

/**
 * Bit Bot standing with his feet at (x, feet), `h` px tall, facing 1 (right) or −1. `sx`/`sy` squash and stretch him
 * (1 = as painted). Looks are drawn in code over the painting; the stand-in is drawn when the painting hasn't loaded.
 */
export function drawBot(ctx: CanvasRenderingContext2D, x: number, feet: number, h: number, o: { pose: BotPose; facing: number; sx?: number; sy?: number; look: BotLook; alpha?: number; flash?: number }): void {
  const p = POSES[o.pose];
  const shell = SHELL[o.look.wearing.shell] ?? null;
  const visorId = o.look.wearing.visor;
  const visor = visorId === 'visor-cyan' ? null : visorColour(o.look);
  // Abacus Bot: his own painting if there is one, else Bit Bot tinted like wood with beads laid over him.
  const abacus = !!o.look.abacus;
  const paintedAbacus = abacus ? picture(o.pose === 'jump' ? 'hero/century-abacus-jump' : 'hero/century-abacus') : null;
  const art = paintedAbacus ?? dressedBot(o.pose, abacus ? '#d9a35a' : shell, visor);
  const w = paintedAbacus ? (h * paintedAbacus.naturalWidth) / paintedAbacus.naturalHeight : (h * p.sw) / p.sh;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.translate(x, feet);
  ctx.scale((o.sx ?? 1) * (o.facing < 0 ? -1 : 1), o.sy ?? 1);
  // Glitch Bot flickers sideways now and then.
  if (o.look.wearing.shell === 'shell-glitch' && Math.floor(o.look.time * 7) % 9 === 0) ctx.translate(h * 0.05, 0);
  glow(ctx, visor ?? VISOR['visor-cyan'], (p.visor[0] + p.visor[2] / 2) / p.sw * w - w / 2, -h + (p.visor[1] + p.visor[3] / 2) / p.sh * h, h * 0.45, 0.35);
  if (art) ctx.drawImage(art, -w / 2, -h, w, h);
  else drawStandInBot(ctx, h, o.pose, visor ?? VISOR['visor-cyan'], abacus ? '#d9a35a' : shell);
  if (abacus && !paintedAbacus) drawAbacusBeads(ctx, h, o.look.time);
  if (o.flash && art) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= o.flash;
    ctx.drawImage(art, -w / 2, -h, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (o.look.wearing.antenna) drawAntenna(ctx, o.look.wearing.antenna, 0, -h * (1 - p.head) - h * 0.02, h, o.look.time);
  ctx.restore();
}

/** Bit Bot drawn in code: a cube head with a glowing visor on a small body (the stand-in). Origin at his feet. */
function drawStandInBot(ctx: CanvasRenderingContext2D, h: number, pose: BotPose, visor: string, shell: string | null): void {
  const body = shell ?? '#ff3fd8';
  const s = h / 10;
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.5, s * 0.35);
  ctx.strokeStyle = body;
  ctx.fillStyle = 'rgba(40, 8, 50, 0.92)';
  // legs
  const legs = pose === 'jump' ? [[-1.6, -2.6, 1.2, 2.2], [0.6, -3, 1.2, 2.2]] : [[-1.6, -2.4, 1.2, 2.4], [0.5, -2.4, 1.2, 2.4]];
  for (const [lx, ly, lw, lh] of legs) {
    ctx.fillRect(lx * s, ly * s, lw * s, lh * s);
    ctx.strokeRect(lx * s, ly * s, lw * s, lh * s);
  }
  // body
  ctx.fillRect(-2.4 * s, -5.6 * s, 4.8 * s, 3.4 * s);
  ctx.strokeRect(-2.4 * s, -5.6 * s, 4.8 * s, 3.4 * s);
  // head
  ctx.fillRect(-3 * s, -9.6 * s, 6 * s, 4 * s);
  ctx.strokeRect(-3 * s, -9.6 * s, 6 * s, 4 * s);
  ctx.fillStyle = visor;
  ctx.fillRect(-1.8 * s, -8.8 * s, 4.2 * s, 2.4 * s);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-0.6 * s, -8 * s, 0.7 * s, 0.9 * s);
  ctx.fillRect(1.2 * s, -8 * s, 0.7 * s, 0.9 * s);
  // antenna
  ctx.beginPath();
  ctx.moveTo(0, -9.6 * s);
  ctx.lineTo(0, -10 * s);
  ctx.stroke();
}

/** A Workshop antenna on top of Bit Bot's head, drawn in code. */
export function drawAntenna(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, h: number, time: number): void {
  const c = ANTENNA_COLOUR[id] ?? '#ffffff';
  const s = h / 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = c;
  ctx.fillStyle = c;
  ctx.lineWidth = Math.max(1.5, s * 0.3);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -1.6 * s);
  ctx.stroke();
  ctx.translate(0, -1.6 * s);
  glow(ctx, c, 0, -0.6 * s, s * 1.8, 0.8);
  if (id === 'antenna-spark') {
    const k = 0.7 + 0.3 * Math.sin(time * 12);
    star(ctx, 0, -0.6 * s, 4, s * 0.9 * k, s * 0.25);
  } else if (id === 'antenna-dish') {
    ctx.beginPath();
    ctx.arc(0, -0.2 * s, s * 1.1, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (id === 'antenna-heart') {
    ctx.beginPath();
    const r = s * 0.5;
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 2.4, -r * 1.4, -r * 0.8, -r * 3, 0, -r * 1.6);
    ctx.bezierCurveTo(r * 0.8, -r * 3, r * 2.4, -r * 1.4, 0, 0);
    ctx.fill();
  } else if (id === 'antenna-bolt') {
    ctx.beginPath();
    ctx.moveTo(-0.3 * s, 0);
    ctx.lineTo(0.5 * s, -0.7 * s);
    ctx.lineTo(-0.2 * s, -0.8 * s);
    ctx.lineTo(0.6 * s, -1.7 * s);
    ctx.stroke();
  } else if (id === 'antenna-star') {
    ctx.rotate(time * 2);
    star(ctx, 0, 0, 5, s * 0.9, s * 0.4);
  } else if (id === 'antenna-crown') {
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(-s, -1.1 * s);
    ctx.lineTo(-0.5 * s, -0.5 * s);
    ctx.lineTo(0, -1.3 * s);
    ctx.lineTo(0.5 * s, -0.5 * s);
    ctx.lineTo(s, -1.1 * s);
    ctx.lineTo(s, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function star(ctx: CanvasRenderingContext2D, x: number, y: number, points: number, outer: number, inner: number): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}
