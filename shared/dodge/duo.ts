/**
 * Dodgeball Duel's rules for the live match room (docs/DODGE-PLAN.md, docs/game-guide/12-two-player-live.md). Two pupils each
 * lead a team; computer team-mates fill the rest. Hit someone and they're out; catch a throw and the thrower is out and a
 * team-mate comes back. A pupil who is out becomes their next team-mate, so nobody sits and watches. First to two rounds.
 * Before each round both answer their own ladder questions at once: one right is a shield, two a super throw as well.
 *
 * Slow wifi: a pupil's device moves its own player and says where it is and which moment of the match it is showing (`t`). A
 * throw at that pupil is judged at that moment, so a dodge they see is a dodge (up to LAG_MS behind); everything else is
 * judged by the room's own clock.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  ANIMALS, BALLS, BALL_R, CATCH_EVERY, CATCH_MS, CATCH_SLOW, COUNT_MS, COURT, EXTRA_MS, HOLD_MS, LAG_MS, LEAGUE, LIVE_MS, MATE, PLAYER_R, POINT_MS,
  REACH, ROUNDS_TO_WIN, ROUND_MS, RUN, SAFE_MS, SET_MS, STAND_IN, SOFTEST, SWAP_MS, TEAM, THROW, courtOf, soften, type CourtId, type Skill,
} from './config';
import { ballBounce, clamp, keepIn, lead, runStep, spotOf, turn, type Body } from './court';

export interface Runner extends Body {
  team: Seat;
  f: number;
  in: boolean;
  shield: number;
  skill: Skill;
  catchTill: number;
  catchNext: number;
  safeTill: number;
  /** When it went out (the longest out comes back first). */
  outAt: number;
  /** The computer's plan: when to think again, where to run, when to throw, when to put its hands out. */
  think: number;
  tx: number;
  ty: number;
  throwAt: number;
  grabAt: number;
}
export interface Ball extends Body {
  /** The runner holding it, or -1. */
  held: number;
  heldAt: number;
  /** The flight it is on, or 0. */
  flight: number;
}
/** One straight stretch of a throw, kept a little after it ends for a pupil who hasn't seen it yet. */
interface Flight {
  id: number;
  /** The throw it belongs to (a bounce starts a new stretch). */
  throw: number;
  ball: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  from: number;
  end: number | null;
  /** When the whole throw runs out of puff, and how many walls it can still bounce off. */
  until: number;
  bounces: number;
  big: boolean;
}
interface Side {
  computer: boolean;
  /** The runner this pupil is. */
  me: number;
  /** Goes up whenever the room puts the pupil somewhere: moves from before it are ignored. */
  fix: number;
  /** The moment up to which throws at them have been judged. */
  seen: number;
  /** How far they may still run, so a device can't jump about. */
  budget: number;
  movedAt: number;
  swapAt: number;
  big: number;
  outs: number;
  catches: number;
}
export type Phase = 'break' | 'set' | 'count' | 'play' | 'point';
/** What happened, for sounds and sparks: [number, kind, who, by]. */
export type DodgeEvent = [number, 'throw' | 'big' | 'out' | 'catch' | 'back' | 'pop' | 'wall' | 'drop', number, number];

export interface DodgeState {
  t: number;
  random: number;
  court: CourtId;
  /** The League team seat 1 plays as, or -1 for a friend. */
  rival: number;
  /** Losses to that team so far: it plays softer (config soften). */
  soft: number;
  phase: Phase;
  ms: number;
  round: number;
  wins: [number, number];
  /** Who won the round just played: 0, 1 or 2 for even. */
  point: number;
  pause: QuestionBreak | null;
  ready: [boolean, boolean];
  sides: [Side, Side];
  runners: Runner[];
  balls: Ball[];
  flights: Flight[];
  /** Throws that have already got (or been caught by) somebody. */
  spent: number[];
  nextId: number;
  events: { at: number; e: DodgeEvent }[];
  playMs: number;
  over: boolean;
}

