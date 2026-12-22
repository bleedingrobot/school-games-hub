/**
 * The fight of Capy Duel: a TypeScript port of src/core/sim.js from benjaminys04/capyduel (MIT, src/games/capy/LICENSE), with
 * the hub's islands and oranges, and capybaras that always face each other (so keyboards and iPads are equal). One call of
 * `step` is a 60th of a second. The room and the page run the same code: the page calls it with `predict`, which leaves out
 * whacks landing and falling in, to draw its own capybara without waiting for the internet.
 *
 * The state is plain numbers, so the room can keep it as JSON and send it as short lists (`packFighter`).
 */
import { FIGHT, KINDS, MAX_ORANGES, MUD_SPEED, ORANGE, STEPS, islandOf, type IslandId, type Kind } from './config';

export interface Fighter {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  aim: number;
  puff: number;
  /** Oranges' worth of soaking up left. */
  soft: number;
  /** Steps into a whack, or -1. */
  swing: number;
  swingAim: number;
  landed: boolean;
  swings: number;
  attackLeft: number;
  /** Steps into a roll, or -1. */
  roll: number;
  rollAim: number;
  rolls: number;
  rollLeft: number;
  rollRest: number;
  streak: number;
  /** Being pushed: which way, how far, and how many steps of how many are done. */
  push: { x: number; y: number; far: number; k: number; of: number } | null;
  up: boolean;
  wet: boolean;
  downAt: number;
  moving: boolean;
  flash: number;
  react: number;
  hitAim: number;
}

export interface Input {
  mx: number;
  my: number;
  /** Whack held down. */
  hold: boolean;
  /** Whack or roll pressed in this very step. */
  whack: boolean;
  roll: boolean;
}
export const STILL: Input = { mx: 0, my: 0, hold: false, whack: false, roll: false };

/** Something to show and hear: whack [by, power, soaked, puff lost, x, y], roll [who], splash [who, x, y], orange [who]. */
export type FightEvent = ['whack', number, number, number, number, number, number] | ['roll', number] | ['splash', number, number, number] | ['orange', number];

export interface Fight {
  island: IslandId;
  /** Steps since the countdown began, and how many of it are left. */
  at: number;
  countdown: number;
  f: [Fighter, Fighter];
  /** The orange lying on the grass (Hot Spring), and the step the next one pops up. */
  orange: { x: number; y: number } | null;
  nextOrange: number;
  result: { winner: 0 | 1 | null; how: 'puff' | 'splash' | 'time' | 'both' } | null;
}

const TAU = Math.PI * 2;
export const turn = (a: number) => {
  const v = (a + Math.PI) % TAU;
  return (v < 0 ? v + TAU : v) - Math.PI;
};
const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

function newFighter(kind: Kind, seat: 0 | 1, oranges: number): Fighter {
  return {
    kind, x: seat ? FIGHT.spawn : -FIGHT.spawn, y: 0, vx: 0, vy: 0, aim: seat ? Math.PI : 0, puff: KINDS[kind].puff,
    soft: Math.min(MAX_ORANGES, oranges) * ORANGE, swing: -1, swingAim: 0, landed: false, swings: 0, attackLeft: 0, roll: -1, rollAim: 0,
    rolls: 0, rollLeft: 0, rollRest: 0, streak: 0, push: null, up: true, wet: false, downAt: 0, moving: false, flash: 0, react: 0, hitAim: 0,
  };
}

export function newFight(island: IslandId, kinds: readonly [Kind, Kind], oranges: readonly [number, number]): Fight {
  const every = islandOf(island).oranges;
  return {
    island, at: 0, countdown: FIGHT.countdown, f: [newFighter(kinds[0], 0, oranges[0]), newFighter(kinds[1], 1, oranges[1])],
    orange: null, nextOrange: every ? FIGHT.countdown + every * STEPS : 0, result: null,
  };
}

