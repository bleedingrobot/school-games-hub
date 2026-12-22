/**
 * Egg Attack's world, one step (1/60 s) at a time: creatures, their attacks, raids, bosses, the baby and the food. The creatures'
 * behaviour follows Egg Attack by Aik Kuypers (MIT). Plain JSON state, no page and no clock: duo.ts runs it in the match room.
 */
import {
  BABY, BOSS_ARMOUR, BOSS_WARN, BUBBLE_HITS, DINOS, G, HATS, KINDS, LAG_STEPS, LIGHT, MOVES, NESTS, PARTNER, RAID_WARN, RECO, REX, ROAR, SLY, WATCH, WILD_FROM, WIND,
  hitRange, rexOf, softness, threat, wildOf, LANDS, type Dino, type Kind, type LandId, type Move, type Nest, type RexId,
} from './config';
import type { Seat } from '../duo/types';

export interface Player {
  type: RexId;
  /** The computer plays this one now. */
  ai: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  hp: number;
  max: number;
  /** Steps left: knocked out, safe, biting, until the next bite, slowed, dizzy, until it may pick food up again. */
  down: number;
  safe: number;
  bite: number;
  biteCd: number;
  slow: number;
  stun: number;
  noPick: number;
  /** The food in its mouth (its tier), or -1. */
  carry: number;
  bubble: number;
  roars: number;
  /** Mega Roar is showing. */
  roaring: number;
  /** Goes up when the room puts the pupil somewhere (moves from before it are ignored), and when it is knocked back. */
  fix: number;
  kick: number;
  kvx: number;
  /** A pupil's device: the moment it was showing, where it was then, and how far it may still move. */
  seen: number;
  sx: number;
  sy: number;
  budget: number;
  heard: number;
  /** The computer's own: rest before the next trip, last jump press. */
  rest: number;
  jumped: boolean;
  fed: number;
  shooed: number;
  downs: number;
}
export interface Beast {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  face: 1 | -1;
  hp: number;
  max: number;
  /** For drawing: 0 still, 1 moving, 2 attacking, 3 hurt; and the attack's pose. */
  st: 0 | 1 | 2 | 3;
  pose: number;
  t: number;
  cd: number;
  hurt: number;
  raid: boolean;
  boss: boolean;
  lead: boolean;
  home: number;
  alert: boolean;
  hidden: boolean;
  spec: number;
  atk: '' | 'wind' | 'strike' | 'rest' | 'dizzy';
  move: Move;
  left: number;
  /** This attack's number (a hit lands once), whether it hit, who it is aimed at (-2 nobody, -1 the nest) and where. */
  n: number;
  hit: boolean;
  aim: number;
  tx: number;
  ty: number;
  combo: number;
  rage: boolean;
  called: boolean;
  /** Heads straight for the baby and won't be drawn off. */
  sly: boolean;
}
export interface Food { id: number; x: number; y: number; vy: number; tier: number; age: number; spot: number }
export interface Spit { id: number; x: number; y: number; vx: number; dmg: number; life: number }
/** A hit on its way to a pupil on slow wifi, judged when their own screen has shown that moment. */
interface Pending { seat: Seat; at: number; key: string; x0: number; x1: number; y0: number; y1: number; ground: boolean; dmg: number; dir: number; status: string; beast: number }
export type EggEvent = [n: number, what: What, x: number, y: number, more: number];
export type What = 'warn' | 'swipe' | 'sweep' | 'stomp' | 'loud' | 'spit' | 'splash' | 'skid' | 'stop' | 'clang' | 'hit' | 'shoo' | 'ouch' | 'down' | 'back' | 'pop' | 'mega'
  | 'bite' | 'jump' | 'pick' | 'drop' | 'meal' | 'snack' | 'baby' | 'raid' | 'boss' | 'bossin' | 'bossout' | 'call' | 'rage' | 'rustle' | 'wave';

export interface World {
  /** Steps of play so far. */
  t: number;
  random: number;
  /** The nest (its number), or -1 for the Egg Watch. */
  nest: number;
  soft: number;
  half: number;
  happy: number;
  low: number;
  babySafe: number;
  /** Meals fed, or steps the egg has been guarded. */
  got: number;
  need: number;
  players: [Player, Player];
  beasts: Beast[];
  foods: Food[];
  spits: Spit[];
  spots: { x: number; tier: number; cd: number }[];
  pend: Pending[];
  landed: string[];
  raidCd: number;
  raidSide: number;
  raidWarn: number;
  wildCd: number;
  boss: { warn: number; side: number; max: number; hp: number } | null;
  /** The Egg Watch: waves beaten, and the rest before the next. */
  wave: number;
  nextId: number;
  events: { at: number; e: EggEvent }[];
}

export const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let n = s.random;
  n = Math.imul(n ^ (n >>> 15), n | 1);
  n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
};
const pickOf = <T>(s: World, list: readonly T[]): T => list[Math.floor(next(s) * list.length)];
export const clamp = (n: number, lo: number, hi: number) => (n < lo ? lo : n > hi ? hi : n);
const r1 = (n: number) => Math.round(n * 10) / 10;
const sideOf = (n: number): 1 | -1 => (n >= 0 ? 1 : -1);
export const nestOf = (w: { nest: number }): Nest => NESTS[Math.max(0, w.nest)];

export function say(w: World, what: What, x: number, y: number, more = 0) {
  w.events.push({ at: w.t, e: [w.nextId++, what, Math.round(x), Math.round(y), more] });
}

/** Which land a spot is in, for how it looks and where the water is. */
export function landAt(nest: number, x: number): LandId {
  if (nest < 0) return 'meadow';
  const n = NESTS[nest];
  return Math.abs(x) <= WILD_FROM - 30 ? n.land === 'volcano' ? 'volcano' : n.land : x < 0 ? n.left : n.right;
}
/** Shallow water slows everyone: a stretch in the middle of each wet land. */
export const WET: readonly [number, number] = [600, 860];
export const wetAt = (nest: number, x: number) => Math.abs(x) > WET[0] && Math.abs(x) < WET[1] && !!LANDS[landAt(nest, x)].wet;

