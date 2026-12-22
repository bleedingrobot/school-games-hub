/**
 * The computer player. Each time the ball is hit it works out where it can meet the ball, tries a few ways of hitting it (stand,
 * walk in, jump; a little behind or right under), and picks the one that lands best over the net. How late it reacts,
 * how far off it is and whether it misreads the ball are picked then too and kept until the next hit (from Blobby Beach Volley,
 * CTBot000, MIT): picked every step, every level would play alike.
 */
import { BEACHES } from './config';
import { BODY_R, FLOOR, HEAD_DY, HEAD_R, JUMP, LEFT, NET_X, RIGHT, SPEED, W, bounceOff, forward, homeX, landing, sizeOf, type Side, type World } from './engine';

export interface Brain {
  skill: number;
  /** The hit it last thought about. */
  seen: number;
  wait: number;
  off: number;
  /** Where to be when the ball comes, walking which way (-1, 0, 1), and when (in w.t). */
  x: number;
  walk: number;
  at: number;
  /** When to jump (in w.t), or 0. */
  jump: number;
}

export const newBrain = (skill: number): Brain => ({ skill, seen: -1, wait: 0, off: 0, x: W / 2, walk: 0, at: 0, jump: 0 });

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** How fast it can move, beside a pupil's 1. */
export const speedOf = (skill: number) => mix(0.66, 1, Math.min(1, skill * 1.15));
const bell = (random: () => number) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
/** How high above its head it meets the ball in a jump. */
const REACH = 125;
/** It starts its walk into the ball this long before (seconds). */
const RUN_UP = 0.2;

function plan(w: World, side: Side, b: Brain, random: () => number) {
  const court = BEACHES[w.beach];
  const me = w.blobs[side];
  const k = sizeOf(me);
  const f = forward(side);
  const them = w.blobs[side === 0 ? 1 : 0];
  const top = FLOOR - (BODY_R - HEAD_DY + HEAD_R) * k - court.ball;
  const hang = w.phase === 'ready' ? w.left : 0;
  const mine = (x: number) => (side === 0 ? x < NET_X : x > NET_X);
  const reach = HEAD_R * k + court.ball;
  let best = -Infinity;
  b.x = homeX(side);
  b.walk = b.jump = 0;
  b.at = w.t + 99;
  for (const jump of [false, true]) {
    const y = jump ? top - REACH : top;
    const meet = landing(w, y);
    const at = meet.t + hang;
    if (!mine(meet.x) || at > 5.5) continue;
    const fast = Math.sqrt(Math.max(0, court.jump ** 2 - 2 * court.blobGravity * REACH));
    const rise = (court.jump - fast) / court.blobGravity;
    if (jump && at < rise + b.wait) continue;
    for (const walk of [0, 1]) {
      for (const lean of [-0.15, 0, 0.15, 0.3, 0.45, 0.6]) {
        const nx = lean * f;
        const x = meet.x - nx * reach;
        if (Math.abs(x - me.x) > SPEED * me.speed * Math.max(0, at - b.wait) + 30) continue;
        const v = bounceOff(meet.vx, meet.vy, walk * f * SPEED * me.speed, jump ? -fast : 0, nx, -Math.sqrt(1 - nx * nx));
        const after = landing({ ...w, phase: 'rally', hits: w.hits + 1, ball: { x: meet.x, y: y - Math.sqrt(1 - nx * nx), ...v } }, FLOOR - court.ball);
        const over = !mine(after.x);
        const touches = w.last === side ? w.touches + 1 : 1;
        // Over the net and far from them is best; else a high one it can reach again.
        const good = over ? 500 + Math.abs(after.x - them.x) - after.t * 90 : touches >= 3 ? 0 : 200 + Math.min(200, after.t * 80) - Math.abs(after.x - (NET_X - f * 150)) * 0.3;
        const score = good + random() * mix(500, 40, b.skill);
        if (score > best) {
          best = score;
          b.x = x;
          b.walk = walk * f;
          b.at = w.t + at;
          b.jump = jump ? b.at - rise : 0;
        }
      }
    }
  }
  // Too far to do anything clever: just get under it.
  if (best === -Infinity) {
    const meet = landing(w, top);
    if (mine(meet.x)) {
      b.x = meet.x - f * 14;
      b.at = w.t + meet.t + hang;
    }
  }
}

/** What it holds now. `random` is used only when the ball has just been hit. */
export function think(w: World, side: Side, b: Brain, ms: number, random: () => number): number {
  const me = w.blobs[side];
  const s = b.skill;
  if (w.phase === 'rest' || w.phase === 'point') return 0;
  const serving = w.hits === 0;
  const mark = w.n * 200 + w.hits * 2 + (w.phase === 'rally' ? 1 : 0);
  if (b.seen !== mark) {
    b.seen = mark;
    b.wait = serving ? 0 : Math.max(0, mix(0.42, 0.05, s) + bell(random) * mix(0.14, 0.02, s));
    plan(w, side, b, random);
    b.off = bell(random) * mix(34, 5, s);
    // Now and then it reads the ball quite wrong.
    if (!serving && random() < mix(0.24, 0.02, s)) b.off += (random() < 0.5 ? -1 : 1) * mix(150, 90, s);
  }
  b.wait -= ms / 1000;
  if (b.wait > 0) return 0;
  const t = b.at - w.t;
  let to = b.x + b.off;
  let jump = 0;
  if (b.at < w.t + 90) {
    const run = b.walk * SPEED * me.speed;
    to += t > RUN_UP ? -run * RUN_UP : run * 0.3;
    if (b.jump && w.t >= b.jump && w.t < b.jump + 0.1) jump = JUMP;
  }
  const gap = to - me.x;
  return (gap > 6 ? RIGHT : gap < -6 ? LEFT : 0) | jump;
}