/** How much grass there is now. */
export function grassNow(island: IslandId, at: number): number {
  const { tide } = islandOf(island);
  if (!tide) return FIGHT.grass;
  const t = clamp(((at - FIGHT.countdown) / STEPS - tide.from) / (tide.until - tide.from));
  return FIGHT.grass + (tide.to - FIGHT.grass) * t;
}

const inMud = (s: Fight, f: Fighter) => islandOf(s.island).puddles.some((p) => Math.hypot(f.x - p.x, f.y - p.y) < p.r);
const busy = (f: Fighter) => f.swing >= 0 && f.swing < KINDS[f.kind].windup + KINDS[f.kind].active;

function endRoll(f: Fighter) {
  f.roll = -1;
  f.rollRest = KINDS[f.kind].rollRest;
}

function act(s: Fight, i: 0 | 1, input: Input, events: FightEvent[]) {
  const f = s.f[i];
  const k = KINDS[f.kind];
  if (input.whack) f.attackLeft = FIGHT.attackBuffer;
  if (input.roll) f.rollLeft = FIGHT.rollBuffer;
  if (f.swing >= 0) {
    f.swing++;
    if (f.swing === k.windup + k.active && !f.landed) f.streak = 0;
    if (f.swing >= k.cooldown) f.swing = -1;
  }
  if (f.roll >= 0) {
    f.roll++;
    if (f.roll >= k.rollTime) endRoll(f);
  }
  const foe = s.f[i ? 0 : 1];
  f.aim = f.roll >= 0 ? f.rollAim : busy(f) ? f.swingAim : foe.wet ? f.aim : Math.atan2(foe.y - f.y, foe.x - f.x) || 0;
  if (s.result || f.roll >= 0 || busy(f)) return;
  if (f.rollLeft > 0 && !f.rollRest && !f.push) {
    f.roll = 0;
    f.rollAim = input.mx || input.my ? Math.atan2(input.my, input.mx) : f.aim;
    f.aim = f.rollAim;
    f.rolls++;
    f.rollLeft = 0;
    f.swing = -1;
    events.push(['roll', i]);
    return;
  }
  if (f.swing >= 0 || (!input.hold && !f.attackLeft)) return;
  f.swing = 0;
  f.swingAim = f.aim;
  f.landed = false;
  f.swings++;
  f.attackLeft = 0;
}

const ease = (far: number, k: number, of: number) => (far * 2 * (of - k)) / (of * (of + 1));

function carry(f: Fighter) {
  const p = f.push;
  if (!p) return;
  const d = ease(p.far, p.k, p.of);
  f.x += p.x * d;
  f.y += p.y * d;
  if (++p.k >= p.of) f.push = null;
}

function move(s: Fight, f: Fighter, input: Input) {
  f.moving = false;
  const k = KINDS[f.kind];
  if (f.push) {
    f.vx = f.vy = 0;
    return carry(f);
  }
  if (f.roll >= 0) {
    const d = ease(k.roll, f.roll, k.rollTime);
    f.x += Math.cos(f.rollAim) * d;
    f.y += Math.sin(f.rollAim) * d;
    f.vx = f.vy = 0;
    return;
  }
  const speed = (FIGHT.speed / STEPS) * (busy(f) ? k.moveFactor : 1) * (inMud(s, f) ? MUD_SPEED : 1);
  const { grip } = islandOf(s.island);
  f.moving = input.mx !== 0 || input.my !== 0;
  f.vx += (input.mx * speed - f.vx) * grip;
  f.vy += (input.my * speed - f.vy) * grip;
  if (!f.moving && Math.hypot(f.vx, f.vy) < 0.02) f.vx = f.vy = 0;
  f.x += f.vx;
  f.y += f.vy;
}