export interface Body { x: number; y: number; vx: number; vy: number; face: 1 | -1 }
/** One step of a T-rex running and jumping: the same in the room (computer players) and on a pupil's own screen. */
export function runStep(b: Body, mx: number, jump: boolean, how: { type: RexId; carry: boolean; slow: boolean; stun: boolean; nest: number; half: number }): boolean {
  const T = rexOf(how.type);
  let top = REX.run * T.speed;
  if (how.carry) top *= T.carry;
  if (how.slow) top *= 0.6;
  if (wetAt(how.nest, b.x)) top *= 0.75;
  const way = how.stun ? 0 : Math.sign(mx);
  if (way) b.face = way as 1 | -1;
  if (Math.abs(b.vx) > top + 0.01) b.vx *= 0.86;
  else b.vx = way * top;
  const jumped = jump && !how.stun && b.y >= G;
  if (jumped) b.vy = -REX.jump * T.jump;
  b.x = clamp(b.x + b.vx, -how.half + 20, how.half - 20);
  b.vy += REX.fall;
  b.y += b.vy;
  if (b.y >= G) {
    b.y = G;
    b.vy = 0;
  }
  return jumped;
}

const home = (seat: number) => (seat ? 34 : -34);
export function newPlayer(seat: Seat, type: RexId, ai: boolean): Player {
  const hp = rexOf(type).hp;
  return {
    type, ai, x: home(seat), y: G, vx: 0, vy: 0, face: seat ? 1 : -1, hp, max: hp, down: 0, safe: 0, bite: 0, biteCd: 0, slow: 0, stun: 0, noPick: 0, carry: -1, bubble: 0, roars: 0,
    roaring: 0, fix: 1, kick: 0, kvx: 0, seen: 0, sx: home(seat), sy: G, budget: 0, heard: 0, rest: 60, jumped: false, fed: 0, shooed: 0, downs: 0,
  };
}

export function newWorld(nest: number, soft: number, seed: number, types: [RexId, RexId], ai: [boolean, boolean]): World {
  const n = NESTS[Math.max(0, nest)];
  const watch = nest < 0;
  const w: World = {
    t: 0, random: seed >>> 0, nest, soft, half: watch ? WATCH.half : n.half, happy: BABY.happy, low: BABY.happy, babySafe: 0, got: 0, need: watch ? 0 : n.guard ? n.guard * 60 : n.meals ?? 0,
    players: [newPlayer(0, types[0], ai[0]), newPlayer(1, types[1], ai[1])], beasts: [], foods: [], spits: [], pend: [], landed: [],
    spots: watch ? [] : [-1, 1].flatMap((s) => [{ x: s * (n.half - 330), tier: 1, cd: 1 }, ...(n.guard ? [{ x: s * 300, tier: 0, cd: 1 }] : [])]),
    raidCd: watch ? 60 : n.guard ? 150 : n.gap * 45, raidSide: 1, raidWarn: 0, wildCd: 0, boss: null, wave: 0, nextId: 1, events: [],
  };
  if (!watch && !n.guard) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) spawnWild(w, s, true, i);
  return w;
}

// ---- creatures come and go ----

const cruise = (kind: Kind) => G - (kind === 'quetzalcoatlus' ? 84 : 70);
export function spawn(w: World, kind: Kind, x: number, o: { raid?: boolean; boss?: boolean; lead?: number; strong?: number } = {}): Beast {
  const def = DINOS[kind];
  const hp = Math.round(def.hp * (o.lead ?? 1) * (o.raid ? softness(w.soft) * (o.lead ? 1 : threat(w.nest)) : 1) * (o.strong ?? 1));
  const b: Beast = {
    id: w.nextId++, kind, x: Math.round(x), y: def.air ? cruise(kind) : G, vx: 0, vy: 0, face: x < 0 ? 1 : -1, hp, max: hp, st: 0, pose: 0, t: Math.floor(next(w) * 60), cd: 20 + Math.floor(next(w) * 40), hurt: 0,
    raid: !!o.raid, boss: !!o.boss, lead: !!o.lead, home: Math.round(x), alert: false, hidden: kind === 'dryosaurus' && !o.raid, spec: 0, atk: '', move: 'bite', left: 0, n: 0, hit: false, aim: -2, tx: 0, ty: 0, combo: 0,
    rage: false, called: false, sly: !!o.raid && !o.lead && next(w) < SLY,
  };
  w.beasts.push(b);
  return b;
}
function spawnWild(w: World, side: number, first: boolean, i = 0) {
  const n = nestOf(w);
  const kinds = wildOf(side < 0 ? n.left : n.right);
  const here = w.beasts.filter((b) => !b.raid && Math.sign(b.home) === side);
  if (here.length >= 3) return;
  const kind = kinds.filter((k) => !here.some((b) => b.kind === k))[0] ?? kinds[i % kinds.length];
  const wide = n.half - WILD_FROM - 160;
  const x = kind === 'plesiosaurus' ? side * 760 : side * (WILD_FROM + 110 + (first ? (wide * (i + 0.3 + next(w) * 0.4)) / 3 : next(w) * wide));
  // Never pops up in front of anybody.
  if (!first && w.players.some((p) => Math.abs(p.x - x) < 420)) return;
  spawn(w, kind, x);
}
export function dropFood(w: World, x: number, tier: number, spot = -1) {
  if (w.foods.length < 16) w.foods.push({ id: w.nextId++, x: Math.round(clamp(x, -w.half + 40, w.half - 40)), y: G, vy: spot < 0 ? -2.4 : 0, tier, age: 0, spot });
}

