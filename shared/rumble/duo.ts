/**
 * Rumblewild's rules for two (docs/RUMBLE-PLAN.md), run by the live room, by the page against the computer and by the tests.
 *
 * Champions and their critters take turns on a small board: play cards, move, bonk. First champion with no hearts loses. While
 * one side has its turn the other answers a question from its own ladder; a right answer is an extra spark next turn, so
 * nobody sits and waits.
 *
 * The board, the moves, spark stones, champion powers and most kinds of ability follow OpenDuelyst (CC0, LICENSE beside this
 * file). None of its code is used.
 */
import type { DuoRules, Seat } from '../duo/types';
import { botMove } from './bot';
import { CARDS, CREWS, K, type Aim, type CrewId, type Fx } from './cards';
import {
  ANSWER_SPARKS, BOT_MS, CELLS, CHAMPION_POWER, COLS, deckWith, goodDeck, HAND_MOST, HAND_START, HEARTS, HELP_HEARTS, HELP_SKILL, IDLE_TURN_MS,
  LANDS, MOST_HELP, POWER_COST, POWER_TURNS, RIVALS, ROWS, RUMBLE_TURN, runLeg, SECOND_EXTRA, SOLO_TURNS_A_QUESTION, SOLO_WAIT_MS, SPARKS_MOST,
  SPARKS_START, STAND_IN, starterDeck, STILL_ANSWERING_MS, TREASURE_MOST, TREASURES, TURN_MS,
} from './config';

export interface Unit {
  u: number;
  /** Card number, or -1 for a champion. */
  c: number;
  s: Seat;
  at: number;
  power: number;
  h: number;
  /** Most hearts. */
  m: number;
  /** Keywords it has now (a popped bubble is gone). */
  k: number;
  moved: boolean;
  hit: boolean;
  /** Frozen. 2: it will miss its side's next turn, 1: it is missing this one, and thaws as the turn ends. */
  ice: 0 | 1 | 2;
}

export interface Side {
  crew: CrewId;
  deck: number[];
  /** All 20, to shuffle again when the deck runs out. */
  all: number[];
  hand: number[];
  sparks: number;
  /** Extra sparks waiting for the next turn (right answers). */
  bonus: number;
  turns: number;
  /** Turns until the champion's power is ready (0: ready). */
  power: number;
  swapped: boolean;
  /** A question is up for this pupil. */
  ask: boolean;
  /** Did something this turn; if not, the next turn is short. */
  busy: boolean;
  idle: boolean;
  bot: number | null;
  treasures: Record<string, number>;
  /** Went second. */
  second: boolean;
  right: number;
  popped: number;
  bonked: number;
}

/**
 * What has just happened, for the page to act out, newest last: a number that only goes up, what, and its details.
 * t turn [seat], c card [seat, card], w power [seat], s arrives [unit, card, seat, cell, power, hearts, keys], m moves [unit, cell],
 * a bonks [unit, unit], h hearts [unit, change, now], b bubble pops [unit], g grows [unit, power, hearts], i frozen [unit],
 * r ready again [unit], x gone [unit, 0 pop | 1 back in hand], d card drawn [seat], q spark [seat, how many], z ground rumbles [seat].
 */
export type Happened = [n: number, what: string, ...more: number[]];

export interface RumbleState {
  land: number;
  board: string;
  solo: boolean;
  units: Unit[];
  sides: [Side, Side];
  now: Seat;
  /** Turns of both sides so far. */
  turn: number;
  /** Time gone in this turn, not counting while its pupil is still answering. */
  ms: number;
  /** Time spent waiting for an answer: the late pupil's own (friends), or the computer's wait. */
  late: number;
  think: number;
  uid: number;
  count: number;
  log: Happened[];
  winner: Seat | null;
  random: number;
  rival: number;
}

export type Setup =
  | { kind: 'rival'; rival: number; help: number }
  | { kind: 'run'; leg: number; hearts: number; most: number; treasures: Record<string, number> }
  | { kind: 'friend'; land: number };
export interface Pick { crew: CrewId; deck: number[] }

const whole = (v: unknown, low: number, high: number, otherwise: number) =>
  (typeof v === 'number' && Number.isInteger(v) && v >= low && v <= high ? v : otherwise);