/** Keeps the two apart, and on the grass unless a whack is pushing them. */
function settle(s: Fight, limits: readonly [number, number]) {
  const [a, b] = s.f;
  for (let pass = 0; pass < 4; pass++) {
    if (a.up && b.up && a.roll < 0 && b.roll < 0) {
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const over = 2 * FIGHT.radius - d;
      if (over > 0) {
        const dx = d < 1e-9 ? over / 2 : ((b.x - a.x) / d) * (over / 2);
        const dy = d < 1e-9 ? 0 : ((b.y - a.y) / d) * (over / 2);
        a.x -= dx;
        a.y -= dy;
        b.x += dx;
        b.y += dy;
      }
    }
    s.f.forEach((f, i) => {
      const d = Math.hypot(f.x, f.y);
      if (f.up && d > limits[i]) {
        f.x *= limits[i] / d;
        f.y *= limits[i] / d;
      }
    });
  }
}

function reaches(a: Fighter, b: Fighter): boolean {
  const k = KINDS[a.kind];
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  if (d > k.reach + FIGHT.radius) return false;
  if (d <= FIGHT.radius) return true;
  return Math.abs(turn(Math.atan2(b.y - a.y, b.x - a.x) - a.swingAim)) <= k.arc / 2 + Math.asin(clamp(FIGHT.radius / d));
}

function land(s: Fight, by: 0 | 1, events: FightEvent[]) {
  const a = s.f[by];
  const b = s.f[by ? 0 : 1];
  const k = KINDS[a.kind];
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const aim = d < 1e-9 ? a.swingAim : Math.atan2(b.y - a.y, b.x - a.x);
  a.landed = true;
  let power = false;
  if (k.combo && ++a.streak >= k.combo.hits) {
    power = true;
    a.streak = 0;
  }
  const hurt = k.whack * (power && k.combo ? k.combo.factor : 1);
  const soaked = Math.min(b.soft, hurt);
  b.soft -= soaked;
  b.puff = Math.max(0, b.puff - (hurt - soaked));
  b.flash = FIGHT.flash;
  b.react = FIGHT.react;
  b.hitAim = aim;
  if (b.roll >= 0) endRoll(b);
  b.push = { x: Math.cos(aim), y: Math.sin(aim), far: k.push * (power && k.combo ? k.combo.push : 1) * islandOf(s.island).push, k: 0, of: k.pushTime };
  events.push(['whack', by, power ? 1 : 0, soaked, hurt - soaked, Math.round(b.x), Math.round(b.y)]);
}

function falls(s: Fight, events: FightEvent[]) {
  const grass = grassNow(s.island, s.at);
  const down: number[] = [];
  let splash = false;
  s.f.forEach((f, i) => {
    if (!f.up) return;
    const d = Math.hypot(f.x, f.y);
    const wet = d > grass + 1e-9;
    if (!wet && f.puff > 0) return;
    down.push(i);
    Object.assign(f, { up: false, downAt: s.at, swing: -1, roll: -1, push: null, moving: false, attackLeft: 0, rollLeft: 0, vx: 0, vy: 0 });
    if (!wet) return;
    splash = true;
    f.wet = true;
    f.push = { x: f.x / d, y: f.y / d, far: Math.max(0, (grass + FIGHT.shore) / 2 - d), k: 0, of: FIGHT.plunge };
    events.push(['splash', i, Math.round(f.x), Math.round(f.y)]);
  });
  if (down.length === 2) s.result = { winner: null, how: 'both' };
  else if (down.length) s.result = { winner: down[0] ? 0 : 1, how: splash ? 'splash' : 'puff' };
  else if (s.at >= FIGHT.countdown + FIGHT.limit) {
    const left = s.f.map((f) => (f.puff + f.soft) / KINDS[f.kind].puff);
    s.result = { winner: left[0] === left[1] ? null : left[0] > left[1] ? 0 : 1, how: 'time' };
  }
}

function oranges(s: Fight, events: FightEvent[], random: () => number) {
  const { oranges: every } = islandOf(s.island);
  if (!every) return;
  if (!s.orange && s.at >= s.nextOrange) {
    const a = random() * TAU;
    const d = 40 + random() * 110;
    s.orange = { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d) };
  }
  const o = s.orange;
  if (!o) return;
  const near = s.f.map((f) => (f.up ? Math.hypot(f.x - o.x, f.y - o.y) : 999));
  const who = near[0] <= near[1] ? 0 : 1;
  if (near[who] > FIGHT.radius + 12) return;
  s.f[who].soft = Math.min(MAX_ORANGES * ORANGE, s.f[who].soft + ORANGE);
  s.orange = null;
  s.nextOrange = s.at + every * STEPS;
  events.push(['orange', who]);
}

