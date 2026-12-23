/**
 * Rumblewild's computer player (docs/RUMBLE-PLAN.md): it tries everything it could do next on a copy of the match, scores what
 * the board would look like, and does the best thing. A low skill misjudges the scores and sometimes stops early.
 */
import type { Seat } from '../duo/types';
import { CARDS, CREWS, K, type Aim } from './cards';
import { COLS, POWER_COST } from './config';
import { aimsOf, championOf, doBonk, doCard, doMove, doPower, movesOf, NEAR, roll, spotsFor, targetsOf, unitAt, type RumbleState, type Unit } from './duo';

type Act = { move?: [number, number]; bonk?: [number, number]; card?: [number, number, number]; power?: number };

function perform(s: RumbleState, seat: Seat, a: Act) {
  if (a.move) doMove(s, seat, ...a.move);
  if (a.bonk) doBonk(s, seat, ...a.bonk);
  if (a.card) doCard(s, seat, ...a.card);
  if (a.power !== undefined) doPower(s, seat, a.power);
}

/** A copy deep enough to try things on. */
const copy = (s: RumbleState): RumbleState => {
  const side = (n: Seat) => ({ ...s.sides[n], hand: [...s.sides[n].hand], deck: [...s.sides[n].deck] });
  return { ...s, units: s.units.map((x) => ({ ...x })), sides: [side(0), side(1)], log: [] };
};

const away = (a: number, b: number) => Math.max(Math.abs((a % COLS) - (b % COLS)), Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)));
const worth = (x: Unit) => {
  const c = CARDS[x.c];
  return 0.8 + x.power * 1.1 + Math.min(x.h, 12) * 0.75 + (x.k & K.guard ? 0.8 : 0) + (x.k & (K.reach | K.fly) ? 1 : 0) + (x.k & K.bubble ? 1.2 : 0) + (x.k & K.sweep ? 1 : 0)
    + (c.dawn || c.dusk ? 1.5 : 0) - (x.ice ? x.power * 0.6 : 0);
};

/** How good the board is for a side. */
export function score(s: RumbleState, seat: Seat): number {
  if (s.winner !== null) return s.winner === seat ? 1000 : -1000;
  const mine = championOf(s, seat);
  const theirs = championOf(s, seat === 0 ? 1 : 0);
  if (!mine || !theirs) return 0;
  let total = mine.h * 0.9 - theirs.h * 1.05 + s.sides[seat].hand.length * 1.1 + s.sides[seat].sparks * 0.1;
  let danger = 0;
  for (const x of s.units) {
    if (x.s === seat) {
      if (x.c !== -1) total += worth(x) - away(x.at, theirs.at) * (x.k & K.reach ? 0.05 : 0.22);
      // A spark stone or berries close by are worth a step.
      if (NEAR[x.at].some((n) => 'sbo'.includes(s.board[n]))) total += 0.12;
    } else {
      if (x.c !== -1) total -= worth(x);
      const reach = x.k & (K.reach | K.fly) ? 99 : x.k & K.swift ? 5 : 3;
      if (!x.ice && away(x.at, mine.at) <= reach) danger += x.power;
    }
  }
  total -= danger >= mine.h ? 12 : danger * 0.12;
  // The champion keeps out of the thick of it once it is hurt.
  total += away(mine.at, theirs.at) * (mine.h < 9 ? 0.25 : -0.05);
  return total;
}

/** Everything worth trying. */
function choices(s: RumbleState, seat: Seat): Act[] {
  const side = s.sides[seat];
  const out: Act[] = [];
  const on = (aim: Aim | undefined, from?: number) => (aim ? aimsOf(s, seat, aim, from).map((o) => o.u) : [0]);
  for (const x of s.units) {
    if (x.s !== seat) continue;
    for (const y of targetsOf(s, x)) out.push({ bonk: [x.u, y.u] });
    for (const to of movesOf(s, x)) {
      out.push({ move: [x.u, to] });
      if (!(x.k & K.reach)) for (const n of NEAR[to]) { const y = unitAt(s, n); if (y && y.s !== seat && targetsOf(s, x, to).includes(y)) out.push({ move: [x.u, to], bonk: [x.u, y.u] }); }
    }
  }
  side.hand.forEach((card, n) => {
    const c = CARDS[card];
    if (c.cost > side.sparks || side.hand.indexOf(card) !== n) return;
    if (c.kind === 'trick') for (const u of on(c.aim)) out.push({ card: [n, -1, u] });
    else for (const at of spotsFor(s, seat, card)) { const list = on(c.aim, at); for (const u of list.length ? list : [0]) out.push({ card: [n, at, u] }); }
  });
  if (side.power <= 0 && side.sparks >= POWER_COST) for (const u of on(CREWS[side.crew].power.aim)) out.push({ power: u });
  return out;
}

/** Does the best next thing. False: nothing worth doing, so the turn is over. */
export function botMove(s: RumbleState, skill: number): boolean {
  const seat = s.now;
  const now = score(s, seat);
  const wobble = (1 - skill) * 5;
  // A beginner sometimes just stops.
  if (s.sides[seat].turns > 1 && roll(s) < (1 - skill) * 0.16) return false;
  let best: Act | null = null;
  let top = now + 0.05;
  for (const a of choices(s, seat)) {
    const t = copy(s);
    perform(t, seat, a);
    const got = score(t, seat) + (roll(s) - 0.5) * wobble;
    if (got > top) { top = got; best = a; }
  }
  if (!best) return false;
  perform(s, seat, best);
  s.sides[seat].busy = true;
  return true;
}
