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
import { MOVES, type AnimName, type MoveKey } from '../../../shared/brawl/moves';
import { paintColour } from '../../../shared/brawl/garage';
import type { RivalLook } from '../../../shared/brawl/rivals';
import { fightRival, rivalByN } from '../../../shared/brawl/rivals';
import { artUrl, picture, POSE_CANVAS, poseInfo, type PoseName } from './art';

export interface RobotLook extends RivalLook {
  /** The pupil's head top id (antenna, mohawk, cap, crown, horns, propeller) or null. */
  top?: string | null;
  /** Visor eye colour. */
  eyes?: string;
  /** The painted whole robot: 'hero' (art/paint/hero/robot, recoloured to the paint colour) or a rival's number (rivals/<n>). */
  parts?: string;
  /** A Champion rematch: the painted robot gets a gold glow. */
  champion?: boolean;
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
    case 'down':
      return { ...base, rot: -1.5, lean: -4, eyes: 'x', gf: [26, -86], gb: [10, -76], ff: [20, -6], bf: [-14, 0] };
    case 'getup':
      return { ...base, crouch: 0.7, lean: -6, gf: [34, -70], gb: [18, -64], ff: [22, 0], bf: [-22, 0] };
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
  if (drawPosed(ctx, d)) return;
  const whole = wholeOf(d.look);
  if (whole) {
    drawWhole(ctx, d, whole);
    return;
  }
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

// ---------------------------------------------------------------------------------------------------------------------------
// Painted robots (James 18 Dec 2026: the stitched parts looked strange). Each robot is ONE painted picture (the hero portrait or a
// rival's portrait), moved as a whole on the same pose timings: a lunge and lean for a punch, a lean back for a kick, squash to
// duck, stretch to jump, a shield to block, a wobble when hit and a tip-over with dizzy stars for a power-down, plus swooshes
// and bursts so every hit reads. The drawn robot above shows until the picture has loaded.

type Picture = HTMLImageElement | HTMLCanvasElement;

const wholePath = (look: RobotLook): string | null => (!look.parts ? null : look.parts === 'hero' ? 'hero/robot' : `rivals/${look.parts}`);

/** True once a look's painted robot is ready to draw (or it has none), so a still picture knows it can stop redrawing. */
export const robotReady = (look: RobotLook): boolean => {
  if (look.parts && poseInfo(look.parts)) return picture(`poses/${look.parts}/guard`) !== null;
  const path = wholePath(look);
  return !path || !artUrl(path) || picture(path) !== null;
};

const recoloured = new Map<string, HTMLCanvasElement>();

function hsl(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const dd = mx - mn;
  const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
  const h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
  return [h / 6, s, l];
}
function rgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const pp = 2 * l - q;
  const f = (t: number) => {
    const u = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    return u < 1 / 6 ? pp + (q - pp) * 6 * u : u < 1 / 2 ? q : u < 2 / 3 ? pp + (q - pp) * (2 / 3 - u) * 6 : pp;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}

/** The hero painting with its orange paint changed to the pupil's paint colour (the red gloves, visor and metal stay), cached. */
function repaint(img: HTMLImageElement, colour: string): Picture {
  if (colour.toLowerCase() === '#ff8a1f' || typeof document === 'undefined') return img;
  const key = `${img.src}|${colour}`;
  let c = recoloured.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) return img;
  x.drawImage(img, 0, 0);
  try {
    const data = x.getImageData(0, 0, c.width, c.height);
    const px = data.data;
    const t = hsl(parseInt(colour.slice(1, 3), 16) / 255, parseInt(colour.slice(3, 5), 16) / 255, parseInt(colour.slice(5, 7), 16) / 255);
    const base = hsl(1, 0x8a / 255, 0x1f / 255);
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] === 0) continue;
      const [h, s, l] = hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
      // Only the orange paint: hues from about 14 to 50 degrees that have colour in them.
      if (h < 0.04 || h > 0.14 || s < 0.3) continue;
      const nl = Math.max(0, Math.min(1, l + (t[2] - base[2]) * 0.8));
      const [r, g, b] = rgb(t[0], Math.min(1, s * (t[1] / base[1])), nl);
      px[i] = r * 255;
      px[i + 1] = g * 255;
      px[i + 2] = b * 255;
    }
    x.putImageData(data, 0, 0);
  } catch {
    return img;
  }
  recoloured.set(key, c);
  return c;
}