/** A 60th of a second. `random` null: predict only (nobody is hit, falls in or picks anything up). */
export function step(s: Fight, inputs: readonly [Input, Input], random: (() => number) | null): FightEvent[] {
  const events: FightEvent[] = [];
  s.at++;
  for (const f of s.f) {
    f.flash = Math.max(0, f.flash - 1);
    f.react = Math.max(0, f.react - 1);
    f.attackLeft = Math.max(0, f.attackLeft - 1);
    f.rollLeft = Math.max(0, f.rollLeft - 1);
    f.rollRest = Math.max(0, f.rollRest - 1);
  }
  if (s.countdown > 0) {
    s.countdown--;
    return events;
  }
  const grass = grassNow(s.island, s.at);
  const limits: [number, number] = [0, 0];
  for (const i of [0, 1] as const) {
    const f = s.f[i];
    if (!f.up) continue;
    act(s, i, inputs[i], events);
    // A push can carry a capybara into the water; walking and rolling can't, and the tide moves them in.
    limits[i] = f.push && !s.result ? Infinity : grass - FIGHT.radius * 0.5;
    if (limits[i] < Infinity) limits[i] = Math.max(limits[i], Math.min(Math.hypot(f.x, f.y), grass) - 1.5);
  }
  for (const i of [0, 1] as const) {
    if (s.f[i].up) move(s, s.f[i], inputs[i]);
    else if (s.f[i].wet) carry(s.f[i]);
  }
  settle(s, limits);
  if (!random || s.result) return events;
  const hits = ([0, 1] as const).filter((i) => {
    const f = s.f[i];
    const k = KINDS[f.kind];
    return f.up && s.f[i ? 0 : 1].up && f.swing >= k.windup && f.swing < k.windup + k.active && !f.landed && reaches(f, s.f[i ? 0 : 1]);
  });
  for (const i of hits) land(s, i, events);
  oranges(s, events, random);
  falls(s, events);
  return events;
}

/** A fighter as a short list for the wire, and back. */
const round = (v: number, by: number) => Math.round(v * by) / by;
export function packFighter(f: Fighter): number[] {
  const p = f.push;
  return [
    f.kind === 'pillow' ? 1 : 0, round(f.x, 10), round(f.y, 10), round(f.vx, 100), round(f.vy, 100), round(f.aim, 100), f.puff, f.soft, f.swing, round(f.swingAim, 100),
    (f.landed ? 1 : 0) + (f.up ? 2 : 0) + (f.wet ? 4 : 0) + (f.moving ? 8 : 0), f.swings, f.attackLeft, f.roll, round(f.rollAim, 100), f.rolls, f.rollLeft, f.rollRest,
    f.streak, f.downAt, f.flash, f.react, round(f.hitAim, 100), ...(p ? [round(p.x, 1000), round(p.y, 1000), round(p.far, 10), p.k, p.of] : []),
  ];
}
export function unpackFighter(l: readonly number[]): Fighter {
  return {
    kind: l[0] ? 'pillow' : 'noodle', x: l[1], y: l[2], vx: l[3], vy: l[4], aim: l[5], puff: l[6], soft: l[7], swing: l[8], swingAim: l[9],
    landed: !!(l[10] & 1), up: !!(l[10] & 2), wet: !!(l[10] & 4), moving: !!(l[10] & 8), swings: l[11], attackLeft: l[12], roll: l[13], rollAim: l[14],
    rolls: l[15], rollLeft: l[16], rollRest: l[17], streak: l[18], downAt: l[19], flash: l[20], react: l[21], hitAim: l[22],
    push: l.length > 23 ? { x: l[23], y: l[24], far: l[25], k: l[26], of: l[27] } : null,
  };
}