export interface DodgePick { animal: string; ball: string }
export interface DodgeView {
  t: number;
  /** Phase, and what's left of it in ms (to the nearest 100). */
  p: Phase;
  l: number;
  n: number;
  w: [number, number];
  /** Who won the last round (2: even). */
  z: number;
  /** Me: my runner, the fix number, super throws left, outs and catches. */
  m: [number, number, number, number, number];
  /** [x, y, facing in 64ths of a turn, bits: 1 in, 2 hands out, 4 can't be hurt just now, 8 and up the shields]. */
  r: [number, number, number, number][];
  /** [x, y, vx, vy, holder (-1 loose, -2 in play, -3 a super throw)]. */
  b: [number, number, number, number, number][];
  e: DodgeEvent[];
  c: CourtId;
  /** In a team talk (until both are ready): how many I've answered, whether the other has finished, and ms gone. */
  q: [number, number, number] | null;
}

const next = (s: DodgeState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let a = s.random;
  a = Math.imul(a ^ (a >>> 15), a | 1);
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
};
const say = (s: DodgeState, kind: DodgeEvent[1], who: number, by = -1) => s.events.push({ at: s.t, e: [s.nextId++, kind, who, by] });
const holding = (s: DodgeState, i: number) => s.balls.find((b) => b.held === i);
const inCount = (s: DodgeState, team: number) => s.runners.filter((r) => r.team === team && r.in).length;
/** The pupil who is this runner now, or null (a computer player). */
const pupilOf = (s: DodgeState, i: number): Side | null => s.sides.find((x) => !x.computer && x.me === i) ?? null;
const sideOf = (s: DodgeState, i: number): Side | null => s.sides.find((x) => x.me === i) ?? null;
const rivalOf = (setup: unknown): number => {
  const n = (setup as { rival?: unknown } | null)?.rival;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < LEAGUE.length ? n : -1;
};
const softOf = (setup: unknown): number => {
  const n = (setup as { soft?: unknown } | null)?.soft;
  return typeof n === 'number' && n > 0 ? Math.min(SOFTEST, Math.floor(n)) : 0;
};
const GOOD = 0.7;

function place(s: DodgeState, seat: Seat, me: number) {
  const side = s.sides[seat];
  side.me = me;
  side.fix++;
  side.seen = s.t;
  side.budget = 40;
  side.swapAt = 0;
  const r = s.runners[me];
  r.vx = r.vy = 0;
  r.grabAt = 0;
}

function newRound(s: DodgeState) {
  s.round++;
  s.flights = [];
  s.spent = [];
  const court = courtOf(s.court);
  s.balls = Array.from({ length: court.balls }, (_, i) => ({ x: 0, y: (i / (court.balls - 1) - 0.5) * COURT.halfW * 1.5, vx: 0, vy: 0, held: -1, heldAt: 0, flight: 0 }));
  for (const team of [0, 1] as const) {
    const mine = s.runners.filter((r) => r.team === team);
    const base = team === 1 && s.rival >= 0 ? Math.max(0, LEAGUE[s.rival].shield - s.soft) : 0;
    mine.forEach((r, i) => Object.assign(r, {
      ...spotOf(team, i, mine.length), vx: 0, vy: 0, f: team ? Math.PI : 0, in: true, shield: i < base ? 1 : 0, catchTill: 0, catchNext: 0, safeTill: 0, outAt: 0, think: 0, throwAt: 0, grabAt: 0,
    }));
    // The leader starts in the middle.
    place(s, team, s.runners.indexOf(mine[Math.floor(mine.length / 2)]));
    const won = s.pause ? breakWon(s.pause, team) : 0;
    if (won > 0) s.runners[s.sides[team].me].shield++;
    s.sides[team].big = won > 2 ? 1 : 0;
  }
  s.pause = null;
  s.phase = 'count';
  s.ms = COUNT_MS;
}

function startBreak(s: DodgeState) {
  s.phase = 'break';
  s.ready = [false, false];
  s.pause = newBreak([s.sides[0].computer ? GOOD : null, s.sides[1].computer ? GOOD : null]);
}

function throwBall(s: DodgeState, i: number, angle: number) {
  const b = holding(s, i);
  if (!b) return;
  const r = s.runners[i];
  const side = sideOf(s, i);
  const big = !!side && side.big > 0;
  if (big && side) side.big--;
  const speed = THROW * (pupilOf(s, i) ? 1 : r.skill.arm) * (big ? 1.25 : 1);
  r.f = angle;
  b.held = -1;
  b.x = r.x + Math.cos(angle) * (PLAYER_R + 6);
  b.y = r.y + Math.sin(angle) * (PLAYER_R + 6);
  b.vx = Math.cos(angle) * speed;
  b.vy = Math.sin(angle) * speed;
  const id = s.nextId++;
  s.flights.push({ id, throw: id, ball: s.balls.indexOf(b), by: i, x: b.x, y: b.y, vx: b.vx, vy: b.vy, from: s.t, end: null, until: s.t + LIVE_MS, bounces: courtOf(s.court).bounces, big });
  b.flight = id;
  say(s, big ? 'big' : 'throw', i);
}

