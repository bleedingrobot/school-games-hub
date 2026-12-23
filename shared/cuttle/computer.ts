/**
 * How the computer plays Cuttle Cove (docs/CUTTLE-PLAN.md): it tries every play on a copy of the table, thinks what the other side
 * could do back, and keeps the best. It never looks at a hand it couldn't see: it deals itself a likely one from the cards
 * it hasn't seen. A low `skill` often just does something.
 */
import type { Seat } from '../duo/types';
import { GOALS, KING, MOST_HAND, pointsOf, QUEEN, rankOf, EIGHT } from './config';
import { around, canSnip, copyTable, count, draw, drop, goalFor, lay, other, total, waysOf, winner, work, type Play, type Table, type TableSide } from './table';

type Random = () => number;
/** How much a card is worth keeping, by rank. */
const KEEP = [4, 5, 3, 3.2, 3.6, 3.5, 4, 3, 3.6, 4.5, 5, 4.5, 6];
export const least = (cards: readonly number[], n: number) => [...cards].sort((a, b) => KEEP[rankOf(a)] - KEEP[rankOf(b)] || a - b).slice(0, n);

function side(t: Table, s: TableSide): number {
  const goal = goalFor(t.goal, s);
  const p = total(s);
  const part = p / Math.max(1, goal);
  const kings = Math.min(4, count(s, KING));
  const wins = (c: number) => p + pointsOf(c) >= goal || (rankOf(c) === KING && t.on.includes(KING) && p >= GOALS[t.goal][Math.min(4, kings + 1)]);
  return 26 * part + 14 * Math.max(0, part - 0.45) + kings * 4 + count(s, QUEEN) * 4 + count(s, EIGHT) * 1.5 + s.hand.reduce((n, c) => n + 1.2 + KEEP[rankOf(c)] * 0.35, 0)
    + s.pts.reduce((n, x) => n + x.b * 1.5, 0) + (s.hand.some(wins) ? 8 : 0);
}
/** How good the table looks to a seat. */
export function look(t: Table, seat: Seat): number {
  const w = winner(t, seat);
  if (w !== null) return w === seat ? 1000 : -1000;
  return side(t, t.sides[seat]) - side(t, t.sides[other(seat)]);
}

/** Every play a seat has. `from`: only these cards (what a 7 turned up). */
export function playsFor(t: Table, seat: Seat, from: readonly number[] = t.sides[seat].hand): Play[] {
  const a = around(t, seat);
  return from.flatMap((c) => waysOf(a, c).flatMap((w): Play[] => (w.aims ? w.aims.map((x) => ({ c, as: w.as, x })) : [{ c, as: w.as }])));
}

/** The table after a play (null: draw a card), as if nobody snips it. */
function after(from: Table, seat: Seat, p: Play | null, deeper = true): Table {
  const t = copyTable(from);
  if (!p) {
    draw(t, seat);
    return t;
  }
  const hand = t.sides[seat].hand;
  const at = hand.indexOf(p.c);
  if (at >= 0) hand.splice(at, 1);
  if (p.as !== 't') {
    lay(t, seat, p);
    return t;
  }
  const still = work(t, seat, p);
  const them = other(seat);
  if (still === 'drop') drop(t, them, least(t.sides[them].hand, 2));
  if (still === 'seven' && deeper) {
    const two = t.deck.splice(-2);
    let best: Table | null = null;
    for (const play of playsFor(t, seat, two)) {
      const next = copyTable(t);
      next.deck.push(...two.filter((c) => c !== play.c));
      const done = after(next, seat, play, false);
      if (!best || look(done, seat) > look(best, seat)) best = done;
    }
    return best ?? t;
  }
  return t;
}

/** The table as this seat believes it: the other hand (unless it can see it) and the pack are dealt again from the unseen cards. */
function guess(from: Table, seat: Seat, sees: boolean, random: Random): Table {
  const t = copyTable(from);
  const them = t.sides[other(seat)];
  const pool = sees ? t.deck : [...them.hand, ...t.deck];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (!sees) {
    them.hand = pool.splice(0, them.hand.length);
    t.deck = pool;
  }
  return t;
}
/** The worst the other side can do to this table in one turn, as this seat sees it. */
function answered(t: Table, seat: Seat): number {
  const them = other(seat);
  const now = look(t, seat);
  if (Math.abs(now) > 900) return now;
  let worst = look(after(t, them, null), seat);
  for (const p of playsFor(t, them)) worst = Math.min(worst, look(after(t, them, p), seat));
  return worst;
}

/** The computer's play (null: draw a card, or pass). `from`: what a 7 turned up. */
export function choose(t: Table, seat: Seat, skill: number, sees: boolean, random: Random, from?: readonly number[]): Play | null {
  const plays = playsFor(t, seat, from);
  const canDraw = !from && (t.deck.length === 0 || t.sides[seat].hand.length < MOST_HAND);
  if (!plays.length) return null;
  // A beginner: puts points down, or takes a card, without much thought.
  if (random() > 0.35 + skill * 0.65) {
    const plain = plays.filter((p) => p.as === 'p' || p.as === 'h');
    if (canDraw && random() < 0.4) return null;
    const some = plain.length && random() < 0.7 ? plain : plays;
    return some[Math.floor(random() * some.length)];
  }
  const all: (Play | null)[] = canDraw ? [...plays, null] : plays;
  const scores = all.map(() => 0);
  const deals = skill >= 0.8 ? 3 : skill >= 0.5 ? 2 : 1;
  for (let n = 0; n < deals; n++) {
    const g = guess(t, seat, sees, random);
    all.forEach((p, i) => {
      const next = after(g, seat, p);
      scores[i] += (skill >= 0.4 ? answered(next, seat) : look(next, seat)) / deals;
    });
  }
  const wobble = (1 - skill) * 9;
  let best = 0;
  let top = -Infinity;
  all.forEach((_, i) => {
    const s = scores[i] + (random() - 0.5) * wobble;
    if (s > top) [best, top] = [i, s];
  });
  return all[best];
}

/** Whether to snip the trick `p` that the other side has just played. */
export function snips(t: Table, seat: Seat, p: Play, skill: number, random: Random): boolean {
  if (!canSnip(t, seat) || random() > 0.3 + skill * 0.7) return false;
  const hurt = look(t, seat) - look(after(t, other(seat), p), seat);
  return hurt > 6 + (1 - skill) * 6 * random();
}
