// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Bolt Brawlers' fight engine (docs/plans/brawl/CONTRACT.md "Engine"): neon-fist's InputBuffer, Fighter, Projectiles,
 * updateFlow, resolveCombat and simulate, rewritten as pure functions over a plain JSON state, so the browser can play a fight
 * live and the server can replay the same inputs (`replayFight`) and get exactly the same result. The state holds everything,
 * the seeded rng included (a 32-bit xorshift); particles, camera, shake and sounds are drawing only (screens).
 *
 * What changed from neon-fist: no motion inputs (SPECIAL = Spark Ball, ↑+SPECIAL = Rocket Uppercut, ↓+SPECIAL = Spin Kick, each
 * only if owned, else a Spark Ball); a jump starts once ↑ has been held JUMP_DELAY steps (so ↑+Special is never a jump); 60 s
 * rounds; a timed-out round goes to more power left as a share of the robot's max (an exact tie gives nobody the round; a double
 * KO too); after 3 rounds the one with more round wins takes the match, a tie goes to the rival; the Super bar is kept from round
 * to round; the loadout and the rival change power, damage, speed and bar fill; Gentle mode; the first fight's power floor; the
 * Super (below).
 *
 * The Super: when the pupil presses SUPER with a full bar (fight phase, on the ground, not mid-move or stunned) the step ends with
 * `s.pendingSuper = { index }` (index = 0, 1, 2 … in the order Supers are asked this fight) and a `super-ask` event, and
 * **stepFight does nothing and returns [] until `resolveSuper(s, right)`** (the browser pauses, asks, resolves). Right: the Super
 * rush (unblockable, SUPER_DAMAGE × power core, the robot can't be hit during it), bar to 0. Wrong: bar to SUPER_MISS_METER.
 * With maths off, and for asks past SUPER_SLOTS, the Super happens at once as right (no pending, no ask event).
 * `replayFight` resolves each ask from `superRight[index]` (missing: right).
 *
 * Exports (keep stable):
 *   newFight(rivalNo, loadout, opts) -> FightState         opts { gentle, champion, maths, firstFight, seed (integer, or the server's seed text) }
 *   stepFight(s, mask) -> FightEvent[]                     one step (1/60 s); mask bits are BTN in config.ts (pupil only)
 *   resolveSuper(s, right) -> FightEvent[]
 *   replayFight(rivalNo, loadout, masks, superRight, opts) -> { valid, state, steps }   valid: the inputs end exactly when the match does
 *   medalFor(s) -> Medal | null, boltsFor(s), encodeInputs(masks), decodeInputs(text), stateKey(s), fightSeed(text)
 *   drawing helpers: hurtboxes(f), hitbox(f), isFree(f), tierOf(rivalNo)
 *   types: FightState, Fighter, Projectile, FightEvent, FightEventType, Phase, Outcome, Medal, FightOptions, Replay
 *
 * Events: 'hit' | 'block' (who = attacker, move, damage, combo), 'whiff' (who, move), 'special' (who, move), 'projectile' (who:
 * a Spark Ball thrown), 'ko' (who = the robot powered down), 'round-start' (FIGHT!), 'round-end' (who = winner or -1, by), 'super-ask'
 * (index), 'super-go', 'super-hit' (damage), 'super-miss', 'rival-super', 'match-end' (who = 0 the pupil won, 1 the rival won),
 * 'jump', 'land'. Every event has type, x, y, damage, combo, who.
 */
import {
  BOLTS, BTN, BUFFER_STEPS, CHARGER_GAIN, CORE_DAMAGE, ARMOUR_HP, FIRST_FIGHT_FLOOR, FLOOR_Y, GENTLE_DAMAGE, GOLD_HP_PCT, HITSTOP, INTRO_FIGHT,
  JUMP_DELAY, KNOCKDOWN, KO_HOLD, MASK_LIMIT, MAX_FIGHT_STEPS, MAX_INPUT_TEXT, MAX_ROUNDS, METER_MAX, PHYS, ROUND_END, ROUND_SECONDS, START_X,
  CHAMPION_BOLTS, STEPS_PER_SECOND, SUPER_DAMAGE, SUPER_MISS_METER, SUPER_SLOTS, TIER_BOLTS, WALL_L, WALL_R, WINS_NEEDED,
} from './config';
import { cpuMask } from './cpu';
import type { Loadout } from './garage';
import {
  ANIM, FRAME_MAPS, HURT, MOVES, PUSHBOX, SCALING, SPARK_BALL, SPARK_BALL_FLIGHT, STATES, scaleAt, type AnimName, type Box,
  type FighterStateName, type Move, type MoveKey,
} from './moves';
import { fightRival, rivalByN, RIVALS } from './rivals';

export type Phase = 'intro' | 'fight' | 'ko' | 'roundEnd' | 'matchEnd';
export type Outcome = 'fighting' | 'won' | 'lost';
export type Medal = 'bronze' | 'silver' | 'gold';

/** The buffered buttons, in this order: punch, kick, up, block, special, super. */
const BUTTON_BITS = [BTN.PUNCH, BTN.KICK, BTN.UP, BTN.BLOCK, BTN.SPECIAL, BTN.SUPER] as const;
const PUNCH = 0;
const KICK = 1;
const UP = 2;
const SPECIAL = 4;
const SUPER = 5;

/** neon-fist's InputBuffer without the motion parser: the held mask, and for each button how long ago it was pressed and whether that press is used. */
export interface InputBuf {
  prev: number;
  held: number;
  age: number[];
  used: boolean[];
}

export interface Fighter {
  idx: 0 | 1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  state: FighterStateName;
  stateFrame: number;
  move: MoveKey | null;
  moveFrame: number;
  hasHit: boolean;
  hitTargets: number;
  multiTick: number;
  canCancel: boolean;
  cancelUsed: boolean;
  stun: number;
  hp: number;
  maxHp: number;
  /** The Super bar, 0 to METER_MAX. */
  meter: number;
  combo: number;
  comboTimer: number;
  comboDamage: number;
  gravMul: number;
  anim: AnimName;
  animFrame: number;
  animTick: number;
  onGround: boolean;
  invuln: number;
  /** Steps of the white hit flash left (drawing). */
  flash: number;
  rounds: number;
  buf: InputBuf;
  /** × damage dealt, × walk speed, × Super bar fill. */
  damage: number;
  speed: number;
  meterGain: number;
  specials: { uppercut: boolean; spin: boolean };
  /** Supers done this fight. */
  supers: number;
  /** Knocked down by the hit it's flying from (lies down when it lands). */
  knock: boolean;
  /** Extra wind-up steps before each attack (rivals, so kids can see attacks coming), and the ones left on this attack. */
  slow: number;
  windup: number;
  /** The computer player's memory (rival only): steps to the next decision, the mask it holds meanwhile, steps to its next close attack. */
  ai: { think: number; held: number; attackT: number };
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  owner: 0 | 1;
  life: number;
  anim: number;
}

export interface FightState {
  rivalNo: number;
  /** A Champion rematch (rivals.ts championOf): the rival's champion stats, 1.5× bolts. */
  champion: boolean;
  gentle: boolean;
  maths: boolean;
  firstFight: boolean;
  seed: number;
  rng: number;
  step: number;
  phase: Phase;
  phaseT: number;
  round: number;
  /** Whole seconds left in the round, and steps into the current second. */
  timer: number;
  timerSub: number;
  hitstop: number;
  /** The round just ended: who won it (0 pupil, 1 rival, -1 nobody) and how. */
  roundWinner: -1 | 0 | 1 | null;
  roundBy: 'ko' | 'time' | null;
  fighters: [Fighter, Fighter];
  projectiles: Projectile[];
  pendingSuper: { index: number } | null;
  superAsks: number;
  /** Each Super asked: was it answered right. */
  supers: boolean[];
  superWanted: boolean;
  outcome: Outcome;
  finished: boolean;
  roundsWon: number;
  roundsLost: number;
  hitsLanded: number;
  bestCombo: number;
  supersLanded: number;
  flawlessRounds: number;
  /** The pupil's power left at the end of the last round, % of max. */
  hpLeftPct: number;
  boltsGot: number;
}

export type FightEventType =
  | 'hit' | 'block' | 'whiff' | 'special' | 'projectile' | 'ko' | 'round-start' | 'round-end' | 'super-ask' | 'super-go' | 'super-hit'
  | 'super-miss' | 'rival-super' | 'match-end' | 'jump' | 'land' | 'down';

export interface FightEvent {
  type: FightEventType;
  x: number;
  y: number;
  damage: number;
  combo: number;
  /** 0 the pupil, 1 the rival, -1 nobody (see the list in the file header). */
  who: number;
  move?: MoveKey | 'sparkBall';
  index?: number;
  by?: 'ko' | 'time';
  /** A hit during the other robot's wind-up. */
  counter?: boolean;
  /** The hit knocks the robot down. */
  knock?: boolean;
}

export interface FightOptions {
  gentle?: boolean;
  /** A Champion rematch. */
  champion?: boolean;
  maths?: boolean;
  firstFight?: boolean;
  /** An integer, or the server's seed text (hashed with fightSeed). */
  seed?: number | string;
}

// ---- rng (neon-fist's Rng, kept in the state) --------------------------------------------------------------------------------

/** A number from 0 up to 1 from the state's xorshift32. */
export function rand(s: FightState): number {
  let x = s.rng >>> 0;
  x ^= x << 13;
  x >>>= 0;
  x ^= x >>> 17;
  x ^= x << 5;
  x >>>= 0;
  s.rng = x === 0 ? 1 : x;
  return s.rng / 4294967296;
}

/** The fight's integer seed from the server's seed text (FNV-1a). */
export function fightSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0 || 1;
}

/** The rival's league (1..3), for bolts. */
export const tierOf = (rivalNo: number): number => rivalByN(rivalNo)?.league ?? 1;

// ---- set up --------------------------------------------------------------------------------------------------------------------

const level = (table: readonly number[], n: number): number => table[Math.max(1, Math.min(table.length, Math.floor(n) || 1)) - 1];

function makeFighter(idx: 0 | 1, maxHp: number, damage: number, speed: number, meterGain: number, specials: { uppercut: boolean; spin: boolean }): Fighter {
  const f: Fighter = {
    idx, x: START_X[idx], y: FLOOR_Y, vx: 0, vy: 0, face: idx === 0 ? 1 : -1, state: 'frozen', stateFrame: 0, move: null, moveFrame: 0, hasHit: false,
    hitTargets: 0, multiTick: 0, canCancel: false, cancelUsed: false, stun: 0, hp: maxHp, maxHp, meter: 0, combo: 0, comboTimer: 0, comboDamage: 0,
    gravMul: 1, anim: 'idle', animFrame: 0, animTick: 0, onGround: true, invuln: 0, flash: 0, rounds: 0,
    buf: { prev: 0, held: 0, age: [99, 99, 99, 99, 99, 99], used: [false, false, false, false, false, false] },
    damage, speed, meterGain, specials: { ...specials }, supers: 0, ai: { think: 0, held: 0, attackT: 0 }, knock: false, slow: 0, windup: 0,
  };
  return f;
}

/** neon-fist's Fighter.reset(false): back to the start line for a new round (power full; the Super bar is kept). */
function resetFighter(f: Fighter): void {
  f.x = START_X[f.idx];
  f.y = FLOOR_Y;
  f.vx = 0;
  f.vy = 0;
  f.face = f.idx === 0 ? 1 : -1;
  f.state = 'frozen';
  f.stateFrame = 0;
  f.move = null;
  f.moveFrame = 0;
  f.hasHit = false;
  f.hitTargets = 0;
  f.multiTick = 0;
  f.canCancel = false;
  f.cancelUsed = false;
  f.stun = 0;
  f.hp = f.maxHp;
  f.combo = 0;
  f.comboTimer = 0;
  f.comboDamage = 0;
  f.gravMul = 1;
  f.anim = 'idle';
  f.animFrame = 0;
  f.animTick = 0;
  f.onGround = true;
  f.invuln = 0;
  f.flash = 0;
  f.buf = { prev: 0, held: 0, age: [99, 99, 99, 99, 99, 99], used: [false, false, false, false, false, false] };
  f.ai = { think: 0, held: 0, attackT: 0 };
  f.knock = false;
  f.windup = 0;
}

export function newFight(rivalNo: number, loadout: Loadout, opts: FightOptions = {}): FightState {
  const champion = opts.champion === true;
  const rival = fightRival(rivalNo, champion) ?? fightRival(1, champion) ?? RIVALS[0];
  const gentle = opts.gentle === true;
  const seed = typeof opts.seed === 'string' ? fightSeed(opts.seed) : (Math.floor(opts.seed ?? 1) >>> 0) || 1;
  const pupil = makeFighter(0, level(ARMOUR_HP, loadout.armour), level(CORE_DAMAGE, loadout.core), 1, level(CHARGER_GAIN, loadout.charger), {
    uppercut: loadout.specials?.uppercut === true, spin: loadout.specials?.spin === true,
  });
  const foe = makeFighter(1, rival.hp, rival.damage * (gentle ? GENTLE_DAMAGE : 1), rival.speed, 1, rival.specials);
  const windup = KNOCKDOWN.rivalWindup[Math.max(0, Math.min(2, rival.league - 1))];
  foe.slow = Math.round(champion ? windup / 2 : windup) + (gentle ? KNOCKDOWN.gentleWindup : 0);
  return {
    rivalNo: rival.n, champion, gentle, maths: opts.maths !== false, firstFight: opts.firstFight === true, seed, rng: seed,
    step: 0, phase: 'intro', phaseT: 0, round: 1, timer: ROUND_SECONDS, timerSub: 0, hitstop: 0, roundWinner: null, roundBy: null,
    fighters: [pupil, foe], projectiles: [], pendingSuper: null, superAsks: 0, supers: [], superWanted: false, outcome: 'fighting', finished: false,
    roundsWon: 0, roundsLost: 0, hitsLanded: 0, bestCombo: 0, supersLanded: 0, flawlessRounds: 0, hpLeftPct: 100, boltsGot: 0,
  };
}

// ---- boxes ---------------------------------------------------------------------------------------------------------------------

const overlap = (a: Box, b: Box): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const place = (f: Fighter, b: Box): Box => ({ x: f.x + (f.face > 0 ? b.x : -b.x - b.w), y: f.y + b.y, w: b.w, h: b.h });

/** Where the robot can be hit (stage units). */
export const hurtboxes = (f: Fighter): Box[] => HURT[STATES[f.state].hurt].map((b) => place(f, b));

/** Where the robot's move hits this step, or null. */
export function hitbox(f: Fighter): Box | null {
  if (!f.move) return null;
  const m = MOVES[f.move];
  if (!m.box) return null;
  if (f.moveFrame < m.startup || f.moveFrame >= m.startup + m.active) return null;
  if (m.multiHit) {
    if (f.multiTick !== 0) return null;
  } else if (f.hasHit) return null;
  return place(f, m.box);
}

/** Free to act: not mid-move, stunned, knocked out or frozen. */
export const isFree = (f: Fighter): boolean => !f.move && !STATES[f.state].busy;

// ---- the fighter (neon-fist's Fighter) ----------------------------------------------------------------------------------------

function setAnim(f: Fighter, a: AnimName): void {
  if (f.anim !== a) {
    f.anim = a;
    f.animFrame = 0;
    f.animTick = 0;
  }
}
function setState(f: Fighter, st: FighterStateName, anim?: AnimName): void {
  if (f.state === st && !anim) return;
  f.state = st;
  f.stateFrame = 0;
  const a = anim ?? STATES[st].anim;
  if (a) setAnim(f, a);
}

const ev = (out: FightEvent[], type: FightEventType, x: number, y: number, who: number, extra: Partial<FightEvent> = {}): void => {
  out.push({ type, x, y, damage: 0, combo: 0, who, ...extra });
};

function pushInput(f: Fighter, mask: number): void {
  const b = f.buf;
  const rising = mask & ~b.prev;
  for (let i = 0; i < BUTTON_BITS.length; i++) {
    if (rising & BUTTON_BITS[i]) {
      b.age[i] = 0;
      b.used[i] = false;
    } else if (b.age[i] < 99) b.age[i]++;
  }
  b.prev = mask;
  b.held = mask;
}
const avail = (f: Fighter, i: number): boolean => !f.buf.used[i] && f.buf.age[i] <= BUFFER_STEPS;
const consume = (f: Fighter, i: number): void => {
  f.buf.used[i] = true;
};

/** Simple buttons in place of neon-fist's motions: ↑+Special, ↓+Special, Special. */
function pickSpecial(f: Fighter): MoveKey | null {
  if (!avail(f, SPECIAL)) return null;
  if (f.buf.held & BTN.UP && f.specials.uppercut) return 'uppercut';
  if (f.buf.held & BTN.DOWN && f.specials.spin) return 'spinKick';
  return 'fireball';
}

function startMove(s: FightState, f: Fighter, key: MoveKey, isCancel: boolean, out: FightEvent[]): void {
  const m = MOVES[key];
  f.move = key;
  f.moveFrame = 0;
  f.hasHit = false;
  f.hitTargets = 0;
  f.multiTick = 0;
  f.canCancel = false;
  f.cancelUsed = isCancel;
  f.windup = isCancel || m.key === 'super' ? 0 : f.slow;
  if (m.invuln) f.invuln = m.invuln[1];
  const st: FighterStateName = m.special ? 'special' : !f.onGround ? 'airAtk' : key === 'lowKick' ? 'crouchAtk' : 'attack';
  setState(f, st, m.anim);
  if (m.riseVel) {
    f.vy = m.riseVel;
    f.onGround = false;
  }
  if (m.driveVel) f.vx = f.face * m.driveVel;
  if (m.special && key !== 'super') ev(out, 'special', f.x, f.y - 100, f.idx, { move: key });
  void s;
}

function addMeter(f: Fighter, v: number): void {
  f.meter = Math.max(0, Math.min(METER_MAX, f.meter + v * f.meterGain));
}

/** Juice.impact's hit stop (the shake and flash are the screens'). */
function impact(s: FightState, atk: Move, blocked: boolean): void {
  let hs: number;
  if (blocked) hs = HITSTOP.block;
  else if (atk.key === 'super') hs = HITSTOP.super;
  else if (atk.weight === 'heavy') hs = atk.special ? HITSTOP.special : HITSTOP.heavy;
  else hs = HITSTOP.light;
  if (atk.multiHit) hs = HITSTOP.multiHit;
  s.hitstop = Math.max(s.hitstop, hs);
}

/** neon-fist's Fighter.takeHit. */
function takeHit(s: FightState, f: Fighter, atk: Move, attacker: Fighter, out: FightEvent[]): void {
  if (f.invuln > 0) return;
  let blocked = false;
  if (!atk.unblockable) {
    if (f.state === 'block' && atk.height !== 'low') blocked = true;
    if (f.state === 'crouchBlock' && atk.height !== 'overhead') blocked = true;
  }
  const blockedLow = f.state === 'crouchBlock';
  const dir = attacker.face;
  const cx = (f.x + attacker.x) / 2;
  const cy = f.y - 100;
  if (blocked) {
    const chip = Math.round(atk.chip * attacker.damage);
    f.hp = Math.max(0, f.hp - chip);
    floorHp(s, f);
    f.stun = atk.blockstun;
    setState(f, 'blockstun', blockedLow ? 'crouchBlock' : 'block');
    f.vx = dir * atk.pushBlock;
    addMeter(f, atk.chip * 1.5);
    addMeter(attacker, atk.meter * 0.4);
    impact(s, atk, true);
    attacker.vx -= attacker.face * atk.selfPush;
    if (atk.cancelOnBlock) attacker.canCancel = true;
    ev(out, 'block', cx, cy, attacker.idx, { damage: chip, move: atk.key });
    return;
  }
  const n = attacker.combo;
  const dmg = atk.key === 'super'
    ? Math.round(SUPER_DAMAGE * attacker.damage)
    : Math.max(SCALING.minDamage, Math.round(atk.damage * scaleAt(SCALING.damage, n) * attacker.damage));
  f.hp = Math.max(0, f.hp - dmg);
  floorHp(s, f);
  // A counter: hit during its own wind-up.
  const fm = f.move ? MOVES[f.move] : null;
  const counter = !!fm && fm.key !== 'super' && f.moveFrame < fm.startup;
  f.stun = Math.round(atk.hitstun * scaleAt(SCALING.hitstun, n) * (counter ? KNOCKDOWN.counterStun : 1));
  f.gravMul = scaleAt(SCALING.gravity, n);
  f.move = null;
  f.windup = 0;
  // Knockdowns: sweeps, uppercuts, the Super, and a heavy hit that ends a combo of 3 or more.
  const knock = atk.key === 'lowKick' || atk.key === 'uppercut' || atk.key === 'super' || (atk.weight === 'heavy' && n + 1 >= KNOCKDOWN.comboHits);
  if (knock) {
    f.knock = true;
    if (!atk.launcher && f.onGround) {
      f.vy = -6.5;
      f.onGround = false;
    }
  }
  const airborne = !f.onGround || !!atk.launcher;
  setState(f, airborne ? 'airstun' : 'hitstun', 'hit');
  f.flash = 6;
  f.vx = dir * atk.pushHit;
  if (atk.launcher) {
    f.vy = atk.launcher;
    f.onGround = false;
  } else if (!f.onGround) f.vy = Math.min(f.vy, -3);
  attacker.combo++;
  attacker.comboTimer = SCALING.comboDecay;
  attacker.comboDamage += dmg;
  addMeter(attacker, atk.meter);
  addMeter(f, atk.meter * 0.5);
  impact(s, atk, false);
  if (atk.cancelInto.length) attacker.canCancel = true;
  if (attacker.idx === 0) {
    s.hitsLanded++;
    s.bestCombo = Math.max(s.bestCombo, attacker.combo);
  }
  if (atk.key === 'super') {
    if (attacker.idx === 0) s.supersLanded++;
    ev(out, 'super-hit', cx, cy, attacker.idx, { damage: dmg, combo: attacker.combo, move: 'super', knock: true });
  } else ev(out, 'hit', cx, cy, attacker.idx, { damage: dmg, combo: attacker.combo, move: atk.key, counter: counter || undefined, knock: knock || undefined });
}

/** The pupil's very first fight: power never drops below FIRST_FIGHT_FLOOR. */
function floorHp(s: FightState, f: Fighter): void {
  if (s.firstFight && f.idx === 0) f.hp = Math.max(f.hp, Math.min(f.maxHp, FIRST_FIGHT_FLOOR));
}

function applyPhysics(s: FightState, f: Fighter, opp: Fighter, out: FightEvent[]): void {
  if (!f.onGround) {
    f.vy += PHYS.gravity * f.gravMul;
    f.vx *= PHYS.airFriction;
  } else if (STATES[f.state].busy || f.state === 'block' || f.state === 'crouchBlock') {
    const m = f.move ? MOVES[f.move] : null;
    // The Super keeps its rush speed through its active steps until it lands.
    if (!(m?.rush && f.moveFrame >= m.startup && f.moveFrame < m.startup + m.active && !f.hasHit)) f.vx *= PHYS.friction;
  }
  f.vx = Math.max(-PHYS.maxPush, Math.min(PHYS.maxPush, f.vx));
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= FLOOR_Y) {
    if (!f.onGround) ev(out, 'land', f.x, FLOOR_Y, f.idx, { damage: Math.min(14, Math.abs(f.vy)) });
    f.y = FLOOR_Y;
    f.vy = 0;
    f.onGround = true;
    f.gravMul = 1;
    if (f.state === 'airstun' && f.knock) {
      f.knock = false;
      f.stun = KNOCKDOWN.down;
      f.invuln = KNOCKDOWN.down + KNOCKDOWN.getup;
      f.combo = 0;
      setState(f, 'down');
      ev(out, 'down', f.x, FLOOR_Y, f.idx);
    } else if (f.state === 'airstun') {
      f.stun = Math.max(f.stun, 8);
      setState(f, 'hitstun', 'hit');
    } else if ((f.state === 'jump' || f.state === 'airAtk') && !f.move) setState(f, 'idle');
  } else f.onGround = false;
  f.x = Math.max(WALL_L, Math.min(WALL_R, f.x));
  const a: Box = { x: f.x + PUSHBOX.x, y: f.y + PUSHBOX.y, w: PUSHBOX.w, h: PUSHBOX.h };
  const b: Box = { x: opp.x + PUSHBOX.x, y: opp.y + PUSHBOX.y, w: PUSHBOX.w, h: PUSHBOX.h };
  if (overlap(a, b)) {
    const ov = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const side = f.x < opp.x ? -1 : 1;
    const half = ov / 2 + 0.1;
    f.x = Math.max(WALL_L, Math.min(WALL_R, f.x + side * half));
    opp.x = Math.max(WALL_L, Math.min(WALL_R, opp.x - side * half));
  }
  if (!f.move && !STATES[f.state].busy) f.face = opp.x >= f.x ? 1 : -1;
  void s;
}

function advanceAnim(f: Fighter): void {
  const a = ANIM[f.anim];
  if (f.move) {
    const m = MOVES[f.move];
    const fm = FRAME_MAPS[f.move];
    const n = f.moveFrame;
    const list = n < m.startup ? fm.s : n < m.startup + m.active ? fm.a : fm.r;
    const rate = fm.altRate ?? 1;
    const k = list.length === 1 ? list[0] : list[Math.floor(n / rate) % list.length];
    f.animFrame = Math.min(k, a.frames - 1);
    return;
  }
  if (a.frames === 1) {
    f.animFrame = 0;
    return;
  }
  if (++f.animTick >= a.hold) {
    f.animTick = 0;
    if (f.animFrame < a.frames - 1) f.animFrame++;
    else if (a.loop) f.animFrame = 0;
  }
}

/** neon-fist's Fighter.update for one step. */
function updateFighter(s: FightState, f: Fighter, mask: number, opp: Fighter, out: FightEvent[]): void {
  f.stateFrame++;
  if (f.invuln > 0) f.invuln--;
  if (f.flash > 0) f.flash--;
  if (f.comboTimer > 0 && --f.comboTimer === 0) {
    f.combo = 0;
    f.comboDamage = 0;
  }
  if (f.onGround && f.state !== 'airstun') f.gravMul = 1;
  pushInput(f, mask);
  const done = () => {
    applyPhysics(s, f, opp, out);
    advanceAnim(f);
  };

  if (f.state === 'ko' || f.state === 'win' || f.state === 'frozen') return done();
  if (f.state === 'down') {
    if (--f.stun <= 0) {
      f.stun = KNOCKDOWN.getup;
      setState(f, 'getup');
    }
    return done();
  }
  if (f.state === 'getup') {
    if (--f.stun <= 0) setState(f, 'idle');
    return done();
  }
  if (f.state === 'hitstun' || f.state === 'airstun' || f.state === 'blockstun') {
    if (--f.stun <= 0 && (f.onGround || f.state === 'blockstun')) setState(f, f.onGround ? 'idle' : 'jump');
    return done();
  }

  if (f.move && f.windup > 0) {
    f.windup--;
    return done();
  }
  if (f.move) {
    f.moveFrame++;
    const m = MOVES[f.move];
    const total = m.startup + m.active + m.recovery;
    if (m.multiHit && f.multiTick > 0) f.multiTick--;
    if (f.onGround && !m.driveVel && !m.rush) f.vx *= 0.6;
    if (m.rush && f.moveFrame === m.startup) f.vx = f.face * m.rush;
    if (m.projectile && f.moveFrame === m.startup) spawnBall(s, f, out);
    // A connected normal may be cancelled in its active or recovery steps into a listed follow-up.
    if (f.canCancel && !f.cancelUsed && m.cancelInto.length && f.moveFrame >= m.startup) {
      const sp = pickSpecial(f);
      if (sp && m.cancelInto.includes(sp)) {
        consume(f, SPECIAL);
        startMove(s, f, sp, true, out);
        return done();
      }
      if (m.cancelInto.includes('kick') && avail(f, KICK)) {
        consume(f, KICK);
        startMove(s, f, 'kick', true, out);
        return done();
      }
    }
    if (f.moveFrame >= total) {
      if (m.box && !f.hasHit && f.hitTargets === 0) ev(out, 'whiff', f.x, f.y - 100, f.idx, { move: f.move });
      f.move = null;
      f.canCancel = false;
      const down = (f.buf.held & BTN.DOWN) !== 0;
      setState(f, f.onGround ? (down ? 'crouch' : 'idle') : 'jump');
    } else return done();
  }

  // Free: use the buffer.
  const held = f.buf.held;
  const down = (held & BTN.DOWN) !== 0;
  const dir = (held & BTN.RIGHT ? 1 : 0) - (held & BTN.LEFT ? 1 : 0);

  // The Super (on the ground): the pupil's is asked at the end of the step; the rival's goes at once.
  if (avail(f, SUPER) && f.onGround && f.meter >= METER_MAX) {
    consume(f, SUPER);
    if (f.idx === 0) {
      s.superWanted = true;
      f.vx *= PHYS.friction;
      setState(f, 'idle');
      return done();
    }
    const rival = fightRival(s.rivalNo, s.champion);
    if (rival?.usesSuper && f.supers < rival.superPerFight) {
      f.supers++;
      f.meter = 0;
      startMove(s, f, 'super', false, out);
      ev(out, 'rival-super', f.x, f.y - 100, 1, { move: 'super' });
      return done();
    }
  }

  const sp = pickSpecial(f);
  if (sp && f.onGround) {
    consume(f, SPECIAL);
    startMove(s, f, sp, false, out);
    return done();
  }

  if (!f.onGround) {
    if (avail(f, PUNCH) || avail(f, KICK)) {
      consume(f, avail(f, KICK) ? KICK : PUNCH);
      startMove(s, f, 'jumpKick', false, out);
    } else {
      f.vx = Math.max(-PHYS.airMaxVx, Math.min(PHYS.airMaxVx, f.vx + dir * PHYS.airDrift * 0.35));
      setState(f, 'jump', f.vy < 0 ? 'jump' : 'fall');
    }
  } else if (held & BTN.BLOCK) {
    setState(f, down ? 'crouchBlock' : 'block');
  } else if (avail(f, PUNCH) && down) {
    consume(f, PUNCH);
    startMove(s, f, 'lowKick', false, out);
  } else if (avail(f, KICK) && down) {
    consume(f, KICK);
    startMove(s, f, 'lowKick', false, out);
  } else if (avail(f, PUNCH)) {
    consume(f, PUNCH);
    startMove(s, f, 'punch', false, out);
  } else if (avail(f, KICK)) {
    consume(f, KICK);
    startMove(s, f, 'kick', false, out);
  } else if (down) {
    setState(f, 'crouch');
  } else if (avail(f, UP) && f.buf.age[UP] >= JUMP_DELAY - 1) {
    consume(f, UP);
    f.vy = PHYS.jumpVel;
    f.onGround = false;
    f.vx = dir * PHYS.jumpVx * f.speed;
    setState(f, 'jump');
    ev(out, 'jump', f.x, f.y, f.idx);
  } else if (dir !== 0) {
    const fwd = dir === f.face;
    f.vx = dir * (fwd ? PHYS.walkSpeed : PHYS.backSpeed) * f.speed;
    setState(f, fwd ? 'walk' : 'back');
  } else {
    f.vx *= PHYS.friction;
    setState(f, 'idle');
  }
  done();
}

// ---- Spark Balls (neon-fist's Projectiles) -------------------------------------------------------------------------------------

function spawnBall(s: FightState, f: Fighter, out: FightEvent[]): void {
  if (s.projectiles.length >= SPARK_BALL_FLIGHT.max) return;
  const p: Projectile = { x: f.x + f.face * SPARK_BALL_FLIGHT.ahead, y: f.y + SPARK_BALL_FLIGHT.up, vx: f.face * SPARK_BALL_FLIGHT.speed, owner: f.idx, life: SPARK_BALL_FLIGHT.life, anim: 0 };
  s.projectiles.push(p);
  ev(out, 'projectile', p.x, p.y, f.idx, { move: 'sparkBall' });
}

function updateBalls(s: FightState, out: FightEvent[]): void {
  const keep: Projectile[] = [];
  const half = SPARK_BALL_FLIGHT.size / 2;
  for (const p of s.projectiles) {
    p.x += p.vx;
    p.anim++;
    if (p.x < WALL_L - 40 || p.x > WALL_R + 40 || --p.life <= 0) continue;
    const foe = s.fighters[1 - p.owner];
    let hit = false;
    if (s.phase === 'fight' && foe.invuln <= 0) {
      const box: Box = { x: p.x - half, y: p.y - half, w: half * 2, h: half * 2 };
      for (const hu of hurtboxes(foe)) {
        if (overlap(box, hu)) {
          takeHit(s, foe, SPARK_BALL, s.fighters[p.owner], out);
          hit = true;
          break;
        }
      }
    }
    if (!hit) keep.push(p);
  }
  s.projectiles = keep;
}

/** neon-fist's resolveCombat. */
function resolveCombat(s: FightState, a: Fighter, b: Fighter, out: FightEvent[]): void {
  const hb = hitbox(a);
  if (!hb || !a.move) return;
  for (const hu of hurtboxes(b)) {
    if (overlap(hb, hu)) {
      const m = MOVES[a.move];
      if (b.invuln > 0) return;
      if (m.multiHit) {
        a.multiTick = Math.max(2, Math.floor(m.active / m.multiHit));
        a.hitTargets++;
      } else a.hasHit = true;
      takeHit(s, b, m, a, out);
      return;
    }
  }
}

// ---- the round flow (neon-fist's updateFlow / endRound / startRound) ------------------------------------------------------------

function startRound(s: FightState): void {
  resetFighter(s.fighters[0]);
  resetFighter(s.fighters[1]);
  s.projectiles = [];
  s.timer = ROUND_SECONDS;
  s.timerSub = 0;
  s.hitstop = 0;
  s.phase = 'intro';
  s.phaseT = 0;
  s.roundWinner = null;
  s.roundBy = null;
}

function endRound(s: FightState, winner: -1 | 0 | 1, by: 'ko' | 'time', out: FightEvent[]): void {
  s.roundWinner = winner;
  s.roundBy = by;
  s.phase = 'ko';
  s.phaseT = 0;
  s.hitstop = HITSTOP.ko;
  const [p, r] = s.fighters;
  const knocked = by === 'ko' ? s.fighters.filter((f) => f.hp <= 0) : winner === -1 ? [] : [s.fighters[1 - winner]];
  for (const f of knocked) {
    f.move = null;
    setState(f, 'ko');
    f.vx = -f.face * 7;
    f.vy = -8;
    f.onGround = false;
    if (by === 'ko') ev(out, 'ko', f.x, f.y - 60, f.idx);
  }
  ev(out, 'round-end', (p.x + r.x) / 2, FLOOR_Y - 200, winner, { by });
}

function updateFlow(s: FightState, out: FightEvent[]): void {
  s.phaseT++;
  const T = s.phaseT;
  const [p, r] = s.fighters;
  if (s.phase === 'intro') {
    if (T === INTRO_FIGHT) {
      setState(p, 'idle');
      setState(r, 'idle');
      s.phase = 'fight';
      s.phaseT = 0;
      ev(out, 'round-start', (p.x + r.x) / 2, FLOOR_Y - 200, -1);
    }
    return;
  }
  if (s.phase === 'fight') {
    s.timerSub++;
    if (s.timerSub >= STEPS_PER_SECOND) {
      s.timerSub = 0;
      s.timer--;
    }
    if (p.hp <= 0 || r.hp <= 0) return endRound(s, p.hp <= 0 && r.hp <= 0 ? -1 : r.hp <= 0 ? 0 : 1, 'ko', out);
    if (s.timer <= 0) {
      // More power left as a share of each robot's max (cross-multiplied: exact).
      const a = p.hp * r.maxHp;
      const b = r.hp * p.maxHp;
      return endRound(s, a === b ? -1 : a > b ? 0 : 1, 'time', out);
    }
    return;
  }
  if (s.phase === 'ko') {
    if (T === KO_HOLD) {
      const w = s.roundWinner;
      if (w === 0) {
        p.rounds++;
        s.roundsWon++;
        if (p.hp >= p.maxHp) s.flawlessRounds++;
        setState(p, 'win');
      } else if (w === 1) {
        r.rounds++;
        s.roundsLost++;
        setState(r, 'win');
      }
      s.hpLeftPct = Math.round((p.hp * 100) / p.maxHp);
      if (p.rounds >= WINS_NEEDED || r.rounds >= WINS_NEEDED || s.round >= MAX_ROUNDS) {
        s.phase = 'matchEnd';
        s.phaseT = 0;
        s.outcome = p.rounds > r.rounds ? 'won' : 'lost';
        s.finished = true;
        s.boltsGot = boltsFor(s);
        ev(out, 'match-end', (p.x + r.x) / 2, FLOOR_Y - 200, s.outcome === 'won' ? 0 : 1);
      } else {
        s.phase = 'roundEnd';
        s.phaseT = 0;
      }
    }
    return;
  }
  if (s.phase === 'roundEnd' && T === ROUND_END) {
    s.round++;
    startRound(s);
  }
}

// ---- the step ------------------------------------------------------------------------------------------------------------------

/** Bolts this fight has earned so far (× the rival's league). */
export function boltsFor(s: FightState): number {
  const won = s.outcome === 'won';
  const base = s.hitsLanded * BOLTS.hit + s.roundsWon * BOLTS.round + s.supersLanded * BOLTS.super + (won ? BOLTS.win : 0);
  return Math.round(base * TIER_BOLTS[tierOf(s.rivalNo) - 1] * (s.champion ? CHAMPION_BOLTS : 1));
}

function applySuper(s: FightState, right: boolean, out: FightEvent[]): void {
  const p = s.fighters[0];
  s.supers.push(right);
  if (right) {
    p.meter = 0;
    p.supers++;
    startMove(s, p, 'super', false, out);
    ev(out, 'super-go', p.x, p.y - 100, 0, { move: 'super' });
  } else {
    p.meter = SUPER_MISS_METER;
    ev(out, 'super-miss', p.x, p.y - 100, 0);
  }
}

/** One step (1/60 s) with the pupil's input mask. Does nothing while a Super waits for its answer, or once the match is over. */
export function stepFight(s: FightState, mask: number): FightEvent[] {
  if (s.finished || s.pendingSuper) return [];
  const out: FightEvent[] = [];
  const m = (mask >>> 0) % MASK_LIMIT;
  s.step++;
  const cpu = cpuMask(s);
  updateFlow(s, out);
  if (s.finished) return out;
  const [p, r] = s.fighters;
  if (s.hitstop > 0) {
    // Freeze steps stop the robots, but presses still go into the buffer.
    s.hitstop--;
    const live = s.phase === 'fight';
    pushInput(p, live ? m : 0);
    pushInput(r, live ? cpu : 0);
    return out;
  }
  const live = s.phase === 'fight';
  updateFighter(s, p, live ? m : 0, r, out);
  updateFighter(s, r, live ? cpu : 0, p, out);
  if (live) {
    resolveCombat(s, p, r, out);
    resolveCombat(s, r, p, out);
  }
  updateBalls(s, out);
  if (s.superWanted) {
    s.superWanted = false;
    if (s.phase === 'fight' && isFree(p) && p.onGround && p.meter >= METER_MAX) {
      const index = s.superAsks++;
      if (!s.maths || index >= SUPER_SLOTS) applySuper(s, true, out);
      else {
        s.pendingSuper = { index };
        ev(out, 'super-ask', p.x, p.y - 100, 0, { index });
      }
    }
  }
  s.boltsGot = boltsFor(s);
  return out;
}

/** The answer to the pending Super's question: right does the Super, wrong drops the bar to half. */
export function resolveSuper(s: FightState, right: boolean): FightEvent[] {
  if (!s.pendingSuper) return [];
  s.pendingSuper = null;
  const out: FightEvent[] = [];
  applySuper(s, right, out);
  return out;
}

export interface Replay {
  /** The inputs end exactly when the match does. */
  valid: boolean;
  state: FightState;
  steps: number;
}

/** The server's check: the same fight from the same inputs, each Super resolved by its mark (missing: right). */
export function replayFight(
  rivalNo: number, loadout: Loadout, masks: readonly number[], superRight: ReadonlyArray<boolean | undefined>, opts: FightOptions = {},
): Replay {
  const s = newFight(rivalNo, loadout, opts);
  let steps = 0;
  while (steps < masks.length && !s.finished) {
    stepFight(s, masks[steps]);
    if (s.pendingSuper) resolveSuper(s, superRight[s.pendingSuper.index] ?? true);
    steps++;
  }
  return { valid: s.finished && steps === masks.length, state: s, steps };
}

/** Bronze for a win, silver for 2-0, gold for 2-0 with at least half the power left (not Gentle). Lost: none. */
export function medalFor(s: FightState): Medal | null {
  if (s.outcome !== 'won') return null;
  if (s.roundsLost === 0 && s.hpLeftPct >= GOLD_HP_PCT && !s.gentle) return 'gold';
  if (s.roundsLost === 0) return 'silver';
  return 'bronze';
}

// ---- inputs as text --------------------------------------------------------------------------------------------------------------

/** The masks as changes: `step:mask` in base 36, comma separated, ending with `length:-`. */
export function encodeInputs(masks: readonly number[]): string {
  const out: string[] = [];
  let last = -1;
  masks.forEach((m, i) => {
    if (m !== last) out.push(`${i.toString(36)}:${m.toString(36)}`);
    last = m;
  });
  out.push(`${masks.length.toString(36)}:-`);
  return out.join(',');
}

/** The masks back (null: malformed, longer than MAX_FIGHT_STEPS, or over MAX_INPUT_TEXT). */
export function decodeInputs(text: string, maxSteps = MAX_FIGHT_STEPS): number[] | null {
  if (typeof text !== 'string' || text.length > MAX_INPUT_TEXT || !/^([0-9a-z]{1,4}:[0-9a-z]{1,3},)*[0-9a-z]{1,4}:-$/.test(text)) return null;
  const pairs = text.split(',');
  const length = parseInt(pairs[pairs.length - 1].split(':')[0], 36);
  if (!(length <= maxSteps)) return null;
  if (pairs.length === 1 && length > 0) return null;
  const masks: number[] = new Array(length);
  let at = 0;
  let mask = 0;
  for (let p = 0; p < pairs.length - 1; p++) {
    const [stepText, maskText] = pairs[p].split(':');
    const step = parseInt(stepText, 36);
    const next = parseInt(maskText, 36);
    if (step < at || step >= length || (p === 0 && step !== 0) || next >= MASK_LIMIT) return null;
    for (; at < step; at++) masks[at] = mask;
    mask = next;
  }
  for (; at < length; at++) masks[at] = mask;
  return masks;
}

/** A short text of the whole state, for determinism checks. */
export function stateKey(s: FightState): string {
  const text = JSON.stringify(s);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${s.step}|${s.phase}|${s.round}|${s.fighters[0].hp}/${s.fighters[1].hp}|${s.outcome}|${h.toString(36)}`;
}