/** The ball of a finished throw rolls on slowly. */
function land(s: DodgeState, f: Flight, bounce: boolean) {
  f.end ??= s.t;
  const b = s.balls[f.ball];
  if (b.flight !== f.id) return;
  b.flight = 0;
  if (bounce) {
    b.vx = -b.vx * 0.25 + (next(s) - 0.5) * 140;
    b.vy = -b.vy * 0.25 + (next(s) - 0.5) * 140;
  } else {
    b.vx *= 0.35;
    b.vy *= 0.35;
  }
}

function goOut(s: DodgeState, i: number, by: number) {
  const r = s.runners[i];
  if (!r.in) return;
  r.in = false;
  r.outAt = s.t;
  const b = holding(s, i);
  if (b) Object.assign(b, { held: -1, vx: (next(s) - 0.5) * 200, vy: (next(s) - 0.5) * 200 });
  const side = sideOf(s, i);
  if (side) side.swapAt = s.t + SWAP_MS;
  const winner = by >= 0 ? sideOf(s, by) : null;
  if (winner && s.runners[by].team !== r.team) winner.outs++;
  say(s, 'out', i, by);
}

/** A throw reaches a runner at `at` (the pupil's own moment, or now). */
function reach(s: DodgeState, i: number, f: Flight, at: number) {
  const r = s.runners[i];
  if (r.safeTill > at) return;
  const b = s.balls[f.ball];
  s.spent.push(f.throw);
  if (r.catchTill >= at && !holding(s, i)) {
    // Caught: it's theirs, the thrower is out, and the team-mate who has been out longest is back.
    if (b.held < 0) {
      const now = s.flights.find((x) => x.id === b.flight);
      if (now) now.end ??= s.t;
      Object.assign(b, { held: i, heldAt: s.t, flight: 0, vx: 0, vy: 0 });
    }
    const side = sideOf(s, i);
    if (side) side.catches++;
    say(s, 'catch', i, f.by);
    goOut(s, f.by, i);
    const mate = s.runners.filter((m) => m.team === r.team && !m.in).sort((p, q) => p.outAt - q.outAt)[0];
    if (mate) {
      const k = s.runners.indexOf(mate);
      Object.assign(mate, { ...spotOf(r.team, (k + 1) % 4, 4), vx: 0, vy: 0, in: true, shield: 0, safeTill: s.t + SAFE_MS + 500, think: 0, throwAt: 0, grabAt: 0, catchTill: 0 });
      for (const seat of [0, 1] as const) if (s.sides[seat].me === k) place(s, seat, k);
      say(s, 'back', k);
    }
    return;
  }
  const flying = s.flights.find((x) => x.throw === f.throw && x.end === null);
  if (flying) land(s, flying, true);
  const need = f.big ? 2 : 1;
  if (r.shield >= need) {
    r.shield -= need;
    r.safeTill = s.t + SAFE_MS;
    say(s, 'pop', i, f.by);
    return;
  }
  r.shield = 0;
  goOut(s, i, f.by);
}

const radius = (f: Flight) => PLAYER_R + BALL_R + (f.big ? 9 : 0);

/** Judges throws at a pupil from the last moment judged up to `to`, as they ran from (x0, y0) to where they are now. */
function judge(s: DodgeState, side: Side, to: number, x0: number, y0: number) {
  const r = s.runners[side.me];
  const from = side.seen;
  if (to <= from) return;
  side.seen = to;
  if (!r.in || s.phase !== 'play') return;
  for (const f of [...s.flights]) {
    if (s.runners[f.by].team === r.team || s.spent.includes(f.throw)) continue;
    const a = Math.max(from, f.from);
    const b = Math.min(to, f.end ?? to);
    for (let at = a; at <= b; at += 8) {
      const k = (at - from) / (to - from);
      const time = (at - f.from) / 1000;
      if (Math.hypot(f.x + f.vx * time - (x0 + (r.x - x0) * k), f.y + f.vy * time - (y0 + (r.y - y0) * k)) >= radius(f)) continue;
      reach(s, side.me, f, at);
      break;
    }
    if (!r.in) return;
  }
}