// ---- getting hurt ----

export function hurtBaby(w: World, dmg: number) {
  if (w.babySafe > 0 || w.happy <= 0) return;
  w.happy = r1(Math.max(0, w.happy - Math.min(BABY.worst, dmg * BABY.hurt * threat(w.nest) * softness(w.soft))));
  w.low = Math.min(w.low, w.happy);
  w.babySafe = BABY.safe;
  say(w, 'baby', 0, G - 12);
}
function hurtPlayer(w: World, seat: number, dmg: number, dir: number, status: string): boolean {
  const p = w.players[seat];
  if (p.down > 0 || p.safe > 0) return false;
  p.safe = REX.safe;
  if (p.bubble > 0) {
    p.bubble--;
    say(w, 'pop', p.x, p.y - 16, seat);
    return true;
  }
  p.hp = r1(Math.max(0, p.hp - dmg * threat(w.nest) * softness(w.soft)));
  if (status === 'slow') p.slow = Math.max(p.slow, 150);
  if (status === 'stun') p.stun = Math.max(p.stun, 50);
  if (dir) {
    p.kick++;
    p.kvx = dir * 3.2;
    if (p.ai) {
      p.vx = p.kvx;
      p.vy = -2.4;
      p.y = Math.min(p.y, G - 0.1);
    }
  }
  if (p.carry >= 0 && (status === 'drop' || p.hp <= 0)) letGo(w, seat);
  say(w, 'ouch', p.x, p.y - 16, seat);
  if (p.hp <= 0) {
    p.down = Math.round(REX.down * rexOf(p.type).back);
    p.downs++;
    p.bite = 0;
    say(w, 'down', p.x, p.y, seat);
  }
  return true;
}
export function letGo(w: World, seat: number) {
  const p = w.players[seat];
  if (p.carry < 0) return;
  dropFood(w, p.x + p.face * 12, p.carry);
  p.carry = -1;
  p.noPick = 50;
  say(w, 'drop', p.x, p.y);
}

/** Everything a hit could land on, as a box for a T-rex's feet. */
type Box = { x0: number; x1: number; y0: number; y1: number; ground?: boolean };
const inside = (b: Box, x: number, y: number) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && (!b.ground || y >= G - 2);
/** A hit at both T-rexes: at once for a computer player, once their own screen has got there for a pupil. */
function strike(w: World, box: Box, key: string, dmg: number, status: string, from: number, dir = 0, beast = 0) {
  for (const seat of [0, 1] as const) {
    const p = w.players[seat];
    if (p.down > 0 || w.landed.includes(key + seat)) continue;
    const away = dir || (p.x >= from ? 1 : -1);
    if (!p.ai) {
      if (p.x > box.x0 - 220 && p.x < box.x1 + 220) w.pend.push({ seat, at: w.t, key: key + seat, ...box, ground: !!box.ground, dmg, dir: away, status, beast });
    } else if (inside(box, p.x, p.y)) land(w, seat, key + seat, dmg, away, status, beast);
  }
}
function land(w: World, seat: Seat, key: string, dmg: number, dir: number, status: string, beast: number) {
  w.landed.push(key);
  if (w.landed.length > 40) w.landed.splice(0, 20);
  if (!hurtPlayer(w, seat, dmg, dir, status)) return;
  const b = w.beasts.find((o) => o.id === beast);
  if (b) b.hit = true;
  w.spits = w.spits.filter((s) => s.id !== beast);
}
/** A pupil's device says where it is and which moment it shows: hits up to that moment are settled by where it was then. */
export function judge(w: World, seat: Seat, seen: number, x: number, y: number) {
  const p = w.players[seat];
  const [t0, x0, y0] = [p.seen, p.sx, p.sy];
  p.seen = seen;
  p.sx = x;
  p.sy = y;
  if (!w.pend.length) return;
  const due = w.pend.filter((h) => h.seat === seat && h.at <= seen);
  if (!due.length) return;
  w.pend = w.pend.filter((h) => h.seat !== seat || h.at > seen);
  for (const h of due) {
    if (w.landed.includes(h.key)) continue;
    const k = seen > t0 ? clamp((h.at - t0) / (seen - t0), 0, 1) : 1;
    if (inside(h, x0 + (x - x0) * k, y0 + (y - y0) * k)) land(w, seat, h.key, h.dmg, h.dir, h.status, h.beast);
  }
}

function hurtBeast(w: World, b: Beast, dmg: number, from: number, seat: number) {
  const def = DINOS[b.kind];
  if (b.hp <= 0) return;
  if (def.role === 'hazard') return say(w, 'clang', b.x, b.y - 24);
  let real = dmg;
  let soft = true;
  // Ankylosaurus: only its nose is soft.
  if (def.special === 'armor_club' && (from - b.x) * b.face < 0) [real, soft] = [Math.max(4, dmg * 0.35), false];
  if (b.lead && b.atk !== 'rest' && b.atk !== 'dizzy') [real, soft] = [dmg * BOSS_ARMOUR, false];
  b.hp = r1(b.hp - real);
  b.hurt = 14;
  b.hidden = false;
  b.alert = true;
  say(w, soft ? 'hit' : 'clang', b.x, b.y - Math.min(def.h * 0.6, 20), Math.round(real));
  if (LIGHT[def.size] && !b.lead && b.hp > 0) {
    if (b.atk === 'wind') {
      b.atk = 'rest';
      b.left = 26;
      b.pose = 3;
      say(w, 'stop', b.x, b.y - def.h);
    } else if (!b.atk) {
      b.atk = 'dizzy';
      b.left = 10;
      b.vx = (b.x < from ? -1 : 1) * 1.8;
    }
  }
  if (b.hp <= 0) shoo(w, b, seat);
}
/** Nobody is hurt for good: a beaten creature drops its lunch and runs off. */
function shoo(w: World, b: Beast, seat: number) {
  if (seat >= 0) w.players[seat].shooed++;
  // The number says which creature ran, and which way.
  say(w, 'shoo', b.x, b.y, (KINDS.indexOf(b.kind) + 1) * (b.x >= 0 ? 1 : -1));
  if (b.raid) {
    if (next(w) < (w.nest < 0 ? 0.3 : 0.5)) dropFood(w, b.x, 0);
  } else dropFood(w, b.x, DINOS[b.kind].tier);
}

