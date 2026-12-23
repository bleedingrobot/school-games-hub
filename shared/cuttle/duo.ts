/**
 * Cuttle Cove's match for two (docs/CUTTLE-PLAN.md), run by the live room, by the page against the computer and by the tests. table.ts has
 * the rules of the cards; here are turns, the pause in which a trick can be snipped, question breaks, pearls and the clock.
 *
 * Before the first turn and after every fourth turn each comes a question break for both at once; right answers win pearls,
 * which buy an extra card, a peek or a bubble.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type BreakRules, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import { choose, least, playsFor, snips } from './computer';
import {
  ALL_RANKS, ANSWER_MS, BACKS, diveAt, DROP_MS, EIGHT, FIRST_HAND, HELP, JACK, MOST_HAND, MOST_HELP, MOST_PEARLS, POWERS, powersAt, rankOf, REST_MS, RIVALS,
  ROUNDS_A_BREAK, SEAS, SOLO_BREAK_MS, STAND_IN, TABLES, THINK_MS, TRICK_MS, TURN_MS, TWO,
} from './config';
import { allowed, around, canSnip, count, draw, drop, goalFor, lay, other, spotOf, total, winner, work, type Play, type Spot, type Table } from './table';

/**
 * What happened, for the page to show: [number, what, who, card, other card]. What: d drew, e drew an extra one, n passed,
 * p points, s scuttled b with a, h a helper (a jack stole b), t played a trick (at b), c snipped it with a, f it fizzled, w it worked,
 * b a bubble saved a, v a 7 turned up a and b, g had to throw away a and b, x threw a away, k won a pearls, u put a bubble on a, o peeked.
 */
export type Happened = [n: number, what: string, who: number, a?: number, b?: number];

export type Phase = 'break' | 'turn' | 'trick' | 'seven' | 'drop' | 'rest' | 'over';
export interface CuttleState {
  sea: number;
  solo: boolean;
  phase: Phase;
  ms: number;
  /** Turns begun, and whose this is. */
  turn: number;
  who: Seat;
  first: Seat;
  /** Goes up with every move, so one lost on bad wifi is never made twice. */
  n: number;
  t: Table;
  pearls: [number, number];
  /** This turn: an extra card taken, a peek bought. */
  extra: boolean;
  peek: boolean;
  /** A trick waiting to work: who may snip it (null: nobody can), and the 2s played on it so far. */
  trick: { seat: Seat; play: Play; twos: number[]; ask: Seat | null } | null;
  /** What a 7 turned up. */
  seven: number[] | null;
  /** Passes in a row, with no pack left. */
  passes: number;
  bots: [{ skill: number; good: number } | null, { skill: number; good: number } | null];
  think: number;
  pause: QuestionBreak | null;
  happened: Happened[];
  nextN: number;
  winner: Seat | 'draw' | null;
  random: number;
  scuttled: [number, number];
  stolen: [number, number];
}

/** A card on the table as the page gets it: the card, its jacks, in a bubble. */
export type SpotView = [c: number, j: number[], b: 0 | 1];
export interface SideView { pts: SpotView[]; help: SpotView[]; n: number; pearls: number; sum: number; goal: number }
export interface CuttleView {
  p: Phase;
  sea: number;
  t: number;
  n: number;
  /** I have something to do: my turn, a 7's cards, a trick I can snip, cards to throw away. */
  mine: boolean;
  /** Whose turn it is. */
  turn: 'me' | 'them';
  s: number | null;
  me: SideView & { hand: number[] };
  /** Their cards too, when I can see them. */
  them: SideView & { hand: number[] | null };
  deck: number;
  scrap: number[];
  on: readonly number[];
  trick: { mine: boolean; play: Play; twos: number[] } | null;
  seven: number[] | null;
  extra: boolean;
  peek: boolean;
  q: { mine: number; theirs: number } | null;
  ev: Happened[];
  won: 'me' | 'them' | 'draw' | null;
}

export type Setup =
  | { kind: 'rival'; rival: number; help: number }
  | { kind: 'dive'; dive: number; pearls: number }
  /** `easy`: numbers, jacks, queens and kings only. */
  | { kind: 'friend'; easy: boolean };

const whole = (v: unknown, low: number, high: number, otherwise: number) =>
  (typeof v === 'number' && Number.isInteger(v) && v >= low && v <= high ? v : otherwise);