function wholeOf(look: RobotLook): Picture | null {
  const path = wholePath(look);
  if (!path) return null;
  const img = picture(path);
  if (!img) return null;
  return look.parts === 'hero' ? repaint(img, look.colour) : img;
}

const ATTACKS = new Set<AnimName>(['punch', 'kick', 'crouchKick', 'jumpKick', 'fireball', 'uppercut', 'spinKick', 'super']);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A white crescent swoosh at (x, y), radius r, opening toward +x; a = 0..1 strength. */
function swoosh(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, from: number, to: number, colour: string): void {
  if (a <= 0.05) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [w, al] of [[14, 0.25], [7, 0.6], [3, 0.95]] as const) {
    ctx.strokeStyle = colour;
    ctx.globalAlpha = al * a;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(x, y, r, from, to);
    ctx.stroke();
  }
  ctx.restore();
}

/** A spiky hit burst. */
function burst(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number): void {
  if (a <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#fff6a0';
  ctx.strokeStyle = '#ff9a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const ang = (i / 16) * Math.PI * 2;
    ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWhole(ctx: CanvasRenderingContext2D, d: RobotDraw, img: Picture): void {
  const pose = poseFor(d);
  const { look } = d;
  const size = (look.size ?? 1) * (d.scale ?? 1);
  const powered = d.anim !== 'ko' && !d.down;
  const [iw, ih] = img instanceof HTMLCanvasElement ? [img.width, img.height] : [img.naturalWidth, img.naturalHeight];
  if (!iw || !ih) return;
  // About the engine's robot (150 tall, hurtbox ~60 wide): wide paintings shrink so two robots never hide each other.
  const H = Math.min(156, (112 * ih) / iw);
  const W = (iw / ih) * H;
  // Rival paintings face left and the hero's faces right; local space faces the opponent (+x).
  const flip = look.parts === 'hero' ? 1 : -1;

  const anim = d.anim;
  const reach = clamp01((pose.gf[0] - 40) / 56);
  const kick = clamp01(Math.max((pose.ff[0] - 18) / 46, (-pose.ff[1] - 20) / 50));
  const attacking = ATTACKS.has(anim);
  const t = d.time;
  let dx = pose.lean * 0.5;
  let lift = 0;
  let tilt = 0;
  let sx = 1;
  let sy = 1 + (anim === 'idle' ? Math.sin(t * 4.2) * 0.015 : 0);
  if (anim === 'walk' || anim === 'back') {
    const ph = t * 11;
    lift = Math.abs(Math.sin(ph)) * 5;
    tilt = Math.sin(ph) * 0.035 + (anim === 'walk' ? 0.04 : -0.04);
  }
  if (pose.crouch > 0) {
    sy *= 1 - 0.26 * pose.crouch;
    sx *= 1 + 0.1 * pose.crouch;
  }
  if (anim === 'jump') {
    sy *= 1.07;
    sx *= 0.94;
  } else if (anim === 'fall') {
    sy *= 0.97;
    sx *= 1.03;
  }
  if (attacking) {
    dx += reach * 26 + kick * 12;
    tilt += reach * 0.14 - kick * 0.16;
    sx *= 1 + reach * 0.06;
    if (anim === 'uppercut') {
      sy *= 1 + (pose.rise ?? 0) * 0.004;
      tilt += 0.12;
    }
  }
  if (anim === 'block' || anim === 'crouchBlock') {
    dx -= 6;
    tilt -= 0.08;
  }
  if (anim === 'hit') {
    dx -= 10;
    tilt -= 0.16;
    dx += Math.sin(t * 70) * 3;
  }
  if (anim === 'win') {
    lift += Math.abs(Math.sin(t * 6)) * 12;
    sy *= 1 + Math.abs(Math.sin(t * 6)) * 0.04;
  }

  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.scale(d.face * size, size);

  // Behind: the Super aura and the Champion glow.
  if (pose.glow || d.invuln || (look.champion && powered)) {
    const gold = look.champion && !pose.glow && !d.invuln;
    const g = ctx.createRadialGradient(0, -85, 14, 0, -85, 125);
    g.addColorStop(0, gold ? 'rgba(255, 213, 74, 0.45)' : `rgba(255, 240, 140, ${0.6 * (pose.glow ?? 0.6)})`);
    g.addColorStop(1, 'rgba(255, 140, 220, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-140, -230, 280, 250);
  }

  ctx.save();
  ctx.translate(dx, -lift);
  // Lying down after a power-down: tip over backwards about the feet.
  const rot = pose.rot + tilt;
  ctx.rotate(rot);
  if (pose.spin) {
    ctx.translate(0, -H / 2);
    ctx.rotate(pose.spin);
    ctx.translate(0, H / 2);
  }
  ctx.scale(sx * flip, sy);
  if (!powered) ctx.globalAlpha = 0.85;
  ctx.drawImage(img, -W / 2, -H, W, H);
  if (d.flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.75, d.flash / 6);
    ctx.drawImage(img, -W / 2, -H, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  ctx.scale(flip, 1);
  // The pupil's head top sits on the painted head.
  if (look.parts === 'hero' && look.top) {
    ctx.save();
    ctx.translate(-6, -H * 0.8);
    ctx.scale(1.15, 1.15);
    top(ctx, look.top, t, shade(look.trim, -0.35));
    ctx.restore();
  }
  ctx.restore();

  // In front: what the move is doing.
  const glove = look.parts === 'hero' ? '#ffffff' : shade(look.colour, 0.55);
  if (attacking && reach > 0.1 && anim !== 'fireball') {
    swoosh(ctx, pose.gf[0] - 6, pose.gf[1], 30, reach, -0.9, 0.9, glove);
    if (reach > 0.85) burst(ctx, pose.gf[0] + 26, pose.gf[1], 16, (reach - 0.85) * 6);
  }
  if (attacking && kick > 0.15) {
    swoosh(ctx, pose.ff[0] - 4, pose.ff[1] - 30, 38, kick, -0.2, 1.3, glove);
    if (kick > 0.85) burst(ctx, pose.ff[0] + 24, pose.ff[1] - 26, 15, (kick - 0.85) * 6);
  }
  if (anim === 'fireball') burst(ctx, 64, -96, 18, 0.7);
  if (anim === 'block' || anim === 'crouchBlock') {
    const cy = anim === 'crouchBlock' ? -55 : -92;
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#7be0ff';
    ctx.fillStyle = 'rgba(123, 224, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI / 6 + (i * Math.PI) / 3;
      ctx.lineTo(52 + Math.cos(ang) * 22, cy + Math.sin(ang) * 46);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Powered down: dizzy stars circle the head.
  if (!powered) {
    const hy = -H * 0.45;
    const lie = Math.min(1, Math.abs(pose.rot) / 1.5);
    const cx = -H * 0.75 * lie;
    const cy = -H * (1 - lie) - 10 + hy * lie * 0.2;
    ctx.fillStyle = '#ffe14a';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + (i * Math.PI * 2) / 3;
      const x0 = cx + Math.cos(a) * 26;
      const y0 = cy + Math.sin(a) * 8;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const rr = j % 2 ? 3 : 7;
        const ang = (j / 10) * Math.PI * 2 - Math.PI / 2;
        ctx.lineTo(x0 + Math.cos(ang) * rr, y0 + Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------------------------------------
// Pose frames (docs/plans/brawl-combat/PLAN.md C1): 12 painted side-view poses per robot, picked from the move's frame data like a
// classic fighter: a lean-back wind-up in the startup steps, the strike pose in the active steps (held through hit stop), then
// back to guard. Falls back to the whole painting while frames load.

interface PosePick {
  name: PoseName;
  dx: number;
  lift: number;
  tilt: number;
  sx: number;
  sy: number;
  /** 0..1: how hard the strike lands (swooshes and bursts). */
  strike: number;
  shield?: 'high' | 'low';
}

function pickPose(d: RobotDraw): PosePick {
  const p: PosePick = { name: 'guard', dx: 0, lift: 0, tilt: 0, sx: 1, sy: 1, strike: 0 };
  const t = d.time;
  if (d.move) {
    const m = MOVES[d.move];
    const n = d.moveFrame;
    const phase = n < m.startup ? 's' : n < m.startup + m.active ? 'a' : 'r';
    const rec = phase === 'r' ? (n - m.startup - m.active) / Math.max(1, m.recovery) : 0;
    const windup = (base: PoseName) => {
      p.name = base;
      p.dx = -7;
      p.tilt = -0.09;
      p.sx = 0.96;
      p.sy = 1.02;
    };
    const strike = (pose: PoseName, back: PoseName, hold = 0.5) => {
      if (phase === 's') return windup(back);
      if (phase === 'a' || rec < hold) {
        p.name = pose;
        p.dx = phase === 'a' ? 10 : 6;
        p.strike = phase === 'a' ? 1 : 0;
        p.tilt = 0.04;
        return;
      }
      p.name = back;
    };
    switch (d.move) {
      case 'punch': strike('punch', 'guard', 0.4); break;
      case 'kick': strike('kick', 'guard', 0.45); break;
      case 'lowKick': strike('sweep', 'crouch', 0.5); break;
      case 'jumpKick': if (phase === 's') p.name = 'jump'; else { p.name = 'flykick'; p.strike = phase === 'a' ? 1 : 0; } break;
      case 'fireball': strike('throw', 'guard', 0.6); break;
      case 'uppercut':
        if (phase === 's') { p.name = 'crouch'; p.sy = 0.95; }
        else if (phase === 'a') { p.name = 'punch'; p.tilt = -0.3; p.strike = 1; p.sy = 1.06; }
        else p.name = 'jump';
        break;
      case 'spinKick':
        if (phase === 'a') { p.name = 'kick'; p.tilt = ((n * 0.45) % (Math.PI * 2)); p.strike = 1; }
        else windup('guard');
        break;
      case 'super':
        if (phase === 's') { p.name = 'throw'; p.sy = 1.04; }
        else if (phase === 'a') { p.name = 'punch'; p.dx = 14; p.strike = 1; }
        else p.name = 'guard';
        break;
    }
    return p;
  }
  switch (d.anim) {
    case 'walk':
    case 'back': {
      const ph = t * 11;
      p.lift = Math.abs(Math.sin(ph)) * 4;
      p.tilt = Math.sin(ph) * 0.03 + (d.anim === 'walk' ? 0.04 : -0.04);
      break;
    }
    case 'crouch': p.name = 'crouch'; break;
    case 'getup': p.name = 'crouch'; p.sy = 0.96; break;
    case 'jump': p.name = 'jump'; p.sy = 1.04; break;
    case 'fall': p.name = 'jump'; p.sy = 0.98; break;
    case 'block': p.name = 'block'; p.dx = -4; p.shield = 'high'; break;
    case 'crouchBlock': p.name = 'crouch'; p.shield = 'low'; break;
    case 'hit': p.name = 'hit'; p.dx = -6; p.tilt = -0.06; break;
    case 'ko':
    case 'down': p.name = 'down'; break;
    case 'win': p.name = 'win'; p.lift = Math.abs(Math.sin(t * 6)) * 10; break;
    default: p.sy = 1 + Math.sin(t * 4.2) * 0.015; break;
  }
  return p;
}

/** A pose the painter couldn't paint for a robot: the nearest pose it has (the game tilts it to fit). */
const STAND_IN: Partial<Record<PoseName, PoseName[]>> = {
  kick: ['flykick', 'punch'], flykick: ['kick', 'jump', 'punch'], sweep: ['crouch'], jump: ['crouch', 'guard'], down: ['hit', 'guard'],
  block: ['guard'], hit: ['guard'], punch: ['throw', 'guard'], throw: ['punch', 'guard'], crouch: ['guard'], win: ['guard'],
};

function poseImage(look: RobotLook, name: PoseName): { img: Picture; name: PoseName } | null {
  const robot = look.parts;
  const info = robot ? poseInfo(robot) : undefined;
  if (!robot || !info) return null;
  const chain = [name, ...(STAND_IN[name] ?? []), 'guard' as PoseName];
  const got = chain.find((n) => info[n]) ?? 'guard';
  const img = picture(`poses/${robot}/${got}`);
  if (!img) return null;
  return { img: robot === 'hero' ? repaint(img, look.colour) : img, name: got };
}

/** Draws the robot from its painted pose frames; false while they aren't ready (the caller falls back). */
function drawPosed(ctx: CanvasRenderingContext2D, d: RobotDraw): boolean {
  const { look } = d;
  const pick = pickPose(d);
  const got = poseImage(look, pick.name);
  if (!got) return false;
  const img = got.img;
  // Stand-ins: a robot without a lying-down painting tips over flat; a sweep from a crouch leans in; a jump stretches.
  if (got.name !== pick.name) {
    if (pick.name === 'down') {
      pick.tilt = -1.45;
      pick.dx -= 20;
    } else if (pick.name === 'sweep') {
      pick.tilt = 0.12;
      pick.dx += 8;
    } else if (pick.name === 'jump') pick.sy *= 1.06;
  }
  const info = poseInfo(look.parts ?? '')?.[got.name] ?? poseInfo(look.parts ?? '')?.guard;
  const size = (look.size ?? 1) * (d.scale ?? 1);
  // A standing robot ~140 units tall (the engine's robot is 150 with a slim push box), so two robots never hide each other.
  const k = 140 / POSE_CANVAS.stand;
  const powered = d.anim !== 'ko' && d.anim !== 'down' && !d.down;
  const pose = poseFor(d);
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.scale(d.face * size, size);
  if (pose.glow || d.invuln || (look.champion && powered)) {
    const gold = look.champion && !pose.glow && !d.invuln;
    const g = ctx.createRadialGradient(0, -85, 14, 0, -85, 125);
    g.addColorStop(0, gold ? 'rgba(255, 213, 74, 0.45)' : `rgba(255, 240, 140, ${0.6 * (pose.glow ?? 0.6)})`);
    g.addColorStop(1, 'rgba(255, 140, 220, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-140, -230, 280, 250);
  }
  ctx.save();
  ctx.translate(pick.dx, -pick.lift);
  if (pick.name === 'kick' && d.move === 'spinKick') {
    ctx.translate(0, -75);
    ctx.rotate(pick.tilt);
    ctx.translate(0, 75);
  } else ctx.rotate(pick.tilt);
  ctx.scale(pick.sx, pick.sy);
  const dw = POSE_CANVAS.w * k;
  const dh = POSE_CANVAS.h * k;
  const x0 = -POSE_CANVAS.ax * k;
  const y0 = -POSE_CANVAS.ay * k;
  if (!powered && d.down) ctx.globalAlpha = 0.85;
  ctx.drawImage(img, x0, y0, dw, dh);
  if (d.flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.75, d.flash / 6);
    ctx.drawImage(img, x0, y0, dw, dh);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = 1;
  const head: [number, number] = info ? [(info.head[0] - POSE_CANVAS.ax) * k, (info.head[1] - POSE_CANVAS.ay) * k] : [0, -150];
  if (look.parts === 'hero' && look.top && pick.name !== 'down') {
    ctx.save();
    ctx.translate(head[0], head[1] + 22);
    top(ctx, look.top, d.time, shade(look.trim, -0.35));
    ctx.restore();
  }
  ctx.restore();

  const glove = look.parts === 'hero' ? '#ffffff' : shade(look.colour, 0.55);
  if (pick.strike > 0) {
    if (pick.name === 'punch') {
      swoosh(ctx, 70, d.move === 'uppercut' ? -150 : -104, 34, 1, -0.9, 0.9, glove);
      burst(ctx, 102, d.move === 'uppercut' ? -160 : -104, 14, 0.8);
    } else if (pick.name === 'kick') swoosh(ctx, 60, -90, 44, 1, -0.5, 1.1, glove);
    else if (pick.name === 'sweep') swoosh(ctx, 64, -30, 44, 1, -0.2, 1.3, glove);
    else if (pick.name === 'flykick') swoosh(ctx, 56, -60, 42, 1, -0.3, 1.2, glove);
  }
  if (pick.shield) {
    const cy = pick.shield === 'low' ? -55 : -92;
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = '#7be0ff';
    ctx.fillStyle = 'rgba(123, 224, 255, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI / 6 + (i * Math.PI) / 3;
      ctx.lineTo(56 + Math.cos(ang) * 22, cy + Math.sin(ang) * 46);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if (!powered) {
    const cx = head[0];
    const cy = head[1] - 6;
    ctx.fillStyle = '#ffe14a';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = d.time * 3 + (i * Math.PI * 2) / 3;
      const x1 = cx + Math.cos(a) * 26;
      const y1 = cy + Math.sin(a) * 8;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const rr = j % 2 ? 3 : 7;
        const ang = (j / 10) * Math.PI * 2 - Math.PI / 2;
        ctx.lineTo(x1 + Math.cos(ang) * rr, y1 + Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
  return true;
}