// ---- attacks ----

const statusOf = (def: Dino) => ({ tail_bleed: 'slow', bleed: 'slow', armor_club: 'slow', ram_stun: 'stun', snatch_food: 'drop', canopy_drop: 'drop' })[def.special] ?? '';

function begin(w: World, b: Beast, def: Dino, move: Move, face: number, aim: number) {
  b.atk = 'wind';
  b.move = move;
  b.left = Math.round((MOVES[move].wind || WIND[def.size]) * (1 + 0.08 * w.soft));
  b.n++;
  b.hit = false;
  b.aim = aim;
  if (face) b.face = face as 1 | -1;
  b.vx = 0;
  b.pose = 0;
  say(w, 'warn', b.x, b.y - def.h - 6);
}
/** In front of a creature (or both sides of it). The baby is hit only by an attack aimed at the nest. */
function melee(w: World, b: Beast, def: Dino, reach: number, both: boolean) {
  const tall = Math.max(24, def.h * 0.8);
  const [x0, x1] = both ? [b.x - reach, b.x + reach] : b.face > 0 ? [b.x - 8, b.x + reach] : [b.x - reach, b.x + 8];
  strike(w, { x0, x1, y0: b.y - tall, y1: b.y + tall }, `${b.id}.${b.n}.`, def.damage, statusOf(def), b.x, 0, b.id);
  if (b.raid && b.aim === -1 && x0 <= 0 && x1 >= 0) hurtBaby(w, def.damage);
}
function strikeStart(w: World, b: Beast, def: Dino) {
  if (b.move === 'bite') b.vx = b.face * (LIGHT[def.size] ? 1.4 : 3);
  else if (b.move === 'pounce') [b.vx, b.vy] = [b.face * 3.6, -4.3];
  else if (b.move === 'charge') b.vx = b.face * 4.4;
  else if (b.move === 'dive') {
    // It dives at where its target is now: keep moving and it misses.
    const p = b.aim >= 0 ? w.players[b.aim] : null;
    b.tx = p ? p.x : 0;
    b.ty = p ? p.y - 12 : G - 12;
    b.face = sideOf(b.tx - b.x);
  } else if (b.move === 'lunge') {
    b.vy = -3.2;
    say(w, 'splash', b.x, G);
  }
}
function strikeStep(w: World, b: Beast, def: Dino) {
  const key = `${b.id}.${b.n}.`;
  if (MOVES[b.move].strike <= 8) {
    b.pose = b.left > 3 ? 1 : 2;
    if (b.left <= 4 && b.move === 'bite') b.vx = 0;
    // The hit lands three steps in.
    if (b.left !== 5) return;
    if (b.move === 'bite') {
      melee(w, b, def, hitRange(def), false);
      say(w, 'swipe', b.x + b.face * (def.reach * 0.7 + 6), b.y - def.h * 0.5, b.face);
    } else if (b.move === 'sweep') {
      melee(w, b, def, hitRange(def) + 10, true);
      say(w, 'sweep', b.x, b.y - 8);
    } else if (b.move === 'stomp') {
      say(w, 'stomp', b.x, G);
      strike(w, { x0: b.x - 46, x1: b.x + 46, y0: G - 99, y1: G, ground: true }, key, def.damage, '', b.x);
    } else if (b.move === 'roar') {
      say(w, 'loud', b.x, b.y - 24);
      b.spec = 420;
      strike(w, { x0: b.x - 95, x1: b.x + 95, y0: G - 99, y1: G, ground: true }, key, 5, 'stun', b.x);
    } else if (b.move === 'spit') {
      w.spits.push({ id: w.nextId++, x: b.x + b.face * 12, y: b.y - 12, vx: b.face * 3.2, dmg: def.damage, life: 84 });
      say(w, 'spit', b.x, b.y - 12);
    } else {
      strike(w, { x0: b.x - def.reach - 6, x1: b.x + def.reach + 6, y0: G - 34, y1: G }, key, def.damage, '', b.x);
      say(w, 'splash', b.x, G);
    }
    return;
  }
  b.pose = 1;
  if (b.move === 'pounce') {
    strike(w, { x0: b.x - 16, x1: b.x + 16, y0: b.y - 20, y1: b.y + 20 }, key, def.damage, statusOf(def), b.x, b.face, b.id);
    if (b.raid && b.aim === -1 && !b.hit && Math.abs(b.x) < 16 && b.y > G - 22) {
      hurtBaby(w, def.damage);
      b.hit = true;
    }
    if (b.y >= G && b.left < MOVES.pounce.strike - 4) b.left = 0;
  } else if (b.move === 'charge') {
    b.vx = b.face * 4.4;
    strike(w, { x0: b.x - 22, x1: b.x + 22, y0: G - 24, y1: G + 24 }, key, def.damage + 4, '', b.x, b.face, b.id);
    if (b.raid && b.aim === -1 && !b.hit && Math.abs(b.x) < 20) {
      hurtBaby(w, def.damage);
      b.hit = true;
      b.left = 0;
    }
    if (Math.abs(b.x) >= w.half - 30) b.left = 0;
  } else {
    const [dx, dy] = [b.tx - b.x, b.ty - b.y];
    const far = Math.hypot(dx, dy);
    if (far > 6 && b.left > 0) {
      b.vx = (dx / far) * 4.2;
      b.vy = (dy / far) * 4.2;
      return;
    }
    b.vx = b.vy = 0;
    strike(w, { x0: b.x - 22, x1: b.x + 22, y0: b.y - 12, y1: b.y + 36 }, key, def.damage, statusOf(def), b.x, b.face, b.id);
    if (b.raid && b.aim === -1 && Math.abs(b.x) < 26) hurtBaby(w, def.damage);
    b.left = 0;
  }
}
/** The attack a creature is in the middle of. True while it is busy. */
function attackStep(w: World, b: Beast, def: Dino): boolean {
  if (!b.atk) return false;
  b.left--;
  if (b.atk === 'dizzy') {
    b.st = 3;
    b.vx *= 0.8;
    if (def.air) b.vy = b.lead && b.y < G - 34 ? 1.4 : 0;
    if (b.left <= 0) [b.atk, b.vx] = ['', 0];
    return true;
  }
  b.st = 2;
  if (b.atk === 'wind') {
    b.vx = 0;
    if (def.air) b.vy = 0;
    if (b.left <= 0) {
      b.atk = 'strike';
      b.left = MOVES[b.move].strike;
      b.pose = 1;
      strikeStart(w, b, def);
    }
    return true;
  }
  if (b.atk === 'strike') {
    strikeStep(w, b, def);
    if (b.left > 0) return true;
    if (b.move === 'charge' && !b.hit) {
      b.atk = 'dizzy';
      b.left = 90;
      say(w, 'skid', b.x, G);
      return true;
    }
    b.atk = 'rest';
    b.left = MOVES[b.move].reco || RECO[def.size];
    // A flying boss sits down to get its breath back, so it can be reached.
    if (def.air && b.lead) b.left += 50;
    if (!def.air) b.vx = 0;
    return true;
  }
  b.pose = 3;
  if (def.air) {
    const low = b.lead && b.left > 26;
    b.vx = low ? 0 : b.face * 1.2;
    b.vy = low ? (b.y < G - 14 ? 1.6 : 0) : b.y > cruise(b.kind) ? -1.8 : 0;
  } else b.vx = 0;
  if (b.left <= 0) {
    b.atk = '';
    b.cd = MOVES[b.move].cd;
  }
  return true;
}

