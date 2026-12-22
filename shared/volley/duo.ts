/**
 * Blobby Beach Volley as a live match (docs/game-guide/12-two-player-live.md): two blobs, one ball, rally scoring. The room runs
 * this for two friends and the page runs it for a match with the computer.
 *
 * Each pupil always sees themselves on the left: seat 1's picture is turned round in `view`, and its moves in `input`.
 *
 * Every few points both answer two of their own ladder questions at the same moment. Right answers win stars (one right is worth
 * two, both three), and a star buys a Super Smash or a Big Blob in play.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, type QuestionBreak } from '../duo/break';
import type { DuoNumbers, DuoRules, Seat } from '../duo/types';
import { newBrain, speedOf, think, type Brain } from './brain';
import {
  BREAK_EVERY, EASE, FIRST_BREAK, FRIEND_POINTS, GENTLEST, HEARTS, MOST_EXTRA, MOST_STARS, RIVALS, START_STARS, kingBeach, kingSkill, readLook, readSetup, type Look, type Setup,
} from './config';
import { LEFT, RIGHT, STEP, W, hold, newWorld, serve, step, usesBig, type Phase, type Side, type World } from './engine';

/** How good the computer is when it steps in for a friend, and how often it is right in a question break. */
export const STAND_IN = 0.5;
const COMPUTER_RIGHT = 0.65;
/** The longest the ball waits after a question break for somebody still reading. */
const READ_MS = 4500;

export interface VolleyState {
  setup: Setup;
  w: World;
  /** Play not yet stepped (seconds). */
  acc: number;
  /** Points to win, or 0 for King of the Beach. */
  to: number;
  brains: [Brain | null, Brain | null];
  stars: [number, number];
  /** The newest move heard from each seat, and seconds since. */
  heard: [[number, number], [number, number]];
  pause: QuestionBreak | null;
  /** The break is over: ms since, while the pupils read their last answer. `closed`: who has finished reading. */
  after: number;
  closed: [boolean, boolean];
  nextBreak: number;
  random: number;
  longest: number;
  smashes: [number, number];
  /** Who hit the last Super Smash that hasn't been touched since. */
  smasher: Side | -1;
  winner: Seat | null;
}

/** One blob: x, y, vx, vy, what it holds, seconds of Big Blob, armed for a Super Smash, its speed and its size. */
export type BlobView = [number, number, number, number, number, number, 0 | 1, number, number];
export interface VolleyView {
  t: number;
  /** The newest move of mine in this picture, and how long it had been held (seconds). */
  k: [number, number];
  ph: Phase;
  left: number;
  b: [number, number, number, number];
  /** Mine, then theirs. */
  a: [BlobView, BlobView];
  /** [who serves, point number, touches, who touched last (-1 nobody), hits, on fire, beach]. 0 is me, 1 is them. */
  w: [number, number, number, number, number, 0 | 1, number];
  /** Points: mine, theirs. */
  s: [number, number];
  /** Who won the last point (-1 nobody yet), and was it a fourth touch? */
  p: [number, 0 | 1];
  stars: [number, number];
  /** In a question break: seconds gone, my answers and rights, their answers. Never their rights. */
  q: [number, number, number, number] | null;
}

/** What a device sends: a number that goes up, what it holds, and maybe a button: 1 Super Smash, 2 Big Blob. In a question
 *  break: 3 no more questions for me (there was no internet to fetch one), 4 I have closed my last answer. */
export type VolleyMove = [number, number] | [number, number, 1 | 2 | 3 | 4];

const next = (s: VolleyState) => {
  s.random = (Math.imul(s.random ^ (s.random >>> 15), 1 | s.random) + 0x6d2b79f5) >>> 0;
  return ((s.random ^ (s.random >>> 14)) >>> 0) / 4294967296;
};
const other = (s: Side): Side => (s === 0 ? 1 : 0);
/** Left and right swapped, for the seat that sees the court turned round. */
const turned = (bits: number) => (bits & 4) | (bits & LEFT ? RIGHT : 0) | (bits & RIGHT ? LEFT : 0);

function rivalSkill(s: VolleyState): number {
  if (s.setup.m === 'tour') return Math.max(GENTLEST, RIVALS[s.setup.n].skill - s.setup.e * EASE);
  return s.setup.m === 'king' ? kingSkill(s.w.score[0]) : STAND_IN;
}

