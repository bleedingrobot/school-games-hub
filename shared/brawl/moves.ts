// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Frame data, hurtboxes, combo scaling, the fighter states and the animation table, from neon-fist's fighter.neon.json and
 * index.html, written as TS literals so the engine needs no files. Names in Bolt Brawlers: `fireball` is the Spark Ball,
 * `uppercut` the Rocket Uppercut, `spinKick` the Spin Kick; `super` is new (the Super rush, docs/plans/brawl/CONTRACT.md).
 *
 * Boxes are in stage units relative to the fighter's feet, drawn facing right (x grows forward, y grows down, so y is negative
 * above the floor). The engine mirrors them for a fighter facing left.
 *
 * Exports (keep stable): MoveKey, Move, Box, MOVES, MOVE_KEYS, SPARK_BALL (the projectile's hit), SPARK_BALL_FLIGHT, SCALING, scaleAt,
 * HurtKey, HURT, FighterStateName, STATES, AnimName, ANIM, FRAME_MAPS, PUSHBOX.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type MoveKey = 'punch' | 'kick' | 'lowKick' | 'jumpKick' | 'fireball' | 'uppercut' | 'spinKick' | 'super';
export const MOVE_KEYS: readonly MoveKey[] = ['punch', 'kick', 'lowKick', 'jumpKick', 'fireball', 'uppercut', 'spinKick', 'super'];

export interface Move {
  key: MoveKey | 'sparkBall';
  anim: AnimName;
  startup: number;
  active: number;
  recovery: number;
  damage: number;
  chip: number;
  hitstun: number;
  blockstun: number;
  pushHit: number;
  pushBlock: number;
  selfPush: number;
  height: 'mid' | 'low' | 'overhead';
  weight: 'light' | 'heavy';
  meter: number;
  box: Box | null;
  cancelInto: readonly MoveKey[];
  cancelOnBlock?: boolean;
  air?: boolean;
  special?: boolean;
  projectile?: boolean;
  /** [from, to): steps the fighter can't be hit (neon-fist sets invuln = to at the start). */
  invuln?: readonly [number, number];
  launcher?: number;
  riseVel?: number;
  driveVel?: number;
  multiHit?: number;
  /** The Super: dashes forward at this speed through its active steps until it lands; can't be blocked. */
  rush?: number;
  unblockable?: boolean;
}

export const MOVES: Readonly<Record<MoveKey, Move>> = {
  punch: {
    key: 'punch', anim: 'punch', startup: 4, active: 3, recovery: 9, damage: 7, chip: 1, hitstun: 15, blockstun: 9, pushHit: 5, pushBlock: 3.4,
    selfPush: 0.6, height: 'mid', weight: 'light', meter: 6, box: { x: 26, y: -108, w: 62, h: 26 },
    cancelInto: ['kick', 'fireball', 'uppercut', 'spinKick'], cancelOnBlock: true,
  },
  kick: {
    key: 'kick', anim: 'kick', startup: 8, active: 4, recovery: 16, damage: 13, chip: 2, hitstun: 22, blockstun: 12, pushHit: 9, pushBlock: 5.6,
    selfPush: 1.2, height: 'mid', weight: 'heavy', meter: 9, box: { x: 24, y: -84, w: 80, h: 30 },
    cancelInto: ['fireball', 'uppercut', 'spinKick'], cancelOnBlock: true,
  },
  lowKick: {
    key: 'lowKick', anim: 'crouchKick', startup: 6, active: 3, recovery: 13, damage: 9, chip: 1, hitstun: 18, blockstun: 10, pushHit: 5.5,
    pushBlock: 3.6, selfPush: 0.4, height: 'low', weight: 'light', meter: 7, box: { x: 22, y: -34, w: 74, h: 26 },
    cancelInto: ['fireball', 'uppercut', 'spinKick'], cancelOnBlock: true,
  },
  jumpKick: {
    key: 'jumpKick', anim: 'jumpKick', startup: 5, active: 8, recovery: 6, damage: 11, chip: 2, hitstun: 20, blockstun: 11, pushHit: 6, pushBlock: 4,
    selfPush: 0, height: 'overhead', weight: 'heavy', meter: 8, box: { x: 22, y: -78, w: 74, h: 34 }, air: true, cancelInto: [],
  },
  fireball: {
    key: 'fireball', anim: 'fireball', startup: 11, active: 2, recovery: 26, damage: 0, chip: 0, hitstun: 0, blockstun: 0, pushHit: 0, pushBlock: 0,
    selfPush: 0, height: 'mid', weight: 'light', meter: 0, special: true, projectile: true, box: null, cancelInto: [],
  },
  uppercut: {
    key: 'uppercut', anim: 'uppercut', startup: 3, active: 12, recovery: 30, damage: 16, chip: 3, hitstun: 34, blockstun: 14, pushHit: 3, pushBlock: 5,
    selfPush: 0, height: 'mid', weight: 'heavy', meter: 0, special: true, invuln: [0, 6], launcher: -15.5, box: { x: 6, y: -186, w: 62, h: 120 },
    riseVel: -14.2, cancelInto: [],
  },
  spinKick: {
    key: 'spinKick', anim: 'spinKick', startup: 7, active: 14, recovery: 22, damage: 14, chip: 3, hitstun: 26, blockstun: 13, pushHit: 8, pushBlock: 6,
    selfPush: 0, height: 'mid', weight: 'heavy', meter: 0, special: true, multiHit: 6, box: { x: 14, y: -118, w: 92, h: 96 }, driveVel: 6.4,
    cancelInto: [],
  },
  // Bolt Brawlers' Super: a short flash, then a rush across the stage that can't be blocked; the robot can't be hit throughout.
  super: {
    key: 'super', anim: 'super', startup: 10, active: 40, recovery: 24, damage: 30, chip: 0, hitstun: 56, blockstun: 0, pushHit: 10, pushBlock: 0,
    selfPush: 0, height: 'mid', weight: 'heavy', meter: 0, special: true, invuln: [0, 74], launcher: -13, box: { x: 0, y: -210, w: 96, h: 210 },
    rush: 15, unblockable: true, cancelInto: [],
  },
};

/** The Spark Ball's hit (neon-fist's Projectiles.DATA). */
export const SPARK_BALL: Move = {
  key: 'sparkBall', anim: 'fireball', startup: 0, active: 1, recovery: 0, damage: 10, chip: 2, hitstun: 24, blockstun: 12, pushHit: 7, pushBlock: 4.5,
  selfPush: 0, height: 'mid', weight: 'light', meter: 5, box: null, cancelInto: [],
};
/** Spawned this far in front of the robot and this high, flying at `speed` for `life` steps; its hit box is `size` square. */
export const SPARK_BALL_FLIGHT = { ahead: 54, up: -98, speed: 8.6, life: 150, size: 40, max: 8 } as const;

/** neon-fist's progressive combo scaling (by hits already in the combo). */
export const SCALING = {
  damage: [1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3],
  hitstun: [1, 1, 0.96, 0.92, 0.88, 0.85, 0.82, 0.8, 0.78, 0.76, 0.74],
  gravity: [1, 1, 1.06, 1.14, 1.24, 1.36, 1.5, 1.66, 1.84, 2, 2.2],
  minDamage: 1,
  comboDecay: 26,
} as const;
export const scaleAt = (table: readonly number[], n: number): number => table[Math.min(n, table.length - 1)];

export type HurtKey = 'stand' | 'crouch' | 'air' | 'hit' | 'ko';
export const HURT: Readonly<Record<HurtKey, readonly Box[]>> = {
  stand: [{ x: -24, y: -152, w: 48, h: 56 }, { x: -26, y: -100, w: 54, h: 100 }],
  crouch: [{ x: -26, y: -92, w: 54, h: 92 }],
  air: [{ x: -24, y: -132, w: 50, h: 60 }, { x: -24, y: -78, w: 48, h: 70 }],
  hit: [{ x: -30, y: -146, w: 54, h: 146 }],
  ko: [{ x: -46, y: -46, w: 98, h: 46 }],
};
/** Robots push each other apart with this box (relative to the feet). */
export const PUSHBOX: Box = { x: -26, y: -150, w: 52, h: 150 };

export type FighterStateName =
  | 'idle' | 'walk' | 'back' | 'crouch' | 'jump' | 'attack' | 'crouchAtk' | 'airAtk' | 'special' | 'block' | 'crouchBlock'
  | 'hitstun' | 'airstun' | 'blockstun' | 'down' | 'getup' | 'ko' | 'win' | 'frozen';

/** neon-fist's state machine table: busy (can't act), the animation it shows, and which hurtboxes it has. */
export const STATES: Readonly<Record<FighterStateName, { busy: boolean; anim: AnimName | null; hurt: HurtKey }>> = {
  idle: { busy: false, anim: 'idle', hurt: 'stand' },
  walk: { busy: false, anim: 'walk', hurt: 'stand' },
  back: { busy: false, anim: 'back', hurt: 'stand' },
  crouch: { busy: false, anim: 'crouch', hurt: 'crouch' },
  jump: { busy: false, anim: 'jump', hurt: 'air' },
  attack: { busy: true, anim: null, hurt: 'stand' },
  crouchAtk: { busy: true, anim: null, hurt: 'crouch' },
  airAtk: { busy: true, anim: null, hurt: 'air' },
  special: { busy: true, anim: null, hurt: 'stand' },
  block: { busy: false, anim: 'block', hurt: 'stand' },
  crouchBlock: { busy: false, anim: 'crouchBlock', hurt: 'crouch' },
  hitstun: { busy: true, anim: 'hit', hurt: 'hit' },
  airstun: { busy: true, anim: 'hit', hurt: 'air' },
  blockstun: { busy: true, anim: 'block', hurt: 'stand' },
  down: { busy: true, anim: 'down', hurt: 'ko' },
  getup: { busy: true, anim: 'getup', hurt: 'crouch' },
  ko: { busy: true, anim: 'ko', hurt: 'ko' },
  win: { busy: true, anim: 'win', hurt: 'stand' },
  frozen: { busy: true, anim: 'idle', hurt: 'stand' },
};

export type AnimName =
  | 'idle' | 'walk' | 'back' | 'crouch' | 'jump' | 'fall' | 'punch' | 'kick' | 'crouchKick' | 'jumpKick' | 'block' | 'crouchBlock' | 'hit'
  | 'ko' | 'win' | 'fireball' | 'uppercut' | 'spinKick' | 'super' | 'down' | 'getup';

/**
 * neon-fist's animation table: `frames` poses (the screens draw pose `animFrame`, 0 up to frames − 1), each held `hold` steps,
 * looping or not. A move's poses follow its frame data instead (FRAME_MAPS: s = startup, a = active, r = recovery poses).
 */
export const ANIM: Readonly<Record<AnimName, { frames: number; hold: number; loop: boolean }>> = {
  idle: { frames: 4, hold: 8, loop: true },
  walk: { frames: 4, hold: 6, loop: true },
  back: { frames: 4, hold: 6, loop: true },
  crouch: { frames: 1, hold: 99, loop: true },
  jump: { frames: 1, hold: 99, loop: true },
  fall: { frames: 1, hold: 99, loop: true },
  punch: { frames: 3, hold: 0, loop: false },
  kick: { frames: 3, hold: 0, loop: false },
  crouchKick: { frames: 3, hold: 0, loop: false },
  jumpKick: { frames: 1, hold: 99, loop: false },
  block: { frames: 1, hold: 99, loop: true },
  crouchBlock: { frames: 1, hold: 99, loop: true },
  hit: { frames: 2, hold: 5, loop: false },
  ko: { frames: 3, hold: 7, loop: false },
  down: { frames: 1, hold: 1, loop: false },
  getup: { frames: 1, hold: 1, loop: false },
  win: { frames: 2, hold: 12, loop: true },
  fireball: { frames: 3, hold: 0, loop: false },
  uppercut: { frames: 3, hold: 0, loop: false },
  spinKick: { frames: 4, hold: 0, loop: false },
  super: { frames: 3, hold: 0, loop: false },
};

export const FRAME_MAPS: Readonly<Record<MoveKey, { s: readonly number[]; a: readonly number[]; r: readonly number[]; altRate?: number }>> = {
  punch: { s: [0], a: [1], r: [2] },
  kick: { s: [0], a: [1], r: [2] },
  lowKick: { s: [0], a: [1], r: [2] },
  jumpKick: { s: [0], a: [0], r: [0] },
  fireball: { s: [0], a: [1], r: [2] },
  uppercut: { s: [0], a: [1], r: [2] },
  spinKick: { s: [0], a: [1, 2], r: [3], altRate: 3 },
  super: { s: [0], a: [1], r: [2] },
};
