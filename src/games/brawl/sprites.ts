// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Bolt Brawlers' drawn stand-in robots (docs/BRAWL-PLAN.md section 6): chunky cartoon toy robots with a boxy body, round head,
 * visor, big gloves and an antenna. The pupil's robot wears its paint colour and head top; each rival has its own colour, trim
 * and shape from rivals.ts. A knocked-out robot is powered down (dim visor, crossed eyes, a drooping antenna), never hurt-looking.
 * Poses follow the engine's animation names and frames (moves.ts ANIM): `drawRobot` reads `anim`, `animFrame`, `move`,
 * `moveFrame` and the state of a fighter. Drawing only: nothing here touches the fight's rules or uses its random numbers.
 * Local space: the feet's middle is (0, 0), x grows toward the opponent, y grows down (so up is negative), the robot is about
 * 150 units tall (the engine's hurtboxes).
 */
import type { AnimName, MoveKey } from '../../../shared/brawl/moves';
import { paintColour } from '../../../shared/brawl/garage';
import type { RivalLook } from '../../../shared/brawl/rivals';
import { fightRival, rivalByN } from '../../../shared/brawl/rivals';
import { artUrl, picture } from './art';

export interface RobotLook extends RivalLook {
  /** The pupil's head top id (antenna, mohawk, cap, crown, horns, propeller) or null. */
  top?: string | null;
  /** Visor eye colour. */
  eyes?: string;
  /** Painted parts folder (art/paint/parts/<parts>/): 'hero' (painted white, tinted to the paint colour) or a rival's number. */
  parts?: string;
  /** A Champion rematch: painted robots get a gold glow (the drawn ones a gold trim). */
  champion?: boolean;
}

type PartName = 'head' | 'body' | 'glove' | 'boot';
const PART_NAMES: readonly PartName[] = ['head', 'body', 'glove', 'boot'];
type Paintable = HTMLImageElement | HTMLCanvasElement;

/** The robot's four painted parts once all have loaded (starting the downloads), else null: the drawn stand-in shows meanwhile. */
function partsOf(look: RobotLook): Record<PartName, HTMLImageElement> | null {
  if (!look.parts) return null;
  const out = {} as Record<PartName, HTMLImageElement>;
  let ok = true;
  for (const n of PART_NAMES) {
    const img = picture(`parts/${look.parts}/${n}`);
    if (img) out[n] = img;
    else ok = false;
  }
  return ok ? out : null;
}

/** True once a look's painted parts are ready to draw (or it has none), so a still picture knows it can stop redrawing. */
export const robotReady = (look: RobotLook): boolean =>
  !look.parts || PART_NAMES.some((n) => !artUrl(`parts/${look.parts}/${n}`)) || partsOf(look) !== null;

const tints = new Map<string, HTMLCanvasElement>();
/** A white painted part tinted to a colour (multiply keeps the painted shading), cached. */
function tinted(img: HTMLImageElement, key: string, colour: string): Paintable {
  const id = `${key}|${colour}`;
  let c = tints.get(id);
  if (!c && typeof document !== 'undefined') {
    c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext('2d');
    if (!x) return img;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = colour;
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(img, 0, 0);
    tints.set(id, c);
  }
  return c ?? img;
}

const sizeOf = (img: Paintable): [number, number] =>
  img instanceof HTMLCanvasElement ? [img.width, img.height] : [img.naturalWidth, img.naturalHeight];

/**
 * Draws a painted part fitted inside a w x h box centred on (cx, cy), turned by `angle`. `flash` (0..1) brightens it for a hit;
 * `dim` darkens a powered-down robot.
 */
function part(ctx: CanvasRenderingContext2D, img: Paintable, cx: number, cy: number, w: number, h: number, angle = 0, flash = 0, dim = false): void {
  const [iw, ih] = sizeOf(img);
  if (!iw || !ih) return;
  const k = Math.min(w / iw, h / ih);
  const dw = iw * k;
  const dh = ih * k;
  ctx.save();
  ctx.translate(cx, cy);
  if (angle) ctx.rotate(angle);
  if (dim) ctx.globalAlpha = 0.75;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = flash * 0.7;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  }
  ctx.restore();
}

