/**
 * The volleyball itself: blobs, ball, net and sand. From Blobby Beach Volley by CTBot000 (MIT, ./LICENSE), made into plain JSON
 * so the match room can keep it, with beaches, wind, a giant ball, Super Smash and Big Blob added.
 *
 * The room, the page's own guess of "now" (src/games/volley/predict.ts) and the tests all run this same code, so everything here
 * comes from the world itself: no clock, no Math.random(). Chance for a point (the wind, the serve, where a Super Smash
 * lands) comes from the point's number `n`, and is the same thing seen from either side of the net.
 */
import { BEACHES, BIG_SECONDS, BIG_SIZE, type Beach } from './config';

export const W = 1200;
export const H = 760;
export const FLOOR = 656;
export const NET_X = W / 2;
export const NET_HALF = 7;
export const NET_TOP = 430;
export const BODY_R = 44;
export const HEAD_R = 26;
export const HEAD_DY = -54;
export const STEP = 1 / 120;
export const SPEED = 480;
export const MAX_BALL = 1000;
export const MAX_SMASH = 1500;
const MIN_HIT = 420;
const BOUNCE = 0.96;
const WALL = 0.82;
const NET = 0.6;
export const MAX_TOUCHES = 3;
export const READY = 1.4;
export const POINT = 1.5;
/** A jump pressed this long before landing still counts. */
const JUMP_EARLY = 0.13;
/** After this many hits in a rally the ball gets heavier with each one, so no rally goes on for ever. */
const LONG_RALLY = 24;

export const LEFT = 1;
export const RIGHT = 2;
export const JUMP = 4;

export type Side = 0 | 1;
/** ready: the ball hangs over the server. rally. point: somebody just won one. rest: a question break, or all over. */
export type Phase = 'ready' | 'rally' | 'point' | 'rest';

export interface Blob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** LEFT, RIGHT and JUMP held now. */
  bits: number;
  /** A jump waiting to happen (seconds left). */
  jump: number;
  /** Seconds of Big Blob left. */
  big: number;
  /** The next touch is a Super Smash. */
  smash: boolean;
  size: number;
  speed: number;
}

export interface World {
  beach: number;
  /** Seconds played. */
  t: number;
  phase: Phase;
  /** Seconds left of `ready` or `point`. */
  left: number;
  ball: { x: number; y: number; vx: number; vy: number };
  blobs: [Blob, Blob];
  server: Side;
  /** The point's number: goes up by one for each. */
  n: number;
  touches: number;
  last: Side | -1;
  hits: number;
  /** The ball is flying from a Super Smash. */
  fire: boolean;
  score: [number, number];
  /** Who won the last point, and was it a fourth touch? */
  won: Side | -1;
  fault: boolean;
}