// ---- what each creature does ----

function nearest(w: World, x: number, far: number): number {
  let best = -1;
  w.players.forEach((p, i) => {
    const d = Math.abs(p.x - x);
    if (p.down <= 0 && d < far) [best, far] = [i, d];
  });
  return best;
}
function wander(w: World, b: Beast, speed: number, range: number, every: number) {
  if (b.t % every === 0) b.face = next(w) < 0.5 ? -1 : 1;
  if (Math.abs(b.x - b.home) > range) b.face = sideOf(b.home - b.x);
  b.vx = b.t % every < every / 2 ? b.face * speed * 0.45 : 0;
  b.st = Math.abs(b.vx) > 0.1 ? 1 : 0;
}
function thinkLand(w: World, b: Beast, def: Dino, speed: number) {
  const near = nearest(w, b.x, 240);
  const p = near >= 0 ? w.players[near] : null;
  if (def.role === 'hazard') {
    // Brachiosaurus is friendly, but don't stand under it.
    if (b.cd <= 0 && p && p.y >= G && Math.abs(p.x - b.x) < 60) return begin(w, b, def, 'stomp', 0, -2);
    if (Math.abs(b.x - b.home) > 160) b.face = sideOf(b.home - b.x);
    b.vx = b.face * speed;
    b.st = 1;
    return;
  }
  if (def.role === 'prey' && !b.raid) {
    if (b.hidden) {
      b.vx = 0;
      b.st = 0;
      if (p && Math.abs(p.x - b.x) < 56) {
        b.hidden = false;
        b.alert = true;
        say(w, 'rustle', b.x, G);
      }
      return;
    }
    if (!p || (Math.abs(p.x - b.x) >= 135 && !b.alert)) {
      b.alert = false;
      return wander(w, b, speed, 160, 90);
    }
    if (def.special === 'herd_call' && b.spec <= 0) {
      b.spec = 300;
      say(w, 'call', b.x, G - 18);
      for (const o of w.beasts) if (DINOS[o.kind].role === 'prey' && Math.abs(o.x - b.x) < 240) [o.alert, o.hidden] = [true, false];
    }
    b.face = sideOf(b.x - p.x);
    // It stays in its own land: it turns at the edges and never runs to the nest.
    if (Math.abs(b.x) > w.half - 60 || Math.abs(b.x - b.home) > 330) b.face = sideOf(b.home - b.x);
    if (Math.abs(b.x) < WILD_FROM + 40) b.face = sideOf(b.x);
    const puffed = b.t % 120 > (def.special === 'dash_flee' ? 75 : 95);
    b.vx = puffed ? 0 : b.face * speed;
    b.st = puffed ? 0 : 1;
    return;
  }
  if (def.role === 'defend') {
    if (b.alert && p && Math.abs(b.x - b.home) < 420 && Math.abs(p.x) > WILD_FROM) {
      const dir = sideOf(p.x - b.x);
      b.face = dir;
      if (Math.abs(p.x - b.x) > hitRange(def) - 12) [b.vx, b.st] = [dir * speed, 1];
      else {
        [b.vx, b.st] = [0, 0];
        if (b.cd <= 0) begin(w, b, def, 'bite', dir, near);
      }
      return;
    }
    if (!p) b.alert = false;
    return wander(w, b, speed, 140, 110);
  }
  // Hunters keep to their patch in the wild. Raiders go for the nest, or for a T-rex close enough to draw them off; a boss looks
  // for a fight, while its helpers mostly go for the baby.
  let range = b.lead ? 240 : b.raid ? (b.boss ? 46 : 120) : 185;
  const charges = def.special === 'sprint' || def.special === 'horn_charge';
  if (charges) range = Math.max(range, 250);
  const foe = p && !b.sly && Math.abs(p.x - b.x) < range && (b.raid ? Math.abs(p.x) < 320 : Math.abs(p.x - b.home) < 420 && Math.abs(p.x) > WILD_FROM) ? p : null;
  const dx = (foe ? foe.x : b.raid ? 0 : b.home) - b.x;
  const far = Math.abs(dx);
  const dir = sideOf(dx);
  const aim = foe ? near : -1;
  const reach = hitRange(def) - 12;
  const atNest = b.raid && !foe && Math.abs(b.x) <= reach;
  const hunts = !!foe || b.raid;
  if (b.cd <= 0 && hunts) {
    if (def.special === 'roar' && b.spec <= 0 && foe && far < 90) return begin(w, b, def, 'roar', dir, aim);
    if (def.special === 'spit' && far > 55 && far < 170) return begin(w, b, def, 'spit', dir, aim);
    if (def.special === 'pounce' && (foe ? far > 40 && far < 105 : far > 92 && far < 118)) return begin(w, b, def, 'pounce', dir, aim);
    if (charges && far > 70 && far < 250) return begin(w, b, def, 'charge', dir, aim);
    if (foe && far <= reach) return begin(w, b, def, def.special === 'aquatic_boss' && ++b.combo % 3 === 0 ? 'sweep' : 'bite', dir, aim);
    if (atNest) return begin(w, b, def, 'bite', sideOf(-b.x), -1);
  }
  if ((foe && far <= reach) || atNest) [b.face, b.vx, b.st] = [atNest ? sideOf(-b.x) : dir, 0, 0];
  else if (b.raid || foe || far > 30) [b.face, b.vx, b.st] = [dir, dir * speed, 1];
  else wander(w, b, speed, 120, 100);
}
function thinkAir(w: World, b: Beast, def: Dino, speed: number) {
  if (b.cd <= 0) {
    let best = -2;
    let bd = 1e9;
    w.players.forEach((p, i) => {
      const d = Math.abs(p.x - b.x);
      if (p.down > 0 || d >= 125 || (b.raid && Math.abs(p.x) > 260) || b.sly) return;
      if (d - (p.carry >= 0 ? 60 : 0) < bd) [best, bd] = [i, d];
    });
    if (b.raid && Math.abs(b.x) < 110 && (best === -2 || (!b.lead && next(w) < 0.4))) best = -1;
    if (best !== -2) {
      begin(w, b, def, 'dive', sideOf((best >= 0 ? w.players[best].x : 0) - b.x), best);
      b.vy = 0;
      return;
    }
  }
  const mid = b.raid ? 0 : b.home;
  if (b.x > mid + 100) b.face = -1;
  else if (b.x < mid - 100) b.face = 1;
  b.vx = b.face * speed * (Math.abs(b.x - mid) > 100 ? 1 : 0.55);
  b.vy = (cruise(b.kind) - b.y) * 0.08;
  b.st = 1;
}
function thinkWater(w: World, b: Beast, def: Dino, speed: number) {
  const i = nearest(w, b.x, 180);
  const at = Math.abs(b.x);
  if (i >= 0 && wetAt(w.nest, w.players[i].x)) {
    const dx = w.players[i].x - b.x;
    b.face = sideOf(dx);
    if (Math.abs(dx) > def.reach) [b.vx, b.st] = [b.face * speed, 1];
    else {
      [b.vx, b.st] = [0, 0];
      if (b.cd <= 0) begin(w, b, def, 'lunge', b.face, i);
    }
    return;
  }
  if (at < WET[0] + 30) b.face = sideOf(b.x);
  if (at > WET[1] - 30) b.face = sideOf(-b.x);
  b.vx = b.face * speed * 0.55;
  b.st = 1;
}
function beastStep(w: World, b: Beast) {
  const def = DINOS[b.kind];
  b.t++;
  if (b.cd > 0) b.cd--;
  if (b.hurt > 0) b.hurt--;
  if (b.spec > 0) b.spec--;
  const speed = def.speed * (b.rage ? 1.15 : 1) * (wetAt(w.nest, b.x) && !def.water ? 0.85 : 1);
  if (!attackStep(w, b, def)) (def.air ? thinkAir : def.water ? thinkWater : thinkLand)(w, b, def, speed);
  b.x = r1(def.water ? sideOf(b.home) * clamp(Math.abs(b.x + b.vx), WET[0] + 10, WET[1] - 10) : clamp(b.x + b.vx, -w.half + 24, w.half - 24));
  if (!def.air) b.vy += def.water ? 0.22 : REX.fall;
  b.y = r1(b.y + b.vy);
  if (def.air) b.y = clamp(b.y, 28, G - 6);
  else if (b.y >= G) [b.y, b.vy] = [G, 0];
  if (b.hurt > 0 && !b.atk) b.st = 3;
}