const thing = (v: unknown) => (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;

export const readTreasures = (raw: unknown): Record<string, number> =>
  Object.fromEntries(TREASURES.map((t) => [t.id, whole(thing(raw)[t.id], 0, TREASURE_MOST, 0)] as const).filter(([, n]) => n > 0));

/** What the match is about, made safe: it came from a device. */
export function readSetup(raw: unknown): Setup {
  const r = thing(raw);
  if (r.kind === 'rival') return { kind: 'rival', rival: whole(r.rival, 0, RIVALS.length - 1, 0), help: whole(r.help, 0, MOST_HELP, 0) };
  if (r.kind === 'run') {
    const most = whole(r.most, HEARTS, HEARTS + 3 * TREASURE_MOST, HEARTS);
    return { kind: 'run', leg: whole(r.leg, 1, 999, 1), most, hearts: whole(r.hearts, 1, most, most), treasures: readTreasures(r.treasures) };
  }
  return { kind: 'friend', land: whole(r.land, 0, LANDS.length - 1, 0) };
}

export const roll = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function shuffle(s: { random: number }, list: readonly number[]): number[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll(s) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const other = (s: Seat): Seat => (s === 0 ? 1 : 0);
export const flip = (cell: number) => cell - (cell % COLS) + (COLS - 1 - (cell % COLS));

/** Squares touching each square, corners too. */
export const NEAR: readonly (readonly number[])[] = Array.from({ length: CELLS }, (_, at) => {
  const c = at % COLS;
  const r = (at - c) / COLS;
  const list: number[] = [];
  for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if ((x !== c || y !== r) && x >= 0 && x < COLS && y >= 0 && y < ROWS) list.push(y * COLS + x);
  return list;
});
const beside = (at: number) => NEAR[at].filter((n) => n % COLS === at % COLS || Math.floor(n / COLS) === Math.floor(at / COLS));

/** Enough of a match to say what is allowed: the room's state, or what a device is shown of it. */
export interface Table { units: readonly Unit[]; board: string }
export const unitAt = (t: Table, at: number) => t.units.find((x) => x.at === at);
export const championOf = (t: Table, seat: Seat) => t.units.find((x) => x.c === -1 && x.s === seat);
const free = (t: Table, at: number) => t.board[at] !== 'x' && !unitAt(t, at);
/** Foes with Guard next to a unit. */
const guards = (t: Table, x: Unit) => t.units.filter((g) => g.s !== x.s && g.k & K.guard && NEAR[x.at].includes(g.at));

/** Where a unit could move to now. */
export function movesOf(t: Table, x: Unit): number[] {
  if (x.moved || x.hit || x.ice || guards(t, x).length) return [];
  if (x.k & K.fly) return Array.from({ length: CELLS }, (_, i) => i).filter((i) => free(t, i));
  const seen = new Set([x.at]);
  let edge = [x.at];
  for (let step = 0; step < (x.k & K.swift ? 4 : 2); step++) {
    const next: number[] = [];
    for (const at of edge) {
      for (const n of beside(at)) {
        // Friends let each other through; foes and stumps don't.
        if (seen.has(n) || t.board[n] === 'x' || t.units.some((o) => o.at === n && o.s !== x.s)) continue;
        seen.add(n);
        next.push(n);
      }
    }
    edge = next;
  }
  return [...seen].filter((n) => free(t, n));
}

/** Who a unit could bonk now, or would from square `from`. */
export function targetsOf(t: Table, x: Unit, from = x.at): Unit[] {
  if (x.hit || x.ice || x.power <= 0) return [];
  const here = from === x.at ? x : { ...x, at: from };
  const g = guards(t, here);
  return (g.length ? g : t.units).filter((o) => o.s !== x.s && (x.k & K.reach || NEAR[from].includes(o.at)));
}

/** Who a card's or a power's effect may be used on. `from`: where the critter arrives. */
export function aimsOf(t: Table, seat: Seat, aim: Aim, from = -1): Unit[] {
  const near = aim.startsWith('near');
  return t.units.filter((o) => {
    if (near && !(from >= 0 && NEAR[from].includes(o.at))) return false;
    if (aim.endsWith('ritter') && o.c === -1) return false;
    return aim === 'critter' ? true : /foe/i.test(aim) ? o.s !== seat : o.s === seat;
  });
}

/** Where a critter card may arrive. */
export function spotsFor(t: Table, seat: Seat, card: number): number[] {
  const mine = t.units.filter((o) => o.s === seat);
  return Array.from({ length: CELLS }, (_, i) => i).filter((i) => free(t, i) && (CARDS[card].keys & K.drop || mine.some((o) => NEAR[o.at].includes(i))));
}

// ---- What happens ----

const LOG = 26;
const say = (s: RumbleState, what: string, ...more: number[]) => {
  s.log.push([++s.count, what, ...more]);
  if (s.log.length > LOG) s.log.splice(0, s.log.length - LOG);
};

function draw(s: RumbleState, seat: Seat) {
  const side = s.sides[seat];
  if (side.hand.length >= HAND_MOST) return;
  if (!side.deck.length) side.deck = shuffle(s, side.all);
  side.hand.push(side.deck.pop() as number);
  say(s, 'd', seat);
}

/** Every first hand has a critter that the first turn's sparks can pay for, if the deck has one. */
function cheapFirst(side: Side) {
  const cheap = (n: number) => CARDS[n].kind === 'critter' && CARDS[n].cost <= SPARKS_START;
  const i = side.deck.findIndex(cheap);
  if (i < 0 || side.hand.some(cheap)) return;
  [side.hand[0], side.deck[i]] = [side.deck[i], side.hand[0]];
}

function gone(s: RumbleState, x: Unit, home = false) {
  const i = s.units.indexOf(x);
  if (i < 0) return;
  s.units.splice(i, 1);
  say(s, 'x', x.u, home ? 1 : 0);
  if (x.c === -1) {
    s.winner ??= other(x.s);
    return;
  }
  if (home) {
    if (s.sides[x.s].hand.length < HAND_MOST && !CARDS[x.c].token) s.sides[x.s].hand.push(x.c);
    return;
  }
  s.sides[other(x.s)].popped++;
  const poof = CARDS[x.c].poof;
  if (poof) act(s, x.s, poof, x);
}

function hurt(s: RumbleState, x: Unit, n: number) {
  if (n <= 0 || !s.units.includes(x)) return;
  if (x.k & K.bubble) {
    x.k &= ~K.bubble;
    say(s, 'b', x.u);
    return;
  }
  x.h -= n;
  say(s, 'h', x.u, -n, Math.max(0, x.h));
}
/** Everyone out of hearts goes, one after another (a pop can hurt others). */
function sweepUp(s: RumbleState) {
  for (let x = s.units.find((o) => o.h <= 0); x; x = s.units.find((o) => o.h <= 0)) gone(s, x);
}

/** A square's treat, for whoever stops there first. */
function stopOn(s: RumbleState, x: Unit) {
  const what = s.board[x.at];
  if (what === '.' || what === 'x') return;
  s.board = s.board.slice(0, x.at) + '.' + s.board.slice(x.at + 1);
  if (what === 's') {
    s.sides[x.s].sparks++;
    say(s, 'q', x.s, 1);
  } else if (what === 'b') grow(s, x, 1, 1);
  else {
    x.k |= K.bubble;
    say(s, 'g', x.u, x.power, x.h, x.k);
  }
}

function grow(s: RumbleState, x: Unit, power: number, hearts: number) {
  x.power += power;
  x.h += hearts;
  x.m += hearts;
  say(s, 'g', x.u, x.power, x.h, x.k);
}

function arrive(s: RumbleState, seat: Seat, card: number, at: number): Unit {
  const c = CARDS[card];
  const got = s.sides[seat].treasures;
  const h = c.hearts + (got.honey ?? 0);
  const x: Unit = { u: ++s.uid, c: card, s: seat, at, power: c.power + (c.cost <= 2 ? got.chilli ?? 0 : 0), h, m: h, k: c.keys, moved: !(c.keys & K.dash), hit: !(c.keys & K.dash), ice: 0 };
  s.units.push(x);
  say(s, 's', x.u, card, seat, at, x.power, x.h, x.k);
  stopOn(s, x);
  return x;
}

/** Runs an effect for a side. `self` is the critter it comes from, `aimed` the one that was picked. */
function act(s: RumbleState, seat: Seat, list: readonly Fx[], self: Unit | null, aimed?: Unit) {
  for (const fx of list) {
    const near = (o: Unit) => !!self && NEAR[self.at].includes(o.at);
    const who: Unit[] = [...s.units].filter((o) => {
      switch (fx.to) {
        case 'aim': return o === aimed;
        case 'self': return o === self;
        case 'champion': return o.c === -1 && o.s === seat;
        case 'around': return o.s !== seat && near(o);
        case 'aroundPals': return o.s === seat && o.c !== -1 && near(o);
        case 'foeCritters': return o.s !== seat && o.c !== -1;
        case 'palCritters': return o.s === seat && o.c !== -1;
        case 'otherPals': return o.s === seat && o.c !== -1 && o !== self;
        default: return false;
      }
    });
    const n = fx.n ?? 0;
    if (fx.do === 'draw') for (let i = 0; i < n; i++) draw(s, seat);
    else if (fx.do === 'spark') {
      s.sides[seat].sparks += n;
      say(s, 'q', seat, n);
    } else if (fx.do === 'call' && self) {
      for (const at of NEAR[self.at].filter((a) => free(s, a)).slice(0, n)) arrive(s, seat, fx.m ?? 0, at);
    }
    for (const o of who) {
      if (fx.do === 'hurt') hurt(s, o, n);
      else if (fx.do === 'heal') {
        const up = Math.min(n, o.m - o.h);
        o.h += up;
        say(s, 'h', o.u, up, o.h);
      } else if (fx.do === 'grow') grow(s, o, n, fx.m ?? 0);
      else if (fx.do === 'freeze') {
        o.ice = s.now === o.s ? 1 : 2;
        say(s, 'i', o.u);
      } else if (fx.do === 'bounce') gone(s, o, true);
      else if (fx.do === 'ready') {
        o.moved = o.hit = false;
        say(s, 'r', o.u);
      }
    }
  }
  sweepUp(s);
}

// ---- What a side may do. Each gives back whether it was allowed. ----

export function doMove(s: RumbleState, seat: Seat, u: number, to: number): boolean {
  const x = s.units.find((o) => o.u === u && o.s === seat);
  if (!x || !movesOf(s, x).includes(to)) return false;
  x.at = to;
  x.moved = true;
  say(s, 'm', x.u, to);
  stopOn(s, x);
  return true;
}

export function doBonk(s: RumbleState, seat: Seat, u: number, on: number): boolean {
  const x = s.units.find((o) => o.u === u && o.s === seat);
  const y = s.units.find((o) => o.u === on);
  if (!x || !y || !targetsOf(s, x).includes(y)) return false;
  x.hit = true;
  say(s, 'a', x.u, y.u);
  // Both bonk at once: the other one bonks back if it can get to this one.
  const all = x.k & K.sweep ? [y, ...s.units.filter((o) => o !== y && o.s !== seat && NEAR[x.at].includes(o.at))] : [y];
  const back = !y.ice && (y.k & K.reach || NEAR[x.at].includes(y.at)) ? y.power : 0;
  const before = y.c === -1 ? y.h : 0;
  for (const o of all) hurt(s, o, x.power);
  if (y.c === -1) s.sides[seat].bonked = Math.max(s.sides[seat].bonked, before - y.h);
  hurt(s, x, back);
  sweepUp(s);
  return true;
}

export const costOf = (card: number) => CARDS[card].cost;

export function doCard(s: RumbleState, seat: Seat, n: number, at: number, on: number): boolean {
  const side = s.sides[seat];
  const card = side.hand[n];
  const c = card === undefined ? undefined : CARDS[card];
  if (!c || c.cost > side.sparks) return false;
  if (c.kind === 'critter' && !spotsFor(s, seat, card).includes(at)) return false;
  const aims = c.aim ? aimsOf(s, seat, c.aim, at) : [];
  const aimed = aims.find((o) => o.u === on);
  // A trick needs someone to use it on; a critter can arrive with nobody there, but must pick if there is.
  if (c.aim && !aimed && (c.kind === 'trick' || aims.length)) return false;
  side.sparks -= c.cost;
  side.hand.splice(n, 1);
  say(s, 'c', seat, card);
  const self = c.kind === 'critter' ? arrive(s, seat, card, at) : null;
  if (c.play && (!c.aim || aimed)) act(s, seat, c.play, self, aimed);
  return true;
}

export function doPower(s: RumbleState, seat: Seat, on: number): boolean {
  const side = s.sides[seat];
  const p = CREWS[side.crew].power;
  const aimed = p.aim ? aimsOf(s, seat, p.aim).find((o) => o.u === on) : undefined;
  if (side.power > 0 || side.sparks < POWER_COST || (p.aim && !aimed)) return false;
  side.sparks -= POWER_COST;
  side.power = POWER_TURNS;
  say(s, 'w', seat);
  act(s, seat, p.play, championOf(s, seat) ?? null, aimed);
  return true;
}

/** Once a turn a card can be swapped for another. */
export function doSwap(s: RumbleState, seat: Seat, n: number): boolean {
  const side = s.sides[seat];
  if (side.swapped || side.hand[n] === undefined) return false;
  side.swapped = true;
  if (!side.deck.length) side.deck = shuffle(s, side.all);
  const [out] = side.hand.splice(n, 1);
  side.hand.splice(n, 0, side.deck.pop() as number);
  side.deck.splice(Math.floor(roll(s) * side.deck.length), 0, out);
  return true;
}

function startTurn(s: RumbleState, seat: Seat) {
  const side = s.sides[seat];
  s.now = seat;
  s.turn++;
  s.ms = s.late = 0;
  s.think = BOT_MS;
  side.turns++;
  side.busy = false;
  side.swapped = false;
  // Going second is worth a spark: every turn between friends, just the first against the computer.
  const second = side.second && (!s.solo || side.turns === 1) ? SECOND_EXTRA : 0;
  side.sparks = Math.min(SPARKS_MOST, SPARKS_START + side.turns - 1 + second) + side.bonus + (side.turns === 1 ? side.treasures.stone ?? 0 : 0);
  side.bonus = 0;
  if (side.turns > 1 && side.power > 0) side.power--;
  say(s, 't', seat);
  for (const x of s.units) {
    if (x.s !== seat) continue;
    x.moved = x.hit = false;
    if (x.ice) x.ice--;
  }
  if (side.turns >= RUMBLE_TURN) {
    const me = championOf(s, seat);
    say(s, 'z', seat);
    if (me) {
      me.h -= side.turns - RUMBLE_TURN + 1;
      say(s, 'h', me.u, -(side.turns - RUMBLE_TURN + 1), Math.max(0, me.h));
    }
    sweepUp(s);
    if (s.winner !== null) return;
  }
  if (side.turns > 1) draw(s, seat);
  for (const x of [...s.units]) if (x.s === seat && x.c >= 0 && CARDS[x.c].dawn && s.units.includes(x)) act(s, seat, CARDS[x.c].dawn as Fx[], x);
}

export function endTurn(s: RumbleState) {
  const seat = s.now;
  const side = s.sides[seat];
  for (const x of [...s.units]) if (x.s === seat && x.c >= 0 && CARDS[x.c].dusk && s.units.includes(x)) act(s, seat, CARDS[x.c].dusk as Fx[], x);
  if (s.winner !== null) return;
  for (const x of s.units) if (x.s === seat && x.ice === 1) x.ice = 0;
  side.idle = !side.busy && side.bot === null;
  if (side.bot === null && (!s.solo || side.turns % SOLO_TURNS_A_QUESTION === 1)) side.ask = true;
  startTurn(s, other(seat));
}

// ---- The match ----

const newSide = (crew: CrewId, deck: number[], bot: number | null, treasures: Record<string, number> = {}): Side => ({
  crew, deck: [], all: deck, hand: [], sparks: 0, bonus: 0, turns: 0, power: POWER_TURNS - 1, swapped: false, ask: false, busy: false, idle: false, bot, treasures, second: false,
  right: 0, popped: 0, bonked: 0,
});

/** A unit in a picture, as a short list (unpack gives it back): u, c, s, at, power, h, m, k, then moved 1 + hit 2 + ice × 4. */
export type Packed = [number, number, number, number, number, number, number, number, number];
const pack = (x: Unit): Packed => [x.u, x.c, x.s, x.at, x.power, x.h, x.m, x.k, (x.moved ? 1 : 0) + (x.hit ? 2 : 0) + x.ice * 4];
export const unpack = ([u, c, s, at, power, h, m, k, f]: Packed): Unit => ({ u, c, s: s as Seat, at, power, h, m, k, moved: !!(f & 1), hit: !!(f & 2), ice: (f >> 2) as Unit['ice'] });

export interface RumbleView {
  land: number;
  board: string;
  /** Side 0 of the picture is always me, on the left. */
  units: Packed[];
  me: { crew: CrewId; hand: number[]; sparks: number; bonus: number; deck: number; power: number; swapped: boolean; ask: boolean; turns: number };
  them: { crew: CrewId; hand: number; sparks: number; power: number; ask: boolean };
  mine: boolean;
  turn: number;
  /** Seconds left in the turn, or null when there is no hurry. */
  secs: number | null;
  log: Happened[];
  won: 'me' | 'them' | null;
}

/** Which details of `log` are squares or seats, to turn the board round for seat 1. */
const TURNED: Record<string, { cell?: number; seat?: number }> = { t: { seat: 2 }, c: { seat: 2 }, w: { seat: 2 }, s: { seat: 4, cell: 5 }, m: { cell: 3 }, d: { seat: 2 }, q: { seat: 2 }, z: { seat: 2 } };
const turned = (e: Happened): Happened => {
  const how = TURNED[e[1]];
  if (!how) return e;
  const out = [...e] as Happened;
  if (how.seat) out[how.seat] = 1 - (out[how.seat] as number);
  if (how.cell) out[how.cell] = flip(out[how.cell] as number);
  return out;
};

const rumble: DuoRules<RumbleState> = {
  id: 'rumble',
  tickMs: 100,

  readPick(raw): Pick {
    const r = thing(raw);
    const crew = whole(r.crew, 0, CREWS.length - 1, 0) as CrewId;
    return { crew, deck: goodDeck(r.deck, crew) ? [...r.deck] : starterDeck(crew) };
  },

  start({ seed, picks, bots, setup: raw }) {
    const setup = readSetup(raw);
    const mine = picks[0] as Pick;
    let theirs = picks[1] as Pick;
    let rival = STAND_IN;
    let land = 0;
    let hearts: [number, number] = [HEARTS, HEARTS];
    let treasures = {};
    let theirTreasures = {};
    if (setup.kind === 'rival') {
      const r = RIVALS[setup.rival];
      theirs = { crew: r.crew, deck: deckWith(r.crew, r.extra) };
      rival = Math.max(0, r.skill - setup.help * HELP_SKILL);
      land = r.land;
      hearts = [HEARTS, Math.max(8, r.hearts - setup.help * HELP_HEARTS)];
    } else if (setup.kind === 'run') {
      const r = runLeg(setup.leg);
      theirs = { crew: r.crew, deck: deckWith(r.crew, r.extra) };
      rival = r.skill;
      land = r.land;
      hearts = [setup.hearts, r.hearts];
      treasures = setup.treasures;
      theirTreasures = r.treasures;
    } else land = setup.land;
    const s: RumbleState = {
      land, board: LANDS[land].board, solo: setup.kind !== 'friend', units: [], sides: [newSide(mine.crew, mine.deck, bots[0] ? STAND_IN : null, treasures), newSide(theirs.crew, theirs.deck, bots[1] ? rival : null, theirTreasures)],
      now: 0, turn: 0, ms: 0, late: 0, think: 0, uid: 0, count: 0, log: [], winner: null, random: seed >>> 0, rival,
    };
    for (const seat of [0, 1] as Seat[]) {
      const most = seat === 0 && setup.kind === 'run' ? setup.most : hearts[seat];
      const got = s.sides[seat].treasures;
      s.units.push({ u: ++s.uid, c: -1, s: seat, at: 2 * COLS + (seat ? COLS - 1 : 0), power: CHAMPION_POWER + (got.claws ?? 0), h: hearts[seat], m: most, k: 0, moved: false, hit: false, ice: 0 });
      s.sides[seat].deck = shuffle(s, s.sides[seat].all);
      for (let i = 0; i < HAND_START + (got.satchel ?? 0); i++) draw(s, seat);
      cheapFirst(s.sides[seat]);
    }
    // A pupil always starts against the computer; between friends it is the toss of a coin.
    const first: Seat = s.solo ? 0 : roll(s) < 0.5 ? 0 : 1;
    s.sides[other(first)].second = true;
    s.log = [];
    if (!s.solo && s.sides[other(first)].bot === null) s.sides[other(first)].ask = true;
    startTurn(s, first);
    return s;
  },

  input(s, seat, raw) {
    if (s.winner !== null) return;
    const r = thing(raw);
    const side = s.sides[seat];
    if (r.skip === 1) {
      side.ask = false;
      return;
    }
    if (s.now !== seat || r.t !== s.turn || side.bot !== null) return;
    const cell = (v: unknown) => { const at = whole(v, 0, CELLS - 1, -1); return at < 0 || seat === 0 ? at : flip(at); };
    const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
    let did = false;
    if (r.m) {
      const [u, to, on] = list(r.m);
      did = doMove(s, seat, whole(u, 1, 1e6, 0), cell(to));
      // Move, then bonk, in one message.
      if (did && on !== undefined) doBonk(s, seat, whole(u, 1, 1e6, 0), whole(on, 1, 1e6, 0));
    } else if (r.a) {
      const [u, on] = list(r.a);
      did = doBonk(s, seat, whole(u, 1, 1e6, 0), whole(on, 1, 1e6, 0));
    } else if (r.c) {
      const [n, card, at, on] = list(r.c);
      const i = whole(n, 0, HAND_MOST, 99);
      // The card's number too, so a slow device can't play the wrong one.
      did = side.hand[i] === card && doCard(s, seat, i, cell(at), whole(on, 1, 1e6, 0));
    } else if (r.p) did = doPower(s, seat, whole(list(r.p)[0], 1, 1e6, 0));
    else if (r.w) did = doSwap(s, seat, whole(list(r.w)[0], 0, HAND_MOST, 99));
    else if (r.e === 1) {
      side.busy = true;
      endTurn(s);
    }
    if (did) side.busy = true;
  },

  boost(s, seat, b) {
    const side = s.sides[seat];
    if (!side.ask) return;
    side.ask = false;
    if (!b.right) return;
    side.right++;
    if (s.now === seat) {
      side.sparks += ANSWER_SPARKS;
      say(s, 'q', seat, ANSWER_SPARKS);
    } else side.bonus += ANSWER_SPARKS;
  },

  computer(s, seat, on) {
    s.sides[seat].bot = on ? (s.solo && seat === 1 ? s.rival : STAND_IN) : null;
    if (on) s.sides[seat].ask = false;
    s.think = BOT_MS;
  },

  tick(s, ms) {
    if (s.winner !== null) return;
    const side = s.sides[s.now];
    if (side.bot !== null) {
      // The computer waits for the pupil it plays with to finish their question.
      if (s.solo && s.sides[other(s.now)].ask && (s.late += ms) < SOLO_WAIT_MS) return;
      if ((s.think -= ms) > 0) return;
      s.think = BOT_MS;
      if (!botMove(s, side.bot)) endTurn(s);
      return;
    }
    if (s.solo) return;
    if (side.ask && s.late < STILL_ANSWERING_MS) {
      s.late += ms;
      return;
    }
    s.ms += ms;
    if (s.ms >= (side.idle && !side.busy ? IDLE_TURN_MS : TURN_MS)) endTurn(s);
  },

  view(s, seat): RumbleView {
    const me = s.sides[seat];
    const them = s.sides[other(seat)];
    const turn = seat === 1;
    const long = s.sides[s.now].idle && !s.sides[s.now].busy ? IDLE_TURN_MS : TURN_MS;
    return {
      land: s.land,
      board: turn ? Array.from({ length: CELLS }, (_, i) => s.board[flip(i)]).join('') : s.board,
      units: s.units.map((x) => pack(turn ? { ...x, s: other(x.s), at: flip(x.at) } : x)),
      me: { crew: me.crew, hand: me.hand, sparks: me.sparks, bonus: me.bonus, deck: me.deck.length, power: me.power, swapped: me.swapped, ask: me.ask, turns: me.turns },
      them: { crew: them.crew, hand: them.hand.length, sparks: them.sparks, power: them.power, ask: them.ask },
      mine: s.now === seat,
      turn: s.turn,
      secs: s.solo || s.sides[s.now].bot !== null ? null : Math.max(0, Math.ceil((long - s.ms) / 1000)),
      log: turn ? s.log.map(turned) : s.log,
      won: s.winner === null ? null : s.winner === seat ? 'me' : 'them',
    };
  },

  over(s) {
    if (s.winner === null) return null;
    const of = (seat: Seat) => ({ popped: s.sides[seat].popped });
    const big = (seat: Seat) => ({ bonk: s.sides[seat].bonked });
    return { winner: s.winner, add: [of(0), of(1)], best: [big(0), big(1)] };
  },
};

export default rumble;