/** 0 to 1 from two whole numbers, always the same for the same two. */
export function chance(n: number, salt: number): number {
  let t = (Math.imul(n, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const sizeOf = (b: Blob): number => b.size * (b.big > 0 ? BIG_SIZE : 1);
export const forward = (side: Side): 1 | -1 => (side === 0 ? 1 : -1);
export const homeX = (side: Side): number => (side === 0 ? W * 0.25 : W * 0.75);

/** The wind for this point (sideways pull on the ball), told from the server's side so both screens agree. */
export function windOf(w: Pick<World, 'beach' | 'n' | 'server'>): number {
  const most = BEACHES[w.beach].wind;
  if (!most) return 0;
  const c = chance(w.n, 1) * 2 - 1;
  return forward(w.server) * Math.sign(c || 1) * most * (0.35 + 0.65 * Math.abs(c));
}

export function newBlob(side: Side, size = 1): Blob {
  return { x: homeX(side), y: FLOOR - BODY_R * size, vx: 0, vy: 0, bits: 0, jump: 0, big: 0, smash: false, size, speed: 1 };
}

export function newWorld(beach: number, n: number, server: Side, sizes: [number, number] = [1, 1]): World {
  const w: World = {
    beach, t: 0, phase: 'ready', left: READY, ball: { x: 0, y: 0, vx: 0, vy: 0 }, blobs: [newBlob(0, sizes[0]), newBlob(1, sizes[1])],
    server, n, touches: 0, last: -1, hits: 0, fire: false, score: [0, 0], won: -1, fault: false,
  };
  serve(w, server);
  return w;
}

/** The ball goes up over the server, ready to drop. */
export function serve(w: World, server: Side) {
  w.phase = 'ready';
  w.left = READY;
  w.server = server;
  w.n++;
  w.touches = 0;
  w.last = -1;
  w.hits = 0;
  w.fire = false;
  w.ball = { x: homeX(server) + (chance(w.n, 2) * 2 - 1) * 60, y: 150, vx: 0, vy: 0 };
}

/** What a player holds now. A fresh press of jump is kept for a moment, so a quick tap is never lost. */
export function hold(b: Blob, bits: number) {
  if (bits & JUMP && !(b.bits & JUMP)) b.jump = JUMP_EARLY;
  b.bits = bits & 7;
}

function stepBlob(w: World, side: Side, dt: number, court: Beach) {
  const b = w.blobs[side];
  const k = sizeOf(b);
  const r = BODY_R * k;
  const ground = FLOOR - r;
  const speed = SPEED * b.speed;
  b.vx = (b.bits & RIGHT ? speed : 0) - (b.bits & LEFT ? speed : 0);
  const down = b.y >= ground - 0.01 && b.vy >= 0;
  if (down && (b.jump > 0 || b.bits & JUMP)) {
    b.vy = -court.jump;
    b.jump = 0;
  }
  b.jump = Math.max(0, b.jump - dt);
  b.vy += court.blobGravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const lo = side === 0 ? r : NET_X + NET_HALF + r;
  const hi = side === 0 ? NET_X - NET_HALF - r : W - r;
  if (b.x < lo || b.x > hi) {
    b.x = Math.max(lo, Math.min(hi, b.x));
    b.vx = 0;
  }
  if (b.y >= ground) {
    b.y = ground;
    b.vy = 0;
  }
  if (w.phase === 'rally' && b.big > 0) b.big = Math.max(0, b.big - dt);
}

function point(w: World, to: Side, fault: boolean) {
  w.score[to]++;
  w.won = to;
  w.fault = fault;
  w.phase = 'point';
  w.left = POINT;
}

/** A Super Smash: fast, over the net, to a spot in the other half. */
function smash(w: World, side: Side, court: Beach) {
  const { ball } = w;
  const dir = forward(side);
  const wind = windOf(w);
  const aim = NET_X + dir * (170 + 390 * chance(w.n * 64 + w.hits, 3));
  for (let T = 0.5; T < 2.2; T += 0.04) {
    const vx = (aim - ball.x) / T - 0.5 * wind * T;
    const vy = (FLOOR - court.ball - ball.y) / T - 0.5 * court.gravity * T;
    const tn = (NET_X - ball.x) / vx;
    const over = ball.y + vy * tn + 0.5 * court.gravity * tn * tn < NET_TOP - court.ball - 14;
    if ((over && Math.hypot(vx, vy) <= MAX_SMASH) || T > 2.1) {
      ball.vx = vx;
      ball.vy = vy;
      return;
    }
  }
}

/** How the ball leaves a blob: `nx, ny` points from the blob to the ball. It always leaves with some speed, never too much. */
export function bounceOff(bx: number, by: number, blobVx: number, blobVy: number, nx: number, ny: number): { vx: number; vy: number } {
  const vn = (bx - blobVx) * nx + (by - blobVy) * ny;
  const push = vn < 0 ? -(1 + BOUNCE) * vn : 0;
  let vx = bx + push * nx;
  let vy = by + push * ny;
  const out = vx * nx + vy * ny;
  if (out < MIN_HIT) {
    vx += (MIN_HIT - out) * nx;
    vy += (MIN_HIT - out) * ny;
  }
  const most = Math.min(1, MAX_BALL / Math.hypot(vx, vy));
  return { vx: vx * most, vy: vy * most };
}

function hitBlob(w: World, side: Side, court: Beach): boolean {
  const { ball } = w;
  const b = w.blobs[side];
  const k = sizeOf(b);
  let best: { cx: number; cy: number; dx: number; dy: number; min: number; deep: number; d: number } | null = null;
  for (const [cy, r] of [[b.y, BODY_R * k], [b.y + HEAD_DY * k, HEAD_R * k]]) {
    const dx = ball.x - b.x;
    const dy = ball.y - cy;
    const min = r + court.ball;
    const d = Math.hypot(dx, dy);
    if (d < min && (!best || min - d > best.deep)) best = { cx: b.x, cy, dx, dy, min, deep: min - d, d };
  }
  // One circle a step: bouncing off body and head at once would double the ball's speed.
  if (!best) return false;
  const nx = best.d < 1e-6 ? 0 : best.dx / best.d;
  const ny = best.d < 1e-6 ? -1 : best.dy / best.d;
  ball.x = best.cx + nx * (best.min + 0.5);
  ball.y = best.cy + ny * (best.min + 0.5);

  w.touches = side === w.last ? w.touches + 1 : 1;
  w.last = side;
  w.hits++;
  w.fire = false;
  if (w.touches > MAX_TOUCHES) {
    point(w, side === 0 ? 1 : 0, true);
    return true;
  }
  if (b.smash) {
    b.smash = false;
    w.fire = true;
    smash(w, side, court);
    return true;
  }
  Object.assign(ball, bounceOff(ball.vx, ball.vy, b.vx, b.vy, nx, ny));
  return true;
}

function hitNet(w: World, R: number) {
  const { ball } = w;
  const min = NET_HALF + R;
  if (ball.y < NET_TOP) {
    const dx = ball.x - NET_X;
    const dy = ball.y - NET_TOP;
    const d = Math.hypot(dx, dy);
    if (d >= min) return;
    const nx = d < 1e-6 ? 0 : dx / d;
    const ny = d < 1e-6 ? -1 : dy / d;
    ball.x = NET_X + nx * (min + 0.5);
    ball.y = NET_TOP + ny * (min + 0.5);
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= (1 + NET) * vn * nx;
      ball.vy -= (1 + NET) * vn * ny;
    }
    // Never left sitting on top of the net: it rolls off the way it came from.
    if (Math.abs(ball.vx) < 30) ball.vx = 30 * (dx || forward(w.last === 1 ? 1 : 0)) / Math.abs(dx || 1);
  } else if (Math.abs(ball.x - NET_X) < min) {
    const s = ball.x < NET_X ? -1 : 1;
    ball.x = NET_X + s * min;
    if (ball.vx * s < 0) ball.vx = -ball.vx * NET;
  }
}

function walls(w: World, R: number) {
  const { ball } = w;
  if (ball.x < R) {
    ball.x = R;
    ball.vx = Math.abs(ball.vx) * WALL;
  } else if (ball.x > W - R) {
    ball.x = W - R;
    ball.vx = -Math.abs(ball.vx) * WALL;
  }
}

const heavier = (hits: number) => 1 + Math.max(0, hits - LONG_RALLY) * 0.05;

/** One step of STEP seconds. When a point's pause is over the phase becomes `rest`: the match rules say what comes next. */
export function step(w: World, dt = STEP) {
  const court = BEACHES[w.beach];
  w.t += dt;
  stepBlob(w, 0, dt, court);
  stepBlob(w, 1, dt, court);
  if (w.phase === 'rally') {
    const { ball } = w;
    const R = court.ball;
    ball.vy += court.gravity * heavier(w.hits) * dt;
    ball.vx += windOf(w) * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    walls(w, R);
    hitNet(w, R);
    // The side the ball is on: only that blob can reach it, except right over the net.
    for (const side of ball.x < NET_X ? ([0, 1] as const) : ([1, 0] as const)) if (hitBlob(w, side, court)) break;
    walls(w, R);
    if (w.phase === 'rally' && ball.y > FLOOR - R) {
      ball.y = FLOOR - R;
      ball.vx = ball.vy = 0;
      point(w, ball.x < NET_X ? 1 : 0, false);
    }
  } else if (w.phase !== 'rest') {
    w.left -= dt;
    if (w.left <= 0) {
      w.left = 0;
      if (w.phase === 'ready') {
        w.phase = 'rally';
        w.ball.vx = forward(w.server) * (chance(w.n, 4) * 2 - 1) * 60;
      } else w.phase = 'rest';
    }
  }
}

/** Where the ball will next come down past `y`, if nobody touches it, and in how many seconds. */
export function landing(w: World, y: number, most = 6): { x: number; t: number; vx: number; vy: number } {
  const court = BEACHES[w.beach];
  const R = court.ball;
  const g = court.gravity * heavier(w.hits);
  const wind = windOf(w);
  const dt = 1 / 60;
  const ghost = { ...w, ball: { ...w.ball } };
  const { ball } = ghost;
  for (let t = dt; t < most; t += dt) {
    ball.vy += g * dt;
    ball.vx += wind * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    walls(ghost, R);
    hitNet(ghost, R);
    if (ball.vy > 0 && ball.y >= y) return { x: ball.x, t, vx: ball.vx, vy: ball.vy };
  }
  return { x: ball.x, t: most, vx: ball.vx, vy: ball.vy };
}

export const usesBig = (b: Blob) => {
  b.big = Math.min(BIG_SECONDS * 2, b.big + BIG_SECONDS);
};