function sitComputer(s: VolleyState, seat: Side, on: boolean) {
  s.brains[seat] = on ? newBrain(rivalSkill(s)) : null;
  s.w.blobs[seat].speed = on ? speedOf(rivalSkill(s)) : 1;
  hold(s.w.blobs[seat], 0);
}

export function usePower(s: VolleyState, seat: Side, power: number) {
  const b = s.w.blobs[seat];
  if (s.stars[seat] < 1 || s.pause || s.winner !== null) return;
  if (power === 1 && !b.smash) b.smash = true;
  else if (power === 2 && b.big <= 0) usesBig(b);
  else return;
  s.stars[seat]--;
}

/** The computer spends its stars: a Super Smash when the ball is coming to it, a Big Blob when it is behind. */
function computerPower(s: VolleyState, seat: Side, wasHits: number) {
  const { w } = s;
  if (s.stars[seat] < 1 || w.phase !== 'rally' || w.hits === wasHits || w.last === seat) return;
  if (next(s) < 0.22) usePower(s, seat, w.score[seat] + 1 < w.score[other(seat)] && next(s) < 0.5 ? 2 : 1);
}

function afterPoint(s: VolleyState) {
  const { w } = s;
  const [a, b] = w.score;
  if (s.to === 0) {
    if (b >= HEARTS) s.winner = 1;
  } else {
    const top = Math.max(a, b);
    if (top >= s.to && (Math.abs(a - b) >= 2 || top >= s.to + MOST_EXTRA)) s.winner = a > b ? 0 : 1;
  }
  if (s.winner !== null) return;
  if (s.setup.m === 'king' && w.won === 0) {
    w.beach = kingBeach(a);
    if (s.brains[1]) {
      s.brains[1].skill = kingSkill(a);
      w.blobs[1].speed = speedOf(kingSkill(a));
    }
  }
  if (a + b >= s.nextBreak) {
    s.nextBreak += BREAK_EVERY;
    s.after = 0;
    s.closed = [false, false];
    s.pause = newBreak([s.brains[0] ? COMPUTER_RIGHT : null, s.brains[1] ? COMPUTER_RIGHT : null]);
  } else serve(w, w.won === 1 ? 1 : 0);
}

function restTick(s: VolleyState, ms: number) {
  const p = s.pause as QuestionBreak;
  // Nobody waits for the computer: once the pupil has finished, its answers come at once.
  for (const seat of [0, 1] as const) {
    const c = p.computer[seat];
    if (c && p.answered[other(seat)] >= BREAK.each) c.at = Math.min(c.at, p.ms + 150);
  }
  if (!s.after) {
    if (!breakTick(p, ms, () => next(s))) return;
    // So the last answer can be read, the ball waits until both have closed it (READ_MS at most).
    for (const seat of [0, 1] as const) s.stars[seat] = Math.min(MOST_STARS, s.stars[seat] + breakWon(p, seat));
  }
  s.after += ms;
  if (s.after < READ_MS && !([0, 1] as const).every((seat) => s.closed[seat] || s.brains[seat])) return;
  s.pause = null;
  serve(s.w, s.w.won === 1 ? 1 : 0);
}

const whole = Math.round;
const fine = (n: number) => Math.round(n * 100) / 100;