// ---- The computer's players ----

function think(s: DodgeState, i: number) {
  const r = s.runners[i];
  const k = r.skill;
  r.think = s.t + 220 * (0.6 + next(s) * 0.8);
  const dir = r.team === 0 ? 1 : -1;
  const mine = holding(s, i);
  // A ball flying at me: step out of its way, or get ready to catch it.
  for (const f of s.flights) {
    if (f.end !== null || s.runners[f.by].team === r.team) continue;
    const b = s.balls[f.ball];
    const speed = Math.hypot(b.vx, b.vy) || 1;
    const rx = r.x - b.x;
    const ry = r.y - b.y;
    const along = (rx * b.vx + ry * b.vy) / speed;
    const off = (rx * b.vy - ry * b.vx) / speed;
    if (along < 0 || along > 420 || Math.abs(off) > radius(f) + 14 || next(s) > k.dodge) continue;
    if (!mine && next(s) < k.grab && s.t > r.catchNext) {
      r.grabAt = s.t + Math.max(0, ((along - 90) / speed) * 1000);
      r.think = s.t + 380;
    } else {
      const way = off >= 0 ? 1 : -1;
      r.tx = r.x + (b.vy / speed) * way * 120;
      r.ty = r.y - (b.vx / speed) * way * 120;
      r.think = s.t + 300;
    }
    return;
  }
  if (mine) {
    r.tx = -dir * (150 + next(s) * 170);
    r.ty = clamp(r.y + (next(s) - 0.5) * 220, 40 - COURT.halfW, COURT.halfW - 40);
    return;
  }
  const mates = s.runners.filter((m) => m !== r && m.in && m.team === r.team);
  const near = (b: Ball, m: Runner) => Math.hypot(b.x - m.x, b.y - m.y);
  const free = s.balls
    .filter((b) => b.held < 0 && !b.flight && b.x * dir <= 6)
    .sort((a, b) => near(a, r) - near(b, r))
    .find((b) => !mates.some((m) => near(b, m) < near(b, r) - 20));
  if (free) {
    r.tx = free.x;
    r.ty = free.y;
    return;
  }
  // Nothing to fetch: keep moving at the back, away from anyone about to throw.
  const threat = s.runners.find((m, j) => m.in && m.team !== r.team && holding(s, j));
  r.tx = -dir * COURT.halfL * (0.45 + next(s) * 0.4);
  r.ty = clamp((threat ? -threat.y * 0.8 : r.y) + (next(s) - 0.5) * 240, 40 - COURT.halfW, COURT.halfW - 40);
}

function computerStep(s: DodgeState, i: number, ms: number) {
  const r = s.runners[i];
  if (s.t >= r.think) think(s, i);
  if (r.grabAt && s.t >= r.grabAt) {
    r.grabAt = 0;
    if (!holding(s, i)) {
      r.catchTill = s.t + CATCH_MS;
      r.catchNext = s.t + CATCH_EVERY;
    }
  }
  const dx = r.tx - r.x;
  const dy = r.ty - r.y;
  const d = Math.hypot(dx, dy);
  const go = d > 5 ? 1 : 0;
  runStep(r, (dx / (d || 1)) * go, (dy / (d || 1)) * go, r.skill.run * (r.catchTill > s.t ? CATCH_SLOW : 1), r.team, courtOf(s.court), ms / 1000);
  const foe = s.runners.filter((m) => m.in && m.team !== r.team).sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
  if (!foe) return;
  r.f += turn(Math.atan2(foe.y - r.y, foe.x - r.x) - r.f) * Math.min(1, ms / 125);
  if (!holding(s, i)) r.throwAt = 0;
  else if (!r.throwAt) r.throwAt = s.t + r.skill.wait * (0.6 + next(s));
  else if (s.t >= r.throwAt) {
    r.throwAt = 0;
    // Mostly the nearest, sometimes someone else, so they don't all pick on the pupil.
    const foes = s.runners.filter((m) => m.in && m.team !== r.team);
    const at = next(s) < 0.55 ? foe : foes[Math.floor(next(s) * foes.length)];
    const miss = () => (next(s) - 0.5) * 2 * r.skill.miss;
    throwBall(s, i, lead(r, { ...at, x: at.x + miss(), y: at.y + miss() }, THROW * r.skill.arm));
  }
}