// ---- the T-rexes ----

/** One chomp. A pupil's lands where their own screen showed the creatures: a little further for those that have moved since. */
function chomp(w: World, seat: Seat, late: number) {
  const p = w.players[seat];
  const T = rexOf(p.type);
  const at = p.x + p.face * 20 * T.reach;
  for (const b of [...w.beasts]) {
    const def = DINOS[b.kind];
    const more = Math.abs(b.vx) * late;
    if (Math.abs(b.x - at) <= 22 * T.reach + def.w * 0.38 + more && Math.abs(b.y - 10 - (p.y - 14)) <= 36) hurtBeast(w, b, T.bite, p.x, seat);
  }
  w.spits = w.spits.filter((s) => Math.abs(s.x - at) >= 24 + 3 * late || Math.abs(s.y - (p.y - 14)) > 40);
}
/** Starts a chomp (or lets go of food, to chomp next). */
export function bite(w: World, seat: Seat, late = 0): boolean {
  const p = w.players[seat];
  if (p.down > 0 || p.stun > 0 || p.biteCd > (p.ai ? 0 : 5)) return false;
  if (p.carry >= 0) {
    letGo(w, seat);
    p.biteCd = 8;
    return true;
  }
  p.bite = REX.bite;
  p.biteCd = p.ai ? PARTNER.biteEvery : REX.biteEvery;
  say(w, 'bite', p.x + p.face * 20 * rexOf(p.type).reach, p.y - 14, p.face * (seat + 1));
  if (!p.ai) chomp(w, seat, late);
  return true;
}
/** The Mega Roar from the questions: everything near stops, dizzy, and a boss is wide open. */
export function megaRoar(w: World, seat: Seat) {
  const p = w.players[seat];
  if (p.roars <= 0 || p.down > 0) return;
  p.roars--;
  p.roaring = 40;
  say(w, 'mega', p.x, p.y - 18, seat);
  const long = rexOf(p.type).roar;
  for (const b of w.beasts) {
    if (DINOS[b.kind].role === 'hazard' || Math.abs(b.x - p.x) > ROAR.reach) continue;
    b.atk = 'dizzy';
    b.left = Math.round((b.lead ? ROAR.bossDizzy : ROAR.dizzy) * long);
    b.vx = sideOf(b.x - p.x) * ROAR.push;
    b.hidden = false;
  }
  w.spits = w.spits.filter((s) => Math.abs(s.x - p.x) > ROAR.reach);
}
function rexStep(w: World, seat: Seat, inp: { mx: number; jump: boolean; bite: boolean; roar: boolean }) {
  const p = w.players[seat];
  const T = rexOf(p.type);
  if (p.safe > 0) p.safe--;
  if (p.biteCd > 0) p.biteCd--;
  if (p.slow > 0) p.slow--;
  if (p.stun > 0) p.stun--;
  if (p.noPick > 0) p.noPick--;
  if (p.roaring > 0) p.roaring--;
  if (p.rest > 0) p.rest--;
  p.budget = Math.min(170, p.budget + REX.run * T.speed * 1.25);
  if (p.down > 0) {
    if (--p.down > 0) return;
    Object.assign(p, { x: home(seat), y: G, vx: 0, vy: 0, hp: p.max, safe: 90, slow: 0, stun: 0, fix: p.fix + 1, sx: home(seat), sy: G, seen: w.t });
    say(w, 'back', p.x, p.y, seat);
    return;
  }
  if (p.hp < p.max) p.hp = Math.min(p.max, p.hp + (Math.abs(p.x) < 90 ? 0.07 : T.heals ? 0.045 : 0));
  if (p.ai) {
    if (inp.bite) bite(w, seat);
    if (inp.roar) megaRoar(w, seat);
    if (runStep(p, inp.mx, inp.jump, { type: p.type, carry: p.carry >= 0, slow: p.slow > 0, stun: p.stun > 0, nest: w.nest, half: w.half })) say(w, 'jump', p.x, p.y, seat);
  } else if (w.t - p.heard > 20) {
    // Nothing heard for a moment: it stands still, and comes down if it was in the air.
    p.vx = 0;
    p.y = Math.min(G, p.y + 4);
  }
  if (p.bite > 0 && --p.bite === REX.biteAt && p.ai) chomp(w, seat, 0);
  if (p.carry >= 0) {
    if (Math.abs(p.x) <= REX.feed) feed(w, seat);
    return;
  }
  if (p.noPick > 0) return;
  let best = -1;
  let far: number = REX.pick;
  w.foods.forEach((f, i) => {
    // Little snacks near the nest can be left for a baby who is happy already.
    if (Math.abs(f.x - p.x) < far && p.y > G - 30 && !(f.tier === 0 && w.happy >= BABY.happy)) [best, far] = [i, Math.abs(f.x - p.x)];
  });
  if (best < 0) return;
  const [f] = w.foods.splice(best, 1);
  if (f.spot >= 0) w.spots[f.spot].cd = 1500;
  p.carry = f.tier;
  say(w, 'pick', p.x, p.y, seat);
}
function feed(w: World, seat: Seat) {
  const p = w.players[seat];
  const n = nestOf(w);
  const meals = w.nest >= 0 && !n.guard && !w.boss && p.carry > 0 ? (p.carry >= 4 ? 2 : 1) : 0;
  w.happy = Math.min(BABY.happy, w.happy + (p.carry > 0 ? BABY.meal : BABY.snack));
  if (meals) {
    w.got = Math.min(w.need, w.got + meals);
    p.fed += meals;
  }
  say(w, meals ? 'meal' : 'snack', 0, G - 14, p.carry);
  p.carry = -1;
  p.rest = PARTNER.rest;
}