/** What the match is about, made safe: it came from a device. */
export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.kind === 'rival') return { kind: 'rival', rival: whole(r.rival, 0, RIVALS.length - 1, 0), help: whole(r.help, 0, MOST_HELP, 0) };
  if (r.kind === 'dive') return { kind: 'dive', dive: whole(r.dive, 1, 9999, 1), pearls: whole(r.pearls, 0, MOST_PEARLS, 0) };
  return { kind: 'friend', easy: r.easy === true };
}
export const EASY_RANKS: readonly number[] = ALL_RANKS.filter((k) => k >= JACK);

const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const say = (s: CuttleState, what: string, who: Seat, a?: number, b?: number) => {
  const e: Happened = [s.nextN++, what, who];
  if (a !== undefined) e.push(a);
  if (b !== undefined) e.push(b);
  s.happened.push(e);
  if (s.happened.length > 10) s.happened.shift();
};

const breakRules = (s: CuttleState): BreakRules => (s.solo ? { ...BREAK, ms: SOLO_BREAK_MS, longestMs: SOLO_BREAK_MS } : BREAK);
function startBreak(s: CuttleState) {
  s.phase = 'break';
  s.pause = newBreak([s.bots[0]?.good ?? null, s.bots[1]?.good ?? null]);
}
function startTurn(s: CuttleState) {
  s.phase = 'turn';
  s.ms = TURN_MS;
  s.turn++;
  s.n++;
  s.who = s.turn % 2 === 1 ? s.first : other(s.first);
  s.extra = false;
  s.peek = false;
  s.think = THINK_MS;
}
/** A move is done: somebody has won, or the turn passes on. */
function done(s: CuttleState) {
  s.trick = null;
  s.seven = null;
  s.n++;
  const w = winner(s.t, s.who);
  if (w !== null || s.passes >= 3) {
    s.winner = w ?? 'draw';
    s.phase = 'over';
    return;
  }
  s.phase = 'rest';
  s.ms = REST_MS;
}

/** Waits to see whether the other side snips what was just played. */
function ask(s: CuttleState) {
  const trick = s.trick as NonNullable<CuttleState['trick']>;
  const last = trick.twos.length % 2 ? other(trick.seat) : trick.seat;
  trick.ask = canSnip(s.t, other(last)) ? other(last) : null;
  s.phase = 'trick';
  s.ms = trick.ask !== null && !s.bots[trick.ask] ? ANSWER_MS : TRICK_MS;
  s.n++;
}
function settle(s: CuttleState) {
  const { seat, play, twos } = s.trick as NonNullable<CuttleState['trick']>;
  s.trick = null;
  if (twos.length % 2) {
    s.t.scrap.push(play.c, ...twos);
    say(s, 'f', seat, play.c);
    return done(s);
  }
  s.t.scrap.push(...twos);
  say(s, 'w', seat, play.c, play.x);
  const still = work(s.t, seat, play, (c) => say(s, 'b', seat, c));
  if (still === 'drop') {
    const them = other(seat);
    const hand = s.t.sides[them].hand;
    if (hand.length > 2) {
      s.phase = 'drop';
      s.ms = s.bots[them] ? THINK_MS : DROP_MS;
      s.n++;
      return;
    }
    if (hand.length) say(s, 'g', them, ...hand as [number, number?]);
    drop(s.t, them, [...hand]);
  } else if (still === 'seven') {
    s.seven = s.t.deck.splice(-2).reverse();
    if (s.seven.length) {
      say(s, 'v', seat, ...s.seven as [number, number?]);
      s.phase = 'seven';
      s.ms = TURN_MS;
      s.think = THINK_MS + 700;
      s.n++;
      return;
    }
  }
  done(s);
}