// ---- One step of play ----

function moveBalls(s: DodgeState, ms: number) {
  const court = courtOf(s.court);
  for (const b of s.balls) {
    if (b.held >= 0) {
      const r = s.runners[b.held];
      if (s.t - b.heldAt > HOLD_MS) {
        say(s, 'drop', b.held);
        Object.assign(b, { held: -1, vx: Math.cos(r.f) * 160, vy: Math.sin(r.f) * 160 });
        continue;
      }
      b.x = r.x + Math.cos(r.f) * (PLAYER_R + 6);
      b.y = r.y + Math.sin(r.f) * (PLAYER_R + 6);
      b.vx = b.vy = 0;
      continue;
    }
    b.x += (b.vx * ms) / 1000;
    b.y += (b.vy * ms) / 1000;
    const f = b.flight ? s.flights.find((x) => x.id === b.flight) : undefined;
    const hit = ballBounce(b, court, f && f.bounces > 0 ? 0.92 : 0.6);
    if (!f) {
      const slow = Math.exp((-court.drag * ms) / 1000);
      b.vx *= slow;
      b.vy *= slow;
      if (Math.abs(b.vx) + Math.abs(b.vy) < 4) b.vx = b.vy = 0;
      continue;
    }
    if (hit) say(s, 'wall', -1);
    if (hit && f.bounces > 0) {
      f.end = s.t;
      const id = s.nextId++;
      s.flights.push({ ...f, id, x: b.x, y: b.y, vx: b.vx, vy: b.vy, from: s.t, end: null, bounces: f.bounces - 1 });
      b.flight = id;
      continue;
    }
    if (hit || s.t > f.until) {
      land(s, f, false);
      continue;
    }
    if (s.spent.includes(f.throw)) continue;
    const team = s.runners[f.by].team;
    for (let i = 0; i < s.runners.length; i++) {
      const r = s.runners[i];
      if (!r.in || r.team === team || Math.hypot(b.x - r.x, b.y - r.y) >= radius(f)) continue;
      // A pupil's own screen decides (judge); until it has, this throw gets nobody behind them.
      if (!pupilOf(s, i)) reach(s, i, f, s.t);
      break;
    }
  }
  // Loose balls go to whoever touches them.
  for (const b of s.balls) {
    if (b.held >= 0 || b.flight) continue;
    let best = -1;
    let near = PLAYER_R + BALL_R + REACH;
    s.runners.forEach((r, i) => {
      if (!r.in || holding(s, i)) return;
      const d = Math.hypot(b.x - r.x, b.y - r.y) + next(s) * 6;
      if (d < near) [best, near] = [i, d];
    });
    if (best >= 0) Object.assign(b, { held: best, heldAt: s.t, vx: 0, vy: 0 });
  }
  s.flights = s.flights.filter((f) => f.end === null || s.t - f.end < LAG_MS + 100);
  if (s.spent.length > 20) s.spent = s.spent.slice(-20);
}

function swap(s: DodgeState, seat: Seat) {
  const side = s.sides[seat];
  if (!side.swapAt || s.t < side.swapAt || s.runners[side.me].in) return;
  // The team-mate furthest from the line: a moment to look round before the next ball.
  const mates = s.runners.filter((r) => r.in && r.team === seat).sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
  if (!mates[0]) return;
  const to = s.runners.indexOf(mates[0]);
  place(s, seat, to);
  if (!side.computer) mates[0].safeTill = Math.max(mates[0].safeTill, s.t + SAFE_MS);
  mates[0].throwAt = 0;
}

function playStep(s: DodgeState, ms: number) {
  s.playMs += ms;
  for (const side of s.sides) side.budget = Math.min(300, side.budget + (RUN * 1.15 * ms) / 1000);
  s.runners.forEach((r, i) => {
    if (r.in && !pupilOf(s, i)) computerStep(s, i, ms);
  });
  moveBalls(s, ms);
  for (const side of s.sides) {
    if (side.computer) continue;
    const r = s.runners[side.me];
    if (s.t - side.movedAt > 300) r.vx = r.vy = 0;
    judge(s, side, s.t - LAG_MS, r.x, r.y);
  }
  swap(s, 0);
  swap(s, 1);
  const left = [inCount(s, 0), inCount(s, 1)];
  const time = s.ms;
  const settled = !left[0] || !left[1] || (time <= 0 && left[0] !== left[1]) || time <= -EXTRA_MS;
  if (!settled) return;
  // A throw still in the air for a pupil on slow wifi doesn't change a finished round.
  s.point = left[0] === left[1] ? 2 : left[0] > left[1] ? 0 : 1;
  if (s.point !== 1) s.wins[0]++;
  if (s.point !== 0) s.wins[1]++;
  s.phase = 'point';
  s.ms = POINT_MS;
}