// ---- raids, waves and bosses ----

function raid(w: World, kinds: readonly Kind[], strong = 1) {
  const side = next(w) < 0.5 ? -1 : 1;
  kinds.forEach((k, i) => spawn(w, k, (w.nest < 0 && i % 2 ? -side : side) * (430 + i * 34), { raid: true, strong }));
  w.raidSide = side;
  w.raidWarn = RAID_WARN;
  say(w, 'raid', side * 200, G);
}
export function startBoss(w: World) {
  w.boss = { warn: BOSS_WARN, side: next(w) < 0.5 ? -1 : 1, max: 0, hp: 0 };
  say(w, 'boss', w.boss.side * 200, G);
}
function bossStep(w: World): 'won' | null {
  const B = w.boss as NonNullable<World['boss']>;
  const n = nestOf(w);
  if (B.warn > 0) {
    if (--B.warn > 0) return null;
    n.lead.forEach(([kind, times], i) => spawn(w, kind, (n.lead.length === 2 && i ? -B.side : B.side) * 400, { raid: true, boss: true, lead: times }));
    n.pack.forEach((kind, i) => spawn(w, kind, B.side * (440 + i * 36), { raid: true, boss: true }));
    say(w, 'bossin', B.side * 200, G);
  }
  const team = w.beasts.filter((b) => b.boss && b.hp > 0);
  const leads = team.filter((b) => b.lead);
  for (const l of leads) {
    // The raptor boss calls two little ones at half strength; the last of two bosses speeds up.
    if (l.kind === 'velociraptor' && !l.called && l.hp < l.max / 2) {
      l.called = true;
      say(w, 'call', l.x, l.y - 18);
      for (let i = 0; i < 2; i++) spawn(w, 'compsognathus', B.side * (400 + i * 30), { raid: true, boss: true });
    }
    if (n.lead.length === 2 && leads.length === 1 && !l.rage) {
      l.rage = true;
      say(w, 'rage', l.x, l.y - 30);
    }
  }
  B.hp = Math.round(leads.reduce((sum, b) => sum + b.hp, 0));
  B.max = Math.max(B.max, B.hp);
  return team.length ? null : 'won';
}
function watchStep(w: World): 'break' | null {
  if (w.beasts.some((b) => b.raid)) return null;
  if (w.raidCd === 0) {
    // The wave is beaten.
    w.wave++;
    w.raidCd = WATCH.rest;
    say(w, 'wave', 0, G, w.wave);
    w.happy = Math.min(BABY.happy, w.happy + 2);
    if (w.wave % WATCH.breakEvery === 0) return 'break';
    return null;
  }
  if (--w.raidCd > 0) return null;
  const wave = w.wave + 1;
  let points = WATCH.points(wave);
  const kinds: Kind[] = [];
  const lead = wave % WATCH.bossEvery === 0;
  if (lead) points *= 0.35;
  while (kinds.length < WATCH.most) {
    const fits = WATCH.who.filter(([, cost, from]) => wave >= from && cost <= points && cost >= points / 9);
    if (!fits.length) break;
    const [kind, cost] = pickOf(w, fits);
    kinds.push(kind);
    points -= cost;
  }
  raid(w, kinds, 1 + Math.max(0, wave - 4) * WATCH.stronger);
  if (lead) spawn(w, WATCH.bosses[Math.min(WATCH.bosses.length - 1, wave / WATCH.bossEvery - 1)], w.raidSide * 400, { raid: true, lead: 4 + wave * 0.15 });
  w.raidCd = 0;
  return null;
}