/** Plays a card for whoever's turn it is, from the hand or from what a 7 turned up. False if it isn't allowed. */
function play(s: CuttleState, seat: Seat, p: Play): boolean {
  if (s.who !== seat || (s.phase !== 'turn' && s.phase !== 'seven')) return false;
  const from = s.phase === 'seven' ? s.seven as number[] : s.t.sides[seat].hand;
  if (!from.includes(p.c)) return false;
  if (p.as === 'x' ? s.phase !== 'seven' || playsFor(s.t, seat, from).length > 0 : !allowed(around(s.t, seat), p)) return false;
  from.splice(from.indexOf(p.c), 1);
  // The card a 7 didn't use goes back on top.
  if (s.phase === 'seven') s.t.deck.push(...from);
  s.passes = 0;
  if (p.as === 't') {
    s.seven = null;
    say(s, 't', seat, p.c, p.x);
    s.trick = { seat, play: p, twos: [], ask: null };
    ask(s);
    return true;
  }
  say(s, p.as, seat, p.c, p.x);
  if (p.as === 's') s.scuttled[seat]++;
  if (p.as === 'h' && p.x !== undefined) s.stolen[seat]++;
  lay(s.t, seat, p, (c) => say(s, 'b', seat, c));
  done(s);
  return true;
}
function takeCard(s: CuttleState, seat: Seat): boolean {
  if (s.phase !== 'turn' || s.who !== seat) return false;
  if (!s.t.deck.length) {
    s.passes++;
    say(s, 'n', seat);
  } else {
    if (!draw(s.t, seat)) return false;
    s.passes = 0;
    say(s, 'd', seat);
  }
  done(s);
  return true;
}
function snip(s: CuttleState, seat: Seat, two: number): boolean {
  const trick = s.trick;
  if (s.phase !== 'trick' || !trick || trick.ask !== seat) return false;
  const hand = s.t.sides[seat].hand;
  if (rankOf(two) !== TWO || !hand.includes(two)) return false;
  hand.splice(hand.indexOf(two), 1);
  trick.twos.push(two);
  say(s, 'c', seat, two, trick.play.c);
  ask(s);
  return true;
}
function throwAway(s: CuttleState, seat: Seat, cards: number[]): boolean {
  const hand = s.t.sides[seat].hand;
  if (s.phase !== 'drop' || seat !== other(s.who) || cards.length !== 2 || cards[0] === cards[1] || !cards.every((c) => hand.includes(c))) return false;
  say(s, 'g', seat, cards[0], cards[1]);
  drop(s.t, seat, cards);
  done(s);
  return true;
}
/** Pearls: an extra card, a peek, or a bubble on the card x. */
function power(s: CuttleState, seat: Seat, what: unknown, x: unknown): boolean {
  if (s.phase !== 'turn' || s.who !== seat) return false;
  if (what === 'extra' && !s.extra && s.pearls[seat] >= POWERS.extra.cost && s.t.deck.length && s.t.sides[seat].hand.length < MOST_HAND) {
    s.pearls[seat] -= POWERS.extra.cost;
    s.extra = true;
    draw(s.t, seat);
    say(s, 'e', seat);
  } else if (what === 'peek' && !sees(s, seat) && s.pearls[seat] >= POWERS.peek.cost) {
    s.pearls[seat] -= POWERS.peek.cost;
    s.peek = true;
    say(s, 'o', seat);
  } else if (what === 'bubble' && s.pearls[seat] >= POWERS.bubble.cost && typeof x === 'number') {
    const spot = spotOf(s.t, seat, x);
    if (!spot || spot.b) return false;
    s.pearls[seat] -= POWERS.bubble.cost;
    spot.b = 1;
    say(s, 'u', seat, x);
  } else return false;
  s.n++;
  return true;
}
const sees = (s: CuttleState, seat: Seat) => SEAS[s.sea].open || (s.peek && s.who === seat) || (s.t.on.includes(EIGHT) && count(s.t.sides[seat], EIGHT) > 0);

function computerTurn(s: CuttleState, seat: Seat, bot: { skill: number }) {
  const random = () => next(s);
  if (s.phase === 'turn') {
    const me = s.t.sides[seat];
    const keen = 0.25 + bot.skill * 0.55;
    const best = [...me.pts].filter((x) => !x.b).sort((a, b) => rankOf(b.c) - rankOf(a.c))[0];
    if (best && rankOf(best.c) >= 6 && next(s) < keen * 0.7 && power(s, seat, 'bubble', best.c)) return;
    if (me.hand.length < 6 && next(s) < keen && power(s, seat, 'extra', null)) return;
  }
  const from = s.phase === 'seven' ? s.seven as number[] : undefined;
  const p = choose(s.t, seat, bot.skill, sees(s, seat), random, from);
  if (p ? play(s, seat, p) : from ? play(s, seat, { c: least(from, 1)[0], as: 'x' }) : takeCard(s, seat)) return;
  // Never stuck: a full hand and nothing chosen.
  play(s, seat, playsFor(s.t, seat, from)[0]);
}
/** A friend ran out of time: they take a card, or the first thing they can do. */
function outOfTime(s: CuttleState) {
  const from = s.phase === 'seven' ? s.seven as number[] : undefined;
  if (!from && takeCard(s, s.who)) return;
  const p = playsFor(s.t, s.who, from)[0];
  play(s, s.who, p ?? { c: (from as number[])[0], as: 'x' });
}

const isCard = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 52;