export const dodge: DuoRules<DodgeState> = {
  id: 'dodge',
  tickMs: 50,
  maxMessage: 200,
  readPick(raw): DodgePick {
    const p = raw as Partial<DodgePick> | null;
    return {
      animal: ANIMALS.find((a) => a === p?.animal) ?? 'cat',
      ball: BALLS.find((b) => b.id === p?.ball)?.id ?? 'red',
    };
  },
  start({ seed, bots, setup }) {
    const rival = bots[1] ? rivalOf(setup) : -1;
    const team = (seat: Seat, size: number, skill: Skill): Runner[] => Array.from({ length: size }, () => ({
      x: 0, y: 0, vx: 0, vy: 0, team: seat, f: 0, in: true, shield: 0, skill, catchTill: 0, catchNext: 0, safeTill: 0, outAt: 0, think: 0, tx: 0, ty: 0, throwAt: 0, grabAt: 0,
    }));
    const side = (computer: boolean): Side => ({ computer, me: 0, fix: 0, seen: 0, budget: 0, movedAt: 0, swapAt: 0, big: 0, outs: 0, catches: 0 });
    const s: DodgeState = {
      t: 0, random: seed >>> 0, court: rival >= 0 ? LEAGUE[rival].court : courtOf((setup as { court?: unknown } | null)?.court).id, rival, soft: softOf(setup),
      phase: 'break', ms: 0, round: 0, wins: [0, 0], point: 2, pause: null, ready: [false, false], sides: [side(bots[0]), side(bots[1])],
      runners: [...team(0, TEAM, MATE), ...(rival >= 0 ? team(1, LEAGUE[rival].players, soften(LEAGUE[rival].skill, softOf(setup))) : team(1, TEAM, MATE))],
      balls: [], flights: [], spent: [], nextId: 1, events: [], playMs: 0, over: false,
    };
    // Everyone is on the court from the start, behind the first questions.
    newRound(s);
    s.round = 0;
    startBreak(s);
    return s;
  },
  /** {x, y, f, n, t, th?, c?}: where I am, which way I face, my fix number, the moment on my screen; a throw's angle; catch. Or 'go', 'skip'. */
  input(s, seat, raw) {
    const side = s.sides[seat];
    if (raw === 'go') {
      if (s.phase === 'break' || s.phase === 'set') s.ready[seat] = true;
      return;
    }
    if (raw === 'skip') {
      // Their question couldn't be fetched: it counts as asked, so nobody waits for it.
      if (s.pause && s.phase === 'break') breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (!raw || typeof raw !== 'object' || s.phase !== 'play' || side.computer) return;
    const m = raw as Record<string, unknown>;
    const n = (k: string) => (typeof m[k] === 'number' && Number.isFinite(m[k]) ? (m[k] as number) : null);
    const [x, y, f, t] = [n('x'), n('y'), n('f'), n('t')];
    const r = s.runners[side.me];
    if (x === null || y === null || f === null || t === null || n('n') !== side.fix || !r.in) return;
    const [x0, y0] = [r.x, r.y];
    const d = Math.hypot(x - x0, y - y0);
    const share = d > side.budget ? side.budget / d : 1;
    const since = Math.max(30, s.t - side.movedAt);
    r.x = x0 + (x - x0) * share;
    r.y = y0 + (y - y0) * share;
    keepIn(r, r.team, courtOf(s.court));
    side.budget -= d * share;
    if (share < 1 && d - side.budget > 25) side.fix++;
    // Its speed, for the computer's aim.
    const mix = Math.min(1, since / 120);
    r.vx += (clamp(((r.x - x0) * 1000) / since, -RUN, RUN) - r.vx) * mix;
    r.vy += (clamp(((r.y - y0) * 1000) / since, -RUN, RUN) - r.vy) * mix;
    side.movedAt = s.t;
    r.f = turn(f);
    const to = clamp(t, s.t - LAG_MS, s.t);
    judge(s, side, to, x0, y0);
    if (!r.in) return;
    if (m.c === 1 && to >= r.catchNext - 60 && !holding(s, side.me)) {
      r.catchTill = to + CATCH_MS;
      r.catchNext = to + CATCH_EVERY;
    }
    const th = n('th');
    if (th !== null) throwBall(s, side.me, turn(th));
  },
  boost(s, seat, b) {
    if (s.pause && s.phase === 'break') breakBoost(s.pause, seat, b);
  },
  computer(s, seat, on) {
    const side = s.sides[seat];
    side.computer = on;
    const r = s.runners[side.me];
    if (s.rival < 0 || seat === 0) r.skill = on ? STAND_IN : MATE;
    if (s.pause) breakComputer(s.pause, seat, on ? GOOD : null);
    if (on) s.ready[seat] = true;
    else if (r.in) place(s, seat, side.me);
  },
  tick(s, ms) {
    if (s.over) return;
    if (s.phase === 'break' && s.pause) {
      s.t += ms;
      // The computer never keeps a pupil waiting: once they've finished, so has it.
      for (const seat of [0, 1] as const) {
        const c = s.pause.computer[seat];
        if (c && s.pause.answered[seat === 0 ? 1 : 0] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 300);
      }
      if (breakTick(s.pause, ms, () => next(s))) {
        s.phase = 'set';
        s.ms = SET_MS;
      }
      return;
    }
    for (let left = ms; left > 0; left -= 25) {
      const step = Math.min(25, left);
      s.t += step;
      s.ms -= step;
      if (s.phase === 'play') playStep(s, step);
      else if (s.phase === 'set') {
        if (s.ms <= 0 || ([0, 1] as const).every((x) => s.ready[x] || s.sides[x].computer)) newRound(s);
      } else if (s.phase === 'count') {
        if (s.ms <= 0) {
          s.phase = 'play';
          s.ms = ROUND_MS;
          for (const side of s.sides) side.seen = s.t;
        }
      } else if (s.phase === 'point' && s.ms <= 0) {
        if (Math.max(...s.wins) >= ROUNDS_TO_WIN) s.over = true;
        else startBreak(s);
        break;
      }
    }
    s.events = s.events.filter((e) => s.t - e.at < 1200);
  },
  view(s, seat): DodgeView {
    const side = s.sides[seat];
    const q = s.phase === 'break' || s.phase === 'set' ? s.pause : null;
    const go = (f: number) => Math.round(((turn(f) + Math.PI) / (2 * Math.PI)) * 64) % 64;
    return {
      t: s.t, p: s.phase, l: s.phase === 'break' ? 0 : Math.ceil(s.ms / 100) * 100, n: s.round, w: s.wins, z: s.point, c: s.court,
      m: [side.me, side.fix, side.big, side.outs, side.catches],
      r: s.runners.map((r) => [Math.round(r.x), Math.round(r.y), go(r.f), (r.in ? 1 : 0) + (r.catchTill > s.t ? 2 : 0) + (r.safeTill > s.t ? 4 : 0) + 8 * r.shield]),
      b: s.balls.map((b) => [Math.round(b.x), Math.round(b.y), Math.round(b.vx), Math.round(b.vy), b.held >= 0 ? b.held : b.flight ? (s.flights.find((f) => f.id === b.flight)?.big ? -3 : -2) : -1]),
      e: s.events.map((e) => e.e),
      q: q && [q.answered[seat], q.answered[seat === 0 ? 1 : 0] >= BREAK.each ? 1 : 0, Math.floor(q.ms / 1000) * 1000],
    };
  },
  over(s) {
    if (!s.over) return null;
    const winner: Seat | null = s.wins[0] === s.wins[1] ? null : s.wins[0] > s.wins[1] ? 0 : 1;
    const side = (seat: Seat) => s.sides[seat];
    const add = (seat: Seat) => ({ outs: side(seat).outs, catches: side(seat).catches, rounds: s.wins[seat] });
    // Still in at the end of the last round, and the seconds of play a win took.
    const best = (seat: Seat) => ({ outs: side(seat).outs, left: inCount(s, seat) });
    const least = (seat: Seat): Record<string, number> => (winner === seat ? { fast: Math.round(s.playMs / 100) / 10 } : {});
    return { winner, add: [add(0), add(1)], best: [best(0), best(1)], least: [least(0), least(1)] };
  },
};
export default dodge;
