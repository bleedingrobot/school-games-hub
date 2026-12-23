/**
 * Cuttle Cove's card table (docs/CUTTLE-PLAN.md): the rules of Cuttle as plain functions, with no clock and no screen. duo.ts runs a
 * match on it, computer.ts thinks on it and the page asks it what a card may do.
 *
 * The rules are Cuttle's, a card game for an ordinary pack, as written in github.com/cuttle-cards/cuttle by Ryan Emberling (MIT,
 * LICENSE beside this file). Bubbles, and playing with some powers left out while learning, are ours.
 */
import type { Seat } from '../duo/types';
import { ACE, EIGHT, FIVE, FOUR, GOALS, JACK, KING, MOST_HAND, NINE, pointsOf, QUEEN, rankOf, SEVEN, SIX, suitOf, TEN, THREE, TRICKS, TWO } from './config';

/** A card on the table: the jacks stacked on it (the last one is on top), and 1 if it is in a bubble. */
export interface Spot { c: number; j: number[]; b: 0 | 1 }
export interface TableSide {
  hand: number[];
  /** Number cards played for points (stolen ones too: they lie with whoever has them now). */
  pts: Spot[];
  /** Kings, queens and eights with glasses on. */
  help: Spot[];
}
export interface Table {
  sides: [TableSide, TableSide];
  /** The top is the end. */
  deck: number[];
  scrap: number[];
  goal: 21 | 28;
  /** Ranks whose power is on. The rest are only ever points. */
  on: readonly number[];
}

/**
 * What a card does: `p` points, `s` scuttle the card x, `h` a helper (a jack steals x), `t` a trick (x: the card aimed at, the one
 * fished out with a 3, or the one thrown away for a 5), `x` thrown away (only when a 7 turns up nothing that can be played).
 */
export interface Play { c: number; as: 'p' | 's' | 'h' | 't' | 'x'; x?: number }

export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);
export const count = (side: Pick<TableSide, 'help'>, rank: number) => side.help.reduce((n, s) => n + (rankOf(s.c) === rank ? 1 : 0), 0);
export const total = (side: Pick<TableSide, 'pts'>) => side.pts.reduce((n, s) => n + pointsOf(s.c), 0);
export const goalFor = (goal: 21 | 28, side: Pick<TableSide, 'help'>) => GOALS[goal][Math.min(4, count(side, KING))];
/** Who has enough points (whoever just moved is looked at first). */
export function winner(t: Table, first: Seat): Seat | null {
  for (const seat of [first, other(first)]) if (total(t.sides[seat]) >= goalFor(t.goal, t.sides[seat])) return seat;
  return null;
}

/** A bigger number, or the same number in a stronger suit. */
export const beats = (a: number, b: number) => pointsOf(a) > pointsOf(b) || (pointsOf(a) === pointsOf(b) && suitOf(a) > suitOf(b));

type Seen = Pick<TableSide, 'pts' | 'help'>;
/** What `card`, played this way, can be aimed at on the other side: card numbers (a stolen card's top jack for a 2 or a 9). */
export function targets(them: Seen, card: number, as: 's' | 'h' | 't'): number[] {
  if (as === 's') return them.pts.filter((s) => beats(card, s.c)).map((s) => s.c);
  const rank = rankOf(card);
  const queens = them.help.filter((s) => rankOf(s.c) === QUEEN);
  // A queen guards every card but herself; two guard each other.
  const open = (c: number) => queens.length === 0 || (queens.length === 1 && queens[0].c === c);
  const top = (s: Spot) => s.j[s.j.length - 1];
  const all = as === 'h' ? (rank === JACK ? them.pts.map((s) => s.c) : [])
    : rank === TWO ? [...them.help.map((s) => s.c), ...them.pts.filter((s) => s.j.length).map(top)]
      : rank === NINE ? [...them.help.map((s) => s.c), ...them.pts.map((s) => (s.j.length ? top(s) : s.c))] : [];
  return all.filter(open);
}

/** What a player can see that matters to what a card may do. */
export interface Around { them: Seen; hand: readonly number[]; scrap: readonly number[]; deck: number; on: readonly number[] }
export const around = (t: Table, seat: Seat): Around => ({ them: t.sides[other(seat)], hand: t.sides[seat].hand, scrap: t.scrap, deck: t.deck.length, on: t.on });

export interface Way { as: Play['as']; /** Something must be picked: one of these. */ aims: number[] | null }
/** Every way a card can be played now. */
export function waysOf(a: Around, card: number): Way[] {
  const rank = rankOf(card);
  const out: Way[] = [];
  if (rank <= TEN) {
    out.push({ as: 'p', aims: null });
    const s = targets(a.them, card, 's');
    if (s.length) out.push({ as: 's', aims: s });
  }
  if (!a.on.includes(rank)) return out;
  if (rank === EIGHT || rank === QUEEN || rank === KING) out.push({ as: 'h', aims: null });
  else if (rank === JACK) {
    const s = targets(a.them, card, 'h');
    if (s.length) out.push({ as: 'h', aims: s });
  } else if (TRICKS.includes(rank)) {
    const rest = a.hand.filter((c) => c !== card);
    if (rank === TWO || rank === NINE) {
      const s = targets(a.them, card, 't');
      if (s.length) out.push({ as: 't', aims: s });
    } else if (rank === THREE) {
      if (a.scrap.length) out.push({ as: 't', aims: [...a.scrap] });
    } else if (rank === FIVE) {
      if (a.deck) out.push({ as: 't', aims: rest.length ? rest : null });
    } else if (rank !== SEVEN || a.deck) out.push({ as: 't', aims: null });
  }
  return out;
}
export const allowed = (a: Around, p: Play): boolean => {
  const way = waysOf(a, p.c).find((w) => w.as === p.as);
  return !!way && (way.aims ? p.x !== undefined && way.aims.includes(p.x) : p.x === undefined);
};
/** Whether a trick just played by the other side could be snipped by this seat. */
export const canSnip = (t: Table, seat: Seat) => t.on.includes(TWO) && t.sides[seat].hand.some((c) => rankOf(c) === TWO) && count(t.sides[other(seat)], QUEEN) === 0;