export const cuttle: DuoRules<CuttleState> = {
  id: 'cuttle',
  tickMs: 100,
  /** How my cards look to my friend: two small numbers. */
  readPick: (raw) => {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return { back: whole(r.back, 0, BACKS.length - 1, 0), table: whole(r.table, 0, TABLES.length - 1, 0) };
  },
  start({ seed, bots, setup: raw }) {
    const setup = readSetup(raw);
    const rival = setup.kind === 'rival' ? RIVALS[setup.rival] : null;
    const dive = setup.kind === 'dive' ? diveAt(setup.dive) : null;
    const help = setup.kind === 'rival' ? setup.help : 0;
    const sea = rival?.sea ?? dive?.sea ?? 2;
    const on = setup.kind === 'rival' ? powersAt(setup.rival) : setup.kind === 'friend' && setup.easy ? EASY_RANKS : ALL_RANKS;
    const them = rival ?? dive;
    const s: CuttleState = {
      sea, solo: bots[0] || bots[1], phase: 'break', ms: 0, turn: 0, who: 0, first: 0, n: 0,
      t: { sides: [{ hand: [], pts: [], help: [] }, { hand: [], pts: [], help: [] }], deck: [], scrap: [], goal: SEAS[sea].goal, on },
      pearls: [Math.min(MOST_PEARLS, SEAS[sea].pearls + help * HELP.pearls + (setup.kind === 'dive' ? setup.pearls : 0)), SEAS[sea].pearls],
      extra: false, peek: false, trick: null, seven: null, passes: 0,
      bots: [bots[0] ? { ...STAND_IN } : null, bots[1] ? { skill: Math.max(0, (them?.skill ?? STAND_IN.skill) * (1 - help * HELP.skill)), good: them?.good ?? STAND_IN.good } : null],
      think: THINK_MS, pause: null, happened: [], nextN: 1, winner: null, random: seed >>> 0, scuttled: [0, 0], stolen: [0, 0],
    };
    // A pupil goes first against the computer; friends toss for it.
    s.first = setup.kind === 'friend' && next(s) < 0.5 ? 1 : 0;
    // Jacks, queens and kings a learner hasn't met stay in the box.
    const deck = Array.from({ length: 52 }, (_, c) => c).filter((c) => rankOf(c) < JACK || on.includes(rankOf(c)));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(next(s) * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    s.t.deck = deck;
    draw(s.t, s.first, FIRST_HAND[0]);
    draw(s.t, other(s.first), FIRST_HAND[1]);
    draw(s.t, 1, rival?.head ?? dive?.head ?? 0);
    startBreak(s);
    return s;
  },
  /**
   * What a device sends, all but the first with the move number `n`:
   *   {skip: 1}               no question could be fetched: it counts as answered
   *   {n, d: 1}               take a card (or pass, with no pack left)
   *   {n, c, as, x?}          play a card (table.ts, Play)
   *   {n, two: card} {n, ok: 1}   snip their trick, or let it be
   *   {n, g: [card, card]}    throw these away
   *   {n, u: 'extra' | 'peek' | 'bubble', x?}   a power, please
   */
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object') return;
    const m = raw as Record<string, unknown>;
    if (m.skip === 1) {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (m.n !== s.n || s.bots[seat]) return;
    if (m.d === 1) takeCard(s, seat);
    else if (isCard(m.two)) snip(s, seat, m.two);
    else if (m.ok === 1) {
      if (s.phase === 'trick' && s.trick?.ask === seat) settle(s);
    } else if (Array.isArray(m.g)) {
      if (m.g.every(isCard)) throwAway(s, seat, m.g);
    } else if ('u' in m) power(s, seat, m.u, m.x);
    else if (isCard(m.c) && (m.as === 'p' || m.as === 's' || m.as === 'h' || m.as === 't' || m.as === 'x')) {
      play(s, seat, isCard(m.x) ? { c: m.c, as: m.as, x: m.x } : { c: m.c, as: m.as });
    }
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    s.bots[seat] = on ? { ...STAND_IN } : null;
    s.think = THINK_MS;
    if (s.pause) breakComputer(s.pause, seat, on ? STAND_IN.good : null);
    // Whoever has the seat now gets their own time to answer.
    if ((s.phase === 'trick' && s.trick?.ask === seat) || (s.phase === 'drop' && other(s.who) === seat)) s.ms = on ? THINK_MS : s.phase === 'drop' ? DROP_MS : ANSWER_MS;
  },
  tick(s, ms) {
    if (s.phase === 'over') return;
    if (s.phase === 'break' && s.pause) {
      const rules = breakRules(s);
      // Nobody waits for a computer: once the pupil has finished, its answers come at once.
      for (const seat of [0, 1] as const) {
        const c = s.pause.computer[seat];
        if (c && !s.pause.computer[other(seat)] && s.pause.answered[other(seat)] >= rules.each) c.at = Math.min(c.at, s.pause.ms + 250);
      }
      if (!breakTick(s.pause, ms, () => next(s), rules)) return;
      for (const seat of [0, 1] as const) {
        const won = breakWon(s.pause, seat, rules);
        s.pearls[seat] = Math.min(MOST_PEARLS, s.pearls[seat] + won);
        if (won) say(s, 'k', seat, won);
      }
      s.pause = null;
      startTurn(s);
      return;
    }
    if (s.phase === 'rest') {
      s.ms -= ms;
      if (s.ms > 0) return;
      if (s.turn % (ROUNDS_A_BREAK * 2) === 0) startBreak(s);
      else startTurn(s);
      return;
    }
    if (s.phase === 'trick' && s.trick) {
      const { ask: asked, play: p, twos, seat } = s.trick;
      const bot = asked === null ? null : s.bots[asked];
      // No clock for a pupil against the computer.
      if (asked !== null && !bot && s.solo) return;
      s.ms -= ms;
      if (s.ms > 0) return;
      if (bot && asked !== null) {
        const two = s.t.sides[asked].hand.find((c) => rankOf(c) === TWO) as number;
        // Its own trick was snipped: snip back if the trick was worth it.
        const back = asked === seat;
        if (twos.length < 3 && (back ? next(s) < bot.skill * 0.7 : snips(s.t, asked, p, bot.skill, () => next(s)))) {
          snip(s, asked, two);
          return;
        }
      }
      settle(s);
      return;
    }
    const seat = s.phase === 'drop' ? other(s.who) : s.who;
    const bot = s.bots[seat];
    if (s.phase === 'drop') {
      if (!bot && s.solo) return;
      s.ms -= ms;
      if (s.ms <= 0) throwAway(s, seat, least(s.t.sides[seat].hand, 2));
      return;
    }
    if (bot) {
      s.think -= ms;
      if (s.think > 0) return;
      s.think = THINK_MS;
      computerTurn(s, seat, bot);
      return;
    }
    if (s.solo) return;
    s.ms -= ms;
    if (s.ms <= 0) outOfTime(s);
  },
  view(s, seat): CuttleView {
    const them = other(seat);
    const spot = (x: Spot): SpotView => [x.c, x.j, x.b];
    const side = (at: Seat): SideView => {
      const x = s.t.sides[at];
      return { pts: x.pts.map(spot), help: x.help.map(spot), n: x.hand.length, pearls: s.pearls[at], sum: total(x), goal: goalFor(s.t.goal, x) };
    };
    const mine = ((s.phase === 'turn' || s.phase === 'seven') && s.who === seat) || (s.phase === 'trick' && s.trick?.ask === seat) || (s.phase === 'drop' && s.who === them);
    return {
      p: s.phase, sea: s.sea, t: s.turn, n: s.n, mine, turn: s.who === seat ? 'me' : 'them',
      s: s.solo || !mine ? null : Math.max(0, Math.ceil(s.ms / 1000)),
      me: { ...side(seat), hand: s.t.sides[seat].hand }, them: { ...side(them), hand: s.phase === 'over' || sees(s, seat) ? s.t.sides[them].hand : null },
      deck: s.t.deck.length, scrap: s.t.scrap, on: s.t.on,
      trick: s.trick && { mine: s.trick.seat === seat, play: s.trick.play, twos: s.trick.twos }, seven: s.seven,
      extra: s.extra, peek: s.peek && s.who === seat,
      q: s.pause && { mine: s.pause.answered[seat], theirs: s.pause.answered[them] },
      // Seat 1 sees the table from the other side.
      ev: s.happened.map((e) => (seat === 1 ? [e[0], e[1], 1 - e[2], ...e.slice(3)] as Happened : e)),
      won: s.winner === null ? null : s.winner === 'draw' ? 'draw' : s.winner === seat ? 'me' : 'them',
    };
  },
  over(s) {
    if (s.phase !== 'over' || s.winner === null) return null;
    const add = (seat: Seat) => ({ scuttled: s.scuttled[seat], stolen: s.stolen[seat] });
    return { winner: s.winner === 'draw' ? null : s.winner, add: [add(0), add(1)], best: [{ points: total(s.t.sides[0]) }, { points: total(s.t.sides[1]) }] };
  },
};

export default cuttle;