/** One step of play. Says when the egg or baby is ready for its boss, the boss is beaten, a wave break is due, or the baby has had enough. */
export function step(w: World, computer: (w: World, seat: Seat) => { mx: number; jump: boolean; bite: boolean; roar: boolean }): 'boss' | 'won' | 'lost' | 'break' | null {
  w.t++;
  if (w.babySafe > 0) w.babySafe--;
  if (w.raidWarn > 0) w.raidWarn--;
  const still = { mx: 0, jump: false, bite: false, roar: false };
  for (const seat of [0, 1] as const) rexStep(w, seat, w.players[seat].ai && w.players[seat].down <= 0 ? computer(w, seat) : still);
  for (const b of w.beasts) if (b.hp > 0) beastStep(w, b);
  w.beasts = w.beasts.filter((b) => b.hp > 0);
  for (const s of [...w.spits]) {
    s.x = r1(s.x + s.vx);
    s.life--;
    strike(w, { x0: s.x - 14, x1: s.x + 14, y0: s.y - 2, y1: s.y + 30 }, `${s.id}.`, s.dmg, 'slow', s.x, sideOf(s.vx), s.id);
    if (Math.abs(s.x) < 18) {
      hurtBaby(w, s.dmg);
      s.life = 0;
    }
  }
  w.spits = w.spits.filter((s) => s.life > 0);
  // A pupil whose device has said nothing for a while is judged by the room's own clock.
  for (const seat of [0, 1] as const) {
    const p = w.players[seat];
    if (!p.ai && p.down <= 0 && w.t - LAG_STEPS > p.seen) judge(w, seat, w.t - LAG_STEPS, p.x, p.y);
  }
  if (w.pend.length) w.pend = w.pend.filter((h) => w.t - h.at <= LAG_STEPS + 2 && w.players[h.seat].down <= 0 && !w.players[h.seat].ai);
  for (const f of w.foods) {
    f.age++;
    if (f.y >= G && f.vy === 0) continue;
    f.vy += 0.25;
    f.y = r1(Math.min(G, f.y + f.vy));
    if (f.y >= G) f.vy = 0;
  }
  w.foods = w.foods.filter((f) => f.spot >= 0 || f.age < (f.tier ? 5400 : 1500));
  w.spots.forEach((s, i) => {
    if (s.cd > 0 && --s.cd === 0) dropFood(w, s.x, s.tier, i);
  });
  w.events = w.events.filter((e) => w.t - e.at < 40);
  if (w.happy <= 0) return 'lost';
  if (w.nest < 0) return watchStep(w);
  if (w.boss) return bossStep(w);
  const n = nestOf(w);
  if (n.guard) w.got = Math.min(w.need, w.got + 1);
  else if (++w.wildCd % 200 === 0) spawnWild(w, w.wildCd % 400 ? -1 : 1, false, Math.floor(next(w) * 3));
  if (w.got >= w.need) return 'boss';
  if (--w.raidCd <= 0) {
    if (w.beasts.filter((b) => b.raid).length >= 4) w.raidCd = 200;
    else {
      raid(w, pickOf(w, n.raids));
      w.raidCd = Math.round(n.gap * 60 * (1 + 0.15 * w.soft));
    }
  }
  return null;
}

export const giveBubble = (p: Player) => void (p.bubble = Math.min(5, p.bubble + BUBBLE_HITS));
export const hatOf = (id: unknown) => HATS.find((h) => h.id === id)?.id ?? 'none';