export interface RobotDraw {
  x: number;
  y: number;
  face: 1 | -1;
  anim: AnimName;
  animFrame: number;
  move: MoveKey | null;
  moveFrame: number;
  /** White hit flash steps left. */
  flash: number;
  /** Can't be hit (a Super's rush): shown glowing. */
  invuln?: boolean;
  /** Seconds, for idle bobbing, propellers and the aura. */
  time: number;
  look: RobotLook;
  /** Powered down for good (the match is over and this robot lost). */
  down?: boolean;
  /** Scales the whole robot on top of look.size. */
  scale?: number;
}

/** "#rrggbb" (or rgb(...)) mixed toward white (k > 0) or black (k < 0). */
export function shade(color: string, k: number): string {
  const ch = color.startsWith('#')
    ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
    : (color.match(/\d+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
  const out = ch.map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${out[0]},${out[1]},${out[2]})`;
}

type Pt = readonly [number, number];
interface Pose {
  /** Sideways lean of the upper body (forward is +). */
  lean: number;
  /** 0 standing up to 1 crouching. */
  crouch: number;
  /** The whole robot rotates this many radians about its feet (negative falls backwards). */
  rot: number;
  /** Gloves (front = nearest the opponent), absolute local points. */
  gf: Pt;
  gb: Pt;
  /** Feet, absolute local points. */
  ff: Pt;
  bf: Pt;
  /** Eyes: 'open' | 'squint' | 'happy' | 'x'. */
  eyes: 'open' | 'squint' | 'happy' | 'x';
  /** Extra stretch up (a Rocket Uppercut). */
  rise?: number;
  /** A spinning move turns the body this much (radians). */
  spin?: number;
  /** Aura glow 0..1 (the Super). */
  glow?: number;
}

const GUARD_F: Pt = [38, -104];
const GUARD_B: Pt = [22, -96];
const STAND_FF: Pt = [16, 0];
const STAND_BF: Pt = [-16, 0];

/** The pose of a fighter this frame. */
export function poseFor(d: Pick<RobotDraw, 'anim' | 'animFrame' | 'move' | 'moveFrame' | 'time'>): Pose {
  const f = d.animFrame;
  const base: Pose = { lean: 0, crouch: 0, rot: 0, gf: GUARD_F, gb: GUARD_B, ff: STAND_FF, bf: STAND_BF, eyes: 'open' };
  const pick = (list: Array<Partial<Pose>>): Pose => ({ ...base, ...(list[f] ?? {}) } as Pose);
  const bob = [0, -2, -4, -2][f % 4] ?? 0;
  switch (d.anim) {
    case 'idle':
      return { ...base, gf: [GUARD_F[0], GUARD_F[1] + bob], gb: [GUARD_B[0], GUARD_B[1] + bob * 0.6] };
    case 'walk':
    case 'back': {
      const s = d.anim === 'walk' ? 1 : -1;
      const sw = [0, 1, 0, -1][f % 4];
      return { ...base, lean: s * 3, ff: [16 + sw * 16, -Math.max(0, sw) * 10], bf: [-16 - sw * 16, -Math.max(0, -sw) * 10], gf: [GUARD_F[0] - sw * 3, GUARD_F[1] + Math.abs(sw) * -3], gb: [GUARD_B[0] + sw * 3, GUARD_B[1]] };
    }
    case 'crouch':
      return { ...base, crouch: 1, gf: [40, -64], gb: [22, -58], ff: [24, 0], bf: [-24, 0] };
    case 'jump':
      return { ...base, ff: [18, -24], bf: [-12, -34], gf: [38, -122], gb: [20, -114] };
    case 'fall':
      return { ...base, ff: [14, -14], bf: [-14, -22], gf: [36, -112], gb: [20, -106] };
    case 'block':
      return { ...base, lean: -3, gf: [32, -122], gb: [24, -112], ff: [14, 0], bf: [-20, 0] };
    case 'crouchBlock':
      return { ...base, crouch: 1, lean: -2, gf: [32, -80], gb: [24, -70], ff: [24, 0], bf: [-24, 0] };
    case 'hit':
      return { ...base, lean: -9, rot: f === 0 ? -0.1 : -0.18, gf: [18, -88], gb: [8, -78], eyes: 'squint', ff: [18, 0], bf: [-22, 0] };
    case 'ko':
      return { ...base, rot: [-0.55, -1.15, -1.5][f] ?? -1.5, lean: -4, eyes: 'x', gf: [26, -86], gb: [10, -76], ff: [20, -6], bf: [-14, 0] };
    case 'win':
      return { ...base, eyes: 'happy', gf: [30, -158 - (f === 0 ? 0 : 10)], gb: [-4, -160 + (f === 0 ? 0 : 10)], ff: [16, f === 0 ? 0 : -6], bf: [-16, f === 0 ? 0 : -6] };
    case 'punch':
      return pick([
        { lean: -5, gf: [8, -100], gb: [34, -102], ff: [22, 0], bf: [-22, 0] },
        { lean: 12, gf: [86, -98], gb: [10, -96], ff: [30, 0], bf: [-20, 0] },
        { lean: 4, gf: [50, -100], gb: [24, -98], ff: [22, 0], bf: [-18, 0] },
      ]);
    case 'kick':
      return pick([
        { lean: -6, ff: [8, -34], gf: [30, -112], gb: [14, -108] },
        { lean: -10, ff: [84, -78], bf: [-18, 0], gf: [20, -122], gb: [4, -112] },
        { lean: -2, ff: [36, -30], gf: [30, -110], gb: [16, -104] },
      ]);
    case 'crouchKick':
      return pick([
        { crouch: 1, ff: [10, -10], gf: [34, -66], gb: [18, -58] },
        { crouch: 1, lean: -6, ff: [86, -14], bf: [-22, 0], gf: [30, -70], gb: [14, -60] },
        { crouch: 1, ff: [40, -6], gf: [34, -66], gb: [18, -58] },
      ]);
    case 'jumpKick':
      return { ...base, lean: -8, ff: [70, -58], bf: [-14, -36], gf: [24, -128], gb: [6, -120] };
    case 'fireball':
      return pick([
        { lean: -8, gf: [4, -104], gb: [-2, -96], ff: [20, 0], bf: [-24, 0] },
        { lean: 12, gf: [74, -108], gb: [62, -100], ff: [28, 0], bf: [-22, 0] },
        { lean: 6, gf: [58, -106], gb: [46, -98], ff: [24, 0], bf: [-20, 0] },
      ]);
    case 'uppercut':
      return pick([
        { crouch: 0.7, lean: 4, gf: [40, -52], gb: [18, -70], ff: [24, 0], bf: [-24, 0] },
        { lean: 8, rise: 18, gf: [44, -176], gb: [14, -118], ff: [16, -22], bf: [-14, -30] },
        { lean: 4, rise: 8, gf: [38, -158], gb: [16, -110], ff: [16, -12], bf: [-14, -18] },
      ]);
    case 'spinKick': {
      const turn = (d.moveFrame || 0) * 0.55;
      return { ...base, spin: turn, lean: 0, gf: [30, -110], gb: [-30, -110], ff: [78, -76], bf: [-78, -76], eyes: 'squint' };
    }
    case 'super':
      return pick([
        { crouch: 0.5, lean: -8, gf: [0, -80], gb: [-6, -74], glow: 1, eyes: 'squint', ff: [24, 0], bf: [-24, 0] },
        { lean: 24, rot: 0.34, gf: [96, -100], gb: [70, -104], ff: [-10, -14], bf: [-34, -6], glow: 1 },
        { lean: 6, gf: [52, -102], gb: [28, -98], glow: 0.5 },
      ]);
    default:
      return base;
  }
}

/** A thick rounded line with an outline: arms, legs, antennas. */
function limb(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, w: number, fill: string, edge: string): void {
  ctx.lineCap = 'round';
  ctx.strokeStyle = edge;
  ctx.lineWidth = w + 4;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = w;
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A big boxing glove: a round fist with a cuff and a highlight. */
function glove(ctx: CanvasRenderingContext2D, at: Pt, shoulder: Pt, fill: string, edge: string, cuff: string, r = 15): void {
  limb(ctx, shoulder, at, 8, '#aeb7c2', '#566573');
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(at[0], at[1], r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = cuff;
  ctx.beginPath();
  ctx.arc(at[0] - r * 0.55, at[1], r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(at[0] + r * 0.2, at[1] - r * 0.45, r * 0.38, r * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function foot(ctx: CanvasRenderingContext2D, hip: Pt, at: Pt, fill: string, edge: string, trim: string): void {
  limb(ctx, hip, at, 11, '#aeb7c2', '#566573');
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  roundRect(ctx, at[0] - 9, at[1] - 9, 30, 15, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = trim;
  roundRect(ctx, at[0] - 9, at[1] - 1, 30, 6, 3);
  ctx.fill();
}

function top(ctx: CanvasRenderingContext2D, id: string | null | undefined, time: number, edge: string): void {
  // The head's top is at (0, -24) in head space.
  const line = (w: number) => {
    ctx.lineWidth = w;
    ctx.strokeStyle = edge;
  };
  switch (id) {
    case 'mohawk':
      ctx.fillStyle = '#ff3fa4';
      line(2);
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 7 - 5, -22);
        ctx.lineTo(i * 7, -42 + Math.abs(i) * 4);
        ctx.lineTo(i * 7 + 5, -22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'cap':
      ctx.fillStyle = '#e0372d';
      line(2.5);
      ctx.beginPath();
      ctx.arc(0, -14, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, 6, -18, 28, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, -30, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'crown':
      ctx.fillStyle = '#ffd23a';
      line(2.5);
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.lineTo(-20, -42);
      ctx.lineTo(-9, -32);
      ctx.lineTo(0, -46);
      ctx.lineTo(9, -32);
      ctx.lineTo(20, -42);
      ctx.lineTo(18, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff3fa4';
      ctx.beginPath();
      ctx.arc(0, -29, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'horns':
      ctx.fillStyle = '#f4ecd8';
      line(2.5);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 12, -20);
        ctx.quadraticCurveTo(s * 30, -26, s * 24, -46);
        ctx.quadraticCurveTo(s * 18, -30, s * 6, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'propeller': {
      limb(ctx, [0, -22], [0, -34], 4, '#aeb7c2', '#566573');
      const w = Math.cos(time * 28) * 22;
      ctx.fillStyle = '#7be0ff';
      line(2);
      ctx.beginPath();
      ctx.ellipse(0, -36, Math.max(3, Math.abs(w)), 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      // The standard antenna with a glowing bulb.
      limb(ctx, [0, -22], [-3, -40], 3.5, '#aeb7c2', '#566573');
      ctx.fillStyle = id === 'antenna' ? '#ff5ab0' : '#ffe14a';
      ctx.strokeStyle = edge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-3, -43, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

/** The robot's head, with the visor and eyes (head space: the head's middle is (0, 0)). */
function head(ctx: CanvasRenderingContext2D, d: RobotDraw, pose: Pose, col: (h: string, k?: number) => string, powered: boolean): void {
  const { look } = d;
  const body = col(look.colour, 0.08);
  const edge = shade(look.trim, -0.25);
  const wide = look.shape === 'wide' ? 4 : look.shape === 'tall' ? -2 : 0;
  ctx.fillStyle = body;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  if (look.shape === 'box') roundRect(ctx, -24 - wide, -24, 48 + wide * 2, 46, 14);
  else ctx.ellipse(0, 0, 24 + wide, look.shape === 'tall' ? 27 : 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(-6, -14, 11, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (look.shape === 'spiky') {
    ctx.fillStyle = col(look.trim);
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    for (const [sx, sy, ang] of [[-14, -20, -0.5], [0, -26, 0], [14, -20, 0.5]] as const) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-5, 2);
      ctx.lineTo(0, -15);
      ctx.lineTo(5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  // Visor.
  ctx.fillStyle = powered ? '#150c30' : '#2a2540';
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.5;
  roundRect(ctx, -6, -9, 36, 19, 9.5);
  ctx.fill();
  ctx.stroke();
  const eye = powered ? look.eyes ?? '#7be0ff' : '#6a6480';
  ctx.fillStyle = eye;
  ctx.strokeStyle = eye;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const ex of [6, 20]) {
    if (pose.eyes === 'x') {
      ctx.beginPath();
      ctx.moveTo(ex - 3.5, -3.5);
      ctx.lineTo(ex + 3.5, 3.5);
      ctx.moveTo(ex + 3.5, -3.5);
      ctx.lineTo(ex - 3.5, 3.5);
      ctx.stroke();
    } else if (pose.eyes === 'happy') {
      ctx.beginPath();
      ctx.arc(ex, 3, 4, Math.PI, 0);
      ctx.stroke();
    } else if (pose.eyes === 'squint') {
      ctx.fillRect(ex - 4, -1.5, 8, 3.5);
    } else {
      ctx.beginPath();
      ctx.arc(ex, 0.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex + 1.4, -0.8, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = eye;
    }
  }
  // Rivals and the pupil: a head top. A powered-down antenna droops.
  if (d.look.top !== undefined || look.shape !== 'spiky') {
    ctx.save();
    if (!powered) {
      ctx.rotate(-0.5);
    }
    top(ctx, d.look.top, d.time, edge);
    ctx.restore();
  }
}

/** Draws one robot at its feet (d.x, d.y) in stage units. The caller has set up the stage's scale. */
export function drawRobot(ctx: CanvasRenderingContext2D, d: RobotDraw): void {
  const pose = poseFor(d);
  const k = d.flash > 0 ? Math.min(0.8, d.flash / 6) : 0;
  const col = (hex: string, lift = 0): string => (k > 0 ? shade(shade(hex, lift), k) : shade(hex, lift));
  const { look } = d;
  const size = (look.size ?? 1) * (d.scale ?? 1);
  const powered = d.anim !== 'ko' && !d.down;
  const edge = shade(look.trim, -0.35);
  const wideBody = look.shape === 'wide' ? 8 : look.shape === 'tall' ? -4 : 0;
  const bodyW = 27 + wideBody;

  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.scale(d.face * size, size);
  // Lying flat after a power-down: lift the body so it rests on the floor.
  const lie = Math.min(1, Math.abs(pose.rot) / 1.5);
  ctx.translate(0, -24 * lie);
  ctx.rotate(pose.rot);
  if (pose.spin) {
    ctx.translate(0, -70);
    ctx.rotate(pose.spin);
    ctx.translate(0, 70);
  }
  // A glow behind a robot that can't be hit (the Super).
  if (pose.glow || d.invuln) {
    const g = ctx.createRadialGradient(10, -80, 10, 10, -80, 120);
    g.addColorStop(0, `rgba(255, 240, 140, ${0.55 * (pose.glow ?? 0.6)})`);
    g.addColorStop(1, 'rgba(255, 140, 220, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-120, -220, 280, 280);
  }

  const crouch = pose.crouch;
  const hipY = -52 + 32 * crouch;
  const hipF: Pt = [10, hipY];
  const hipB: Pt = [-10, hipY];
  const lean = pose.lean;
  const rise = pose.rise ?? 0;
  const shoulderY = -92 + 30 * crouch - rise * 0.2;
  const sF: Pt = [lean + 22, shoulderY];
  const sB: Pt = [lean + 4, shoulderY];

  const trim = col(look.trim);
  const painted = partsOf(look);
  if (painted) {
    const hero = look.parts === 'hero';
    const gloveCol = look.colour === '#ff8a1f' ? '#e0372d' : shade(look.trim, 0.35);
    const pic = (n: PartName, colour: string): Paintable => (hero ? tinted(painted[n], `hero-${n}`, colour) : painted[n]);
    const body = pic('body', shade(look.colour, 0.1));
    const headPic = pic('head', shade(look.colour, 0.15));
    const glovePic = pic('glove', shade(gloveCol, 0.1));
    const bootPic = pic('boot', shade(look.trim, 0.2));
    const dim = !powered;
    if (look.champion && powered) {
      const g = ctx.createRadialGradient(lean, -80, 20, lean, -80, 110);
      g.addColorStop(0, 'rgba(255, 213, 74, 0.45)');
      g.addColorStop(1, 'rgba(255, 213, 74, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(-120, -200, 240, 210);
    }
    // Arms and legs: ribbed hoses in the robot's own colours, with a ball joint at the shoulder.
    const hoseCol = hero ? shade(look.colour, -0.15) : shade(look.trim, 0.15);
    const hoseEdge = shade(look.trim, -0.45);
    const hose = (a: Pt, b: Pt, w: number, joint = true) => {
      limb(ctx, a, b, w, hoseCol, hoseEdge);
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = w * 0.22;
      ctx.beginPath();
      ctx.moveTo(a[0] + nx * w * 0.2, a[1] + ny * w * 0.2);
      ctx.lineTo(b[0] + nx * w * 0.2, b[1] + ny * w * 0.2);
      ctx.stroke();
      ctx.strokeStyle = shade(look.trim, -0.3);
      ctx.lineWidth = 2;
      ctx.lineCap = 'butt';
      for (let t = 0.25; t < 0.9; t += 0.2) {
        const cx = a[0] + dx * t;
        const cy = a[1] + dy * t;
        ctx.beginPath();
        ctx.moveTo(cx - nx * w * 0.5, cy - ny * w * 0.5);
        ctx.lineTo(cx + nx * w * 0.5, cy + ny * w * 0.5);
        ctx.stroke();
      }
      if (!joint) return;
      ctx.fillStyle = shade(hoseCol, -0.2);
      ctx.strokeStyle = hoseEdge;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(a[0], a[1], w * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    const boot = (hip: Pt, at: Pt) => {
      hose(hip, [at[0], at[1] - 10], 17, false);
      part(ctx, bootPic, at[0] + 4, at[1] - 14, 40, 38, 0, k, dim);
    };
    // The painted gloves stand upright with the cuff at the bottom: turn each so its cuff meets the arm and it points away
    // from the shoulder, sized to the stand-in fist.
    const fist = (at: Pt, sh: Pt, r: number) => {
      const dx = at[0] - sh[0];
      const dy = at[1] - sh[1];
      const len = Math.hypot(dx, dy) || 1;
      hose(sh, at, 12);
      const reach = r * 0.55;
      part(ctx, glovePic, at[0] + (dx / len) * reach, at[1] + (dy / len) * reach, r * 2.5, r * 2.5, Math.atan2(dx, -dy), k, dim);
    };
    boot(hipB, pose.bf);
    fist(pose.gb, sB, 14);
    const torsoTop = shoulderY - 10;
    const torsoBottom = hipY + 10;
    part(ctx, body, lean, (torsoTop + torsoBottom) / 2, bodyW * 2 + 22, torsoBottom - torsoTop + 8, 0, k, dim);
    const hy = shoulderY - 6 - 22 - rise * 0.15;
    part(ctx, headPic, lean + 4, hy, 64, 60, powered ? 0 : 0.35, k, dim);
    if (hero && look.top) {
      ctx.save();
      ctx.translate(lean + 4, hy + 2);
      if (!powered) ctx.rotate(-0.5);
      top(ctx, look.top, d.time, edge);
      ctx.restore();
    }
    boot(hipF, pose.ff);
    fist(pose.gf, sF, 16);
    ctx.restore();
    return;
  }
  // Back limbs first.
  foot(ctx, hipB, pose.bf, col(look.trim, 0.1), edge, col(look.colour, -0.2));
  glove(ctx, pose.gb, sB, col(shade(look.trim, 0.25)), edge, trim, 14);

  // Torso.
  ctx.save();
  ctx.translate(lean, 0);
  const torsoTop = shoulderY - 6;
  const torsoBottom = hipY + 6;
  ctx.fillStyle = col(look.colour);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3.5;
  if (look.shape === 'round') {
    ctx.beginPath();
    ctx.ellipse(0, (torsoTop + torsoBottom) / 2, bodyW + 2, (torsoBottom - torsoTop) / 2 + 3, 0, 0, Math.PI * 2);
  } else roundRect(ctx, -bodyW, torsoTop, bodyW * 2, torsoBottom - torsoTop, 10);
  ctx.fill();
  ctx.stroke();
  // Belt, chest plate and bolts.
  ctx.fillStyle = trim;
  roundRect(ctx, -bodyW + 3, torsoBottom - 14, bodyW * 2 - 6, 9, 3);
  ctx.fill();
  ctx.fillStyle = col(look.colour, 0.25);
  roundRect(ctx, -bodyW + 9, torsoTop + 7, bodyW * 2 - 18, Math.max(10, torsoBottom - torsoTop - 28), 6);
  ctx.fill();
  ctx.fillStyle = powered ? '#ffe14a' : '#6a6480';
  ctx.beginPath();
  ctx.arc(0, torsoTop + 7 + (torsoBottom - torsoTop - 28) / 2 + 3, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (look.shape === 'spiky') {
    ctx.fillStyle = trim;
    for (const sx of [-bodyW + 2, bodyW - 2]) {
      ctx.beginPath();
      ctx.moveTo(sx - 5, torsoTop + 4);
      ctx.lineTo(sx, torsoTop - 12);
      ctx.lineTo(sx + 5, torsoTop + 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Head.
  ctx.save();
  ctx.translate(lean + 4, torsoTop - 22 - rise * 0.15 + (look.shape === 'tall' ? -3 : 0));
  head(ctx, d, pose, col, powered);
  ctx.restore();

  // Front limbs last.
  foot(ctx, hipF, pose.ff, col(look.trim, 0.1), edge, col(look.colour, -0.2));
  glove(ctx, pose.gf, sF, col(look.colour === '#ff8a1f' ? '#e0372d' : shade(look.trim, 0.35)), edge, trim, 16);
  ctx.restore();
}

/** The Spark Ball: a glowing orb with a trail (stage units). */
export function drawSpark(ctx: CanvasRenderingContext2D, x: number, y: number, vx: number, owner: 0 | 1, time: number): void {
  const c = owner === 0 ? ['#fff6a0', '#ffb02a', '255,176,42'] : ['#ffd0f0', '#ff3fa4', '255,63,164'];
  const dir = vx >= 0 ? 1 : -1;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 38);
  g.addColorStop(0, `rgba(${c[2]},0.9)`);
  g.addColorStop(1, `rgba(${c[2]},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - 40, y - 40, 80, 80);
  for (let i = 1; i <= 4; i++) {
    ctx.fillStyle = `rgba(${c[2]},${0.45 - i * 0.09})`;
    ctx.beginPath();
    ctx.arc(x - dir * i * 12, y + Math.sin(time * 20 + i) * 3, 14 - i * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = c[1];
  ctx.strokeStyle = c[0];
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + dir * 3, y - 3, 6, 0, Math.PI * 2);
  ctx.fill();
}

/** The pupil's robot in its paint colour and head top. */
export function pupilLook(paint: string, topId: string | null): RobotLook {
  const colour = paintColour(paint);
  return { colour, trim: shade(colour, -0.45), shape: 'box', size: 1, top: topId, eyes: '#7be0ff', parts: 'hero' };
}

/** A rival's robot (rival 1 to 12); a Champion rematch has its gold trim. */
export function rivalLook(n: number, champion = false): RobotLook {
  const r = fightRival(n, champion) ?? rivalByN(n);
  return { ...(r?.look ?? { colour: '#7a8b99', trim: '#3d4852', shape: 'box', size: 1 }), eyes: champion ? '#ffd54a' : '#ff7ad0', parts: String(n), champion };
}