export const rules: DuoRules<VolleyState> = {
  id: 'volley',
  tickMs: 50,
  maxMessage: 200,
  readPick: (raw): Look => readLook(raw),
  start({ seed, bots, setup: raw }) {
    const setup = readSetup(raw);
    const rival = setup.m === 'tour' ? RIVALS[setup.n] : null;
    const beach = rival ? rival.beach : setup.m === 'duo' ? setup.b : 0;
    const s: VolleyState = {
      setup, w: newWorld(beach, seed % 9000, seed % 2 === 0 ? 0 : 1, [1, rival?.size ?? 1]), acc: 0,
      to: setup.m === 'king' ? 0 : rival?.points ?? FRIEND_POINTS, brains: [null, null],
      stars: [START_STARS, rival ? rival.stars : START_STARS], heard: [[0, 0], [0, 0]], pause: null, after: 0, closed: [false, false], nextBreak: FIRST_BREAK, random: seed >>> 0,
      longest: 0, smashes: [0, 0], smasher: -1, winner: null,
    };
    for (const seat of [0, 1] as const) if (bots[seat]) sitComputer(s, seat, true);
    return s;
  },
  input(s, seat, raw) {
    if (!Array.isArray(raw) || s.brains[seat]) return;
    const [k, bits, power] = raw as unknown[];
    if (typeof k !== 'number' || !Number.isSafeInteger(k) || k <= s.heard[seat][0] || typeof bits !== 'number' || !Number.isInteger(bits) || bits < 0 || bits > 7) return;
    s.heard[seat] = [k, 0];
    hold(s.w.blobs[seat], seat === 1 ? turned(bits) : bits);
    if (power === 1 || power === 2) usePower(s, seat, power);
    if (power === 3 && s.pause) while (breakBoost(s.pause, seat, { id: '', right: false, quick: false }));
    if (power === 4 && s.pause && s.pause.answered[seat] >= BREAK.each) s.closed[seat] = true;
  },
  boost(s, seat, b) {
    if (s.pause && !s.after) breakBoost(s.pause, seat, b);
    // Answered just as the break ended: still worth a star.
    else if (b.right && s.winner === null) s.stars[seat] = Math.min(MOST_STARS, s.stars[seat] + 1);
  },
  computer(s, seat, on) {
    sitComputer(s, seat, on);
    if (s.pause) breakComputer(s.pause, seat, on ? COMPUTER_RIGHT : null);
  },
  tick(s, ms) {
    if (s.winner !== null) return;
    const { w } = s;
    if (s.pause) restTick(s, ms);
    s.acc += ms / 1000;
    while (s.acc >= STEP) {
      s.acc -= STEP;
      const hits = w.hits;
      const wasPlaying = w.phase === 'rally';
      for (const seat of [0, 1] as const) {
        s.heard[seat][1] += STEP;
        const brain = s.brains[seat];
        if (brain) hold(w.blobs[seat], think(w, seat, brain, STEP * 1000, () => next(s)));
      }
      step(w);
      if (w.hits !== hits) {
        s.longest = Math.max(s.longest, w.hits);
        s.smasher = w.fire ? (w.last as Side) : -1;
        for (const seat of [0, 1] as const) if (s.brains[seat]) computerPower(s, seat, hits);
      }
      if (wasPlaying && w.phase === 'point' && s.smasher === w.won && s.smasher !== -1) s.smashes[s.smasher]++;
      if (w.phase === 'rest' && !s.pause) {
        s.smasher = -1;
        afterPoint(s);
        if (s.winner !== null) return;
      }
    }
  },
  view(s, seat): VolleyView {
    const { w } = s;
    const me = seat;
    const them = other(me);
    const flip = me === 1;
    const X = (x: number) => whole(flip ? W - x : x);
    const V = (v: number) => whole(flip ? -v : v);
    const who = (side: Side | -1) => (side === -1 ? -1 : side === me ? 0 : 1);
    const blob = (side: Side): BlobView => {
      const b = w.blobs[side];
      return [X(b.x), whole(b.y), V(b.vx), whole(b.vy), flip ? turned(b.bits) : b.bits, fine(b.big), b.smash ? 1 : 0, fine(b.speed), b.size];
    };
    const q = s.pause;
    return {
      t: fine(w.t), k: [s.heard[me][0], fine(s.heard[me][1])], ph: w.phase, left: fine(w.left),
      b: [X(w.ball.x), whole(w.ball.y), V(w.ball.vx), whole(w.ball.vy)], a: [blob(me), blob(them)],
      w: [who(w.server), w.n, w.touches, who(w.last), w.hits, w.fire ? 1 : 0, w.beach],
      s: [w.score[me], w.score[them]], p: [who(w.won), w.fault ? 1 : 0], stars: [s.stars[me], s.stars[them]],
      q: q && [Math.floor(q.ms / 1000), q.answered[me], q.right[me], q.answered[them]],
    };
  },
  over(s) {
    if (s.winner === null) return null;
    const numbers = (seat: Side): DuoNumbers => ({ points: s.w.score[seat], smashes: s.smashes[seat] });
    const best = (seat: Side): DuoNumbers => ({ rally: s.longest, ...(s.winner === seat ? { margin: s.w.score[seat] - s.w.score[other(seat)] } : {}) });
    return { winner: s.winner, add: [numbers(0), numbers(1)], best: [best(0), best(1)] };
  },
};

export default rules;