// ---- Doing it ----

/** Something for the page to show: a card kept by its bubble. */
type Saved = (c: number) => void;
const pop = (s: Spot, saved?: Saved) => {
  if (!s.b) return false;
  s.b = 0;
  saved?.(s.c);
  return true;
};
export function draw(t: Table, seat: Seat, n = 1): number {
  const hand = t.sides[seat].hand;
  let got = 0;
  for (; got < n && hand.length < MOST_HAND && t.deck.length; got++) hand.push(t.deck.pop() as number);
  return got;
}
const move = <T,>(from: T[], to: T[], item: T) => {
  from.splice(from.indexOf(item), 1);
  to.push(item);
};
/** Points, a scuttle, a helper or a card thrown away. The card has already left the hand. */
export function lay(t: Table, seat: Seat, p: Play, saved?: Saved) {
  const me = t.sides[seat];
  const them = t.sides[other(seat)];
  if (p.as === 'p') me.pts.push({ c: p.c, j: [], b: 0 });
  else if (p.as === 'x') t.scrap.push(p.c);
  else if (p.as === 's') {
    const s = them.pts.find((x) => x.c === p.x) as Spot;
    t.scrap.push(p.c);
    if (pop(s, saved)) return;
    them.pts.splice(them.pts.indexOf(s), 1);
    t.scrap.push(...s.j, s.c);
  } else if (rankOf(p.c) === JACK) {
    const s = them.pts.find((x) => x.c === p.x) as Spot;
    if (pop(s, saved)) {
      t.scrap.push(p.c);
      return;
    }
    s.j.push(p.c);
    move(them.pts, me.pts, s);
  } else me.help.push({ c: p.c, j: [], b: 0 });
}

/** Takes one card off the other side (a helper, a top jack, or for a 9 a number card) and says where it goes. */
function take(t: Table, seat: Seat, x: number, to: number[], saved?: Saved) {
  const them = t.sides[other(seat)];
  const help = them.help.find((s) => s.c === x);
  const s = help ?? them.pts.find((y) => y.c === x || y.j[y.j.length - 1] === x);
  if (!s || pop(s, saved)) return;
  if (help) them.help.splice(them.help.indexOf(help), 1);
  else if (s.j.length) {
    s.j.pop();
    move(them.pts, t.sides[seat].pts, s);
  } else them.pts.splice(them.pts.indexOf(s), 1);
  to.push(x);
}

/** A trick works. The card has already left the hand, and goes to the used pile at the end. A 4 and a 7 still need a choice: 'drop' or 'seven'. */
export function work(t: Table, seat: Seat, p: Play, saved?: Saved): 'drop' | 'seven' | null {
  const rank = rankOf(p.c);
  let still: 'drop' | 'seven' | null = null;
  if (rank === ACE) {
    for (const side of t.sides) {
      side.pts = side.pts.filter((s) => {
        if (pop(s, saved)) return true;
        t.scrap.push(...s.j, s.c);
        return false;
      });
    }
  } else if (rank === SIX) {
    const home: [Spot, Seat][] = [];
    for (const at of [0, 1] as const) {
      const side = t.sides[at];
      side.help = side.help.filter((s) => {
        if (pop(s, saved)) return true;
        t.scrap.push(s.c);
        return false;
      });
      for (const s of side.pts) {
        if (!s.j.length || pop(s, saved)) continue;
        if (s.j.length % 2) home.push([s, at]);
        t.scrap.push(...s.j);
        s.j = [];
      }
    }
    for (const [s, at] of home) move(t.sides[at].pts, t.sides[other(at)].pts, s);
  } else if (rank === TWO) take(t, seat, p.x as number, t.scrap, saved);
  else if (rank === NINE) take(t, seat, p.x as number, t.deck, saved);
  else if (rank === THREE) {
    const at = t.scrap.indexOf(p.x as number);
    if (at >= 0) t.sides[seat].hand.push(...t.scrap.splice(at, 1));
  } else if (rank === FIVE) {
    const hand = t.sides[seat].hand;
    const at = p.x === undefined ? -1 : hand.indexOf(p.x);
    if (at >= 0) t.scrap.push(...hand.splice(at, 1));
    draw(t, seat, 3);
  } else if (rank === FOUR) still = 'drop';
  else if (rank === SEVEN) still = 'seven';
  t.scrap.push(p.c);
  return still;
}
export function drop(t: Table, seat: Seat, cards: readonly number[]) {
  for (const c of cards) move(t.sides[seat].hand, t.scrap, c);
}

export const spotOf = (t: Table, seat: Seat, c: number) => t.sides[seat].pts.find((s) => s.c === c) ?? t.sides[seat].help.find((s) => s.c === c);
const spots = (list: Spot[]) => list.map((s): Spot => ({ c: s.c, j: s.j.slice(), b: s.b }));
export const copyTable = (t: Table): Table => ({
  sides: [0, 1].map((i) => ({ hand: t.sides[i].hand.slice(), pts: spots(t.sides[i].pts), help: spots(t.sides[i].help) })) as [TableSide, TableSide],
  deck: t.deck.slice(), scrap: t.scrap.slice(), goal: t.goal, on: t.on,
});
