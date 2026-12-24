/**
 * Five Lands' rules for two (docs/LANDS-PLAN.md), run by the live room, by the page against a wizard and by the tests.
 *
 * Turn about: draw a card, play one land, spend your lands' magic on creatures and spells, and send creatures to attack. A
 * question break for both at once comes first and after every third round; right answers win sparks, which stand in for
 * magic of any kind or buy a card. First to take all the other wizard's hearts wins.
 *
 * Lands, guards, throwers and creatures that keep their knocks follow Monks and Mages by Jimmy Li (MIT, LICENSE beside this file).
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type BreakRules, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  BUBBLE, CARDS, cardNo, DRAW_SPARKS, FIRST_HAND, FLIES, goodDeck, GUARD, HEARTS, HELP_HEARTS, isCreature, LANDS_EACH, LAST_TURN, MOST_CREATURES,
  MOST_HAND, MOST_HEARTS, MOST_HELP, MOST_LANDS, MOST_SPARKS, QUICK, readyDeck, REST_MS, ROUNDS_A_BREAK, SECOND_SPARKS, SOLO_BREAK_MS, STAND_IN, THINK_MS,
  THROWS, towerFloor, TURN_MS, WIZARDS, type Card, type Effect,
} from './config';

/** A land card's number: this plus the land's place in LANDS. */
export const LAND = 100;
export const isLand = (n: number) => n >= LAND;

/** Who a card or an attack is aimed at: a creature's number, or a wizard (from the side of whoever is asking). */
export const ME = -1;
export const THEM = -2;

export interface Creature {
  u: number;
  c: number;
  a: number;
  h: number;
  /** Its full hearts. */
  most: number;
  keys: number;
  ready: boolean;
  nap: boolean;
}
export interface HandCard { u: number; c: number }

export interface Side {
  hearts: number;
  sparks: number;
  /** This deck's two lands, how many of each are down, and how many of those are used this turn. */
  kinds: [number, number];
  lands: [number, number];
  used: [number, number];
  landPlayed: boolean;
  deck: number[];
  hand: HandCard[];
  team: Creature[];
  /** Creatures that have left play, newest last. */
  lost: number[];
  tired: number;
  bot: { skill: number; good: number } | null;
  think: number;
}

/**
 * Something to show, in order: [number, what, seat, …]. `l` a land down (card), `p` a card played (card, target), `a` an
 * attack (from, target), `h` a hit (target, how much), `g` grew (target), `+` hearts back (target, how much), `x` left play
 * (creature), `b` back to a hand (creature), `o` a bubble popped (creature), `z` a nap (creature), `k` sparks (how many),
 * `d` drew (how many), `t` no cards left (how much), `s` a new turn. `seat` is who did it; targets are creature numbers, or the
 * wizard in seat 0 (-1) or 1 (-2).
 */
export type Happened = [n: number, what: string, seat: number, a?: number, b?: number];

export type Phase = 'break' | 'turn' | 'rest' | 'over';
export interface LandsState {
  solo: boolean;
  phase: Phase;
  ms: number;
  /** Turns begun, and whose this one is. */
  turn: number;
  who: Seat;
  first: Seat;
  sides: [Side, Side];
  pause: QuestionBreak | null;
  happened: Happened[];
  /** The next free number for a creature or hand card, and for `happened`. */
  nextU: number;
  nextN: number;
  winner: Seat | 'draw' | null;
  random: number;
  /** Creatures sent away by each seat, for the tallies. */
  sent: [number, number];
}

export type Setup =
  /** `guided`: a new pupil's first duel, which starts with a turn (no questions yet) and a creature the first land can pay for. */
  | { kind: 'wizard'; wizard: number; help: number; guided?: true }
  | { kind: 'tower'; floor: number; hearts: number }
  | { kind: 'friend' };
export interface Pick { lands: [number, number]; cards: number[] }

export type CreatureView = [u: number, card: number, hit: number, hearts: number, most: number, flags: number];
/** Added to a creature's keys in its view. */
export const NAPS = 32;
export const READY = 64;
export interface SideView { h: number; k: number; kinds: [number, number]; l: [number, number]; u: [number, number]; d: number; n: number; t: CreatureView[] }
export interface LandsView {
  p: Phase;
  /** The turn's number, my own turn's number, and whether it is mine. */
  t: number;
  mine: boolean;
  s: number | null;
  me: SideView & { hand: [u: number, card: number][]; land: boolean };
  them: SideView;
  q: { mine: number; theirs: number } | null;
  /** The newest things to show; targets -1 (me) and -2 (them), seat 0 (me) or 1. */
  ev: Happened[];
  won: 'me' | 'them' | 'draw' | null;
}

const whole = (v: unknown, low: number, high: number, otherwise: number) =>
  (typeof v === 'number' && Number.isInteger(v) && v >= low && v <= high ? v : otherwise);

/** What the match is about, made safe: it came from a device. */
export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.kind === 'wizard') return { kind: 'wizard', wizard: whole(r.wizard, 0, WIZARDS.length - 1, 0), help: whole(r.help, 0, MOST_HELP, 0), ...(r.guided === true ? { guided: true as const } : {}) };
  if (r.kind === 'tower') return { kind: 'tower', floor: whole(r.floor, 1, 999, 1), hearts: whole(r.hearts, 1, MOST_HEARTS, HEARTS) };
  return { kind: 'friend' };
}

/** A new pupil's deck (the cards everyone starts with). */
export const starterDeck = (a: number, b: number): Pick => ({ lands: [a, b], cards: readyDeck(a, b, (n) => CARDS[n].win === undefined) });
export function readPick(raw: unknown): Pick {
  const r = (raw && typeof raw === 'object' ? raw : {}) as { lands?: unknown; cards?: unknown };
  const lands = Array.isArray(r.lands) ? (r.lands.slice(0, 3) as number[]) : [];
  const cards = Array.isArray(r.cards) ? (r.cards.slice(0, 40) as number[]) : [];
  if (goodDeck(lands, cards)) return { lands: [lands[0], lands[1]], cards: [...cards] };
  return goodDeck(lands, starterDeck(lands[0], lands[1])?.cards ?? []) ? starterDeck(lands[0], lands[1]) : starterDeck(0, 1);
}

const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
function shuffle<T>(s: { random: number }, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(next(s) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

/**
 * A kind shuffle: two lands in every five cards, one of each kind, so nobody is stuck with no magic or nothing but lands. The
 * first five hold at least one cheap card. The next card is the last in the list.
 */
function fairDeck(s: { random: number }, p: Pick): number[] {
  const cards = shuffle(s, [...p.cards]);
  const cheap = cards.findIndex((n) => CARDS[n].cost <= 2);
  if (cheap > 2) [cards[0], cards[cheap]] = [cards[cheap], cards[0]];
  const out: number[] = [];
  for (let i = 0; i < LANDS_EACH; i++) {
    out.push(...shuffle(s, [LAND + p.lands[0], LAND + p.lands[1], ...cards.splice(0, 3)]));
  }
  return [...out, ...cards].reverse();
}

/** Puts a creature that costs one in the first hand, if the deck has one and the hand hasn't. The next card is the last in the list. */
function cheapFirst(deck: number[]) {
  const cheap = (c: number) => !isLand(c) && isCreature(CARDS[c]) && CARDS[c].cost === 1;
  const top = deck.length - FIRST_HAND;
  const from = deck.findIndex(cheap);
  if (from < 0 || deck.slice(top).some(cheap)) return;
  const to = deck.findIndex((c, i) => i >= top && !isLand(c));
  [deck[from], deck[to]] = [deck[to], deck[from]];
}

const say = (s: LandsState, what: string, seat: number, a?: number, b?: number) => {
  s.happened.push(b === undefined ? (a === undefined ? [s.nextN++, what, seat] : [s.nextN++, what, seat, a]) : [s.nextN++, what, seat, a, b]);
  if (s.happened.length > 14) s.happened.shift();
};

function draw(s: LandsState, seat: Seat, n: number) {
  const me = s.sides[seat];
  let got = 0;
  for (let i = 0; i < n; i++) {
    const card = me.deck.pop();
    if (card === undefined) {
      me.tired++;
      say(s, 't', seat, me.tired);
      hurt(s, seat, me.tired);
    } else if (me.hand.length < MOST_HAND) {
      me.hand.push({ u: s.nextU++, c: card });
      got++;
    } else me.deck.unshift(card);
  }
  if (got) say(s, 'd', seat, got);
}

const wizardAt = (seat: Seat) => (seat === 0 ? ME : THEM);
function hurt(s: LandsState, seat: Seat, n: number) {
  s.sides[seat].hearts = Math.max(0, s.sides[seat].hearts - n);
  say(s, 'h', other(seat), wizardAt(seat), n);
}
function heal(s: LandsState, seat: Seat, n: number) {
  const me = s.sides[seat];
  const got = Math.min(n, Math.max(0, MOST_HEARTS - me.hearts));
  me.hearts += got;
  if (got) say(s, '+', seat, wizardAt(seat), got);
}
function knock(s: LandsState, seat: Seat, k: Creature, n: number) {
  if (n <= 0) return;
  if (k.keys & BUBBLE) {
    k.keys &= ~BUBBLE;
    say(s, 'o', other(seat), k.u);
    return;
  }
  k.h -= n;
  say(s, 'h', other(seat), k.u, n);
}

/** Creatures with no hearts left leave play, and whatever they do as they go happens. */
function tidyUp(s: LandsState) {
  for (let again = true; again;) {
    again = false;
    for (const seat of [0, 1] as const) {
      const side = s.sides[seat];
      const gone = side.team.filter((k) => k.h <= 0);
      if (!gone.length) continue;
      again = true;
      side.team = side.team.filter((k) => k.h > 0);
      for (const k of gone) {
        say(s, 'x', seat, k.u);
        side.lost.push(k.c);
        s.sent[other(seat)]++;
        for (const e of CARDS[k.c].leave ?? []) doEffect(s, seat, e, null, k.u);
      }
    }
  }
  const down = s.sides.map((x) => x.hearts <= 0);
  if ((down[0] || down[1]) && s.phase !== 'over') finish(s, down[0] && down[1] ? 'draw' : down[0] ? 1 : 0);
}
function finish(s: LandsState, winner: Seat | 'draw') {
  s.winner = winner;
  s.phase = 'over';
  s.pause = null;
}

function arrive(s: LandsState, seat: Seat, c: number): Creature | null {
  const side = s.sides[seat];
  if (side.team.length >= MOST_CREATURES) return null;
  const k = CARDS[c];
  const it: Creature = { u: s.nextU++, c, a: k.a ?? 0, h: k.h ?? 1, most: k.h ?? 1, keys: k.keys ?? 0, ready: !!((k.keys ?? 0) & QUICK), nap: false };
  side.team.push(it);
  return it;
}

const find = (s: LandsState, u: number): [Seat, Creature] | null => {
  for (const seat of [0, 1] as const) {
    const k = s.sides[seat].team.find((x) => x.u === u);
    if (k) return [seat, k];
  }
  return null;
};
/** The biggest creature a side has lost (the newest, if there are two). */
function takeLost(side: Side): number | null {
  if (!side.lost.length) return null;
  let at = 0;
  side.lost.forEach((c, i) => { if (CARDS[c].cost >= CARDS[side.lost[at]].cost) at = i; });
  return side.lost.splice(at, 1)[0];
}

/** One effect of `seat`'s card. `aim` is what they picked; `self` the creature doing it. */
function doEffect(s: LandsState, seat: Seat, e: Effect, aim: number | null, self: number) {
  const me = s.sides[seat];
  const them = s.sides[other(seat)];
  const at = aim !== null && aim >= 0 ? find(s, aim) : null;
  switch (e.do) {
    case 'hit':
      if (e.to === 'foes') for (const k of them.team) knock(s, other(seat), k, e.n);
      else if (e.to === 'them') hurt(s, other(seat), e.n);
      else if (at) knock(s, at[0], at[1], e.n);
      else if (aim !== null && aim < 0) hurt(s, aim === ME ? seat : other(seat), e.n);
      return;
    case 'grow':
      for (const k of e.to === 'mine' ? (at ? [at[1]] : []) : me.team.filter((x) => e.to === 'team' || x.u !== self)) {
        k.a += e.a;
        k.h += e.h;
        k.most += e.h;
        say(s, 'g', seat, k.u);
      }
      return;
    case 'heal': return heal(s, seat, e.n);
    case 'draw': return draw(s, seat, e.n);
    case 'sparks':
      me.sparks = Math.min(MOST_SPARKS, me.sparks + e.n);
      say(s, 'k', seat, e.n);
      return;
    case 'land': {
      // The kind they have less of, from the deck; it can be used next turn.
      if (me.lands[0] + me.lands[1] >= MOST_LANDS) return draw(s, seat, 1);
      const want = me.lands[0] <= me.lands[1] ? 0 : 1;
      for (const w of [want, 1 - want]) {
        const i = me.deck.lastIndexOf(LAND + me.kinds[w]);
        if (i < 0) continue;
        me.deck.splice(i, 1);
        me.lands[w]++;
        me.used[w]++;
        say(s, 'l', seat, LAND + me.kinds[w]);
        return;
      }
      return;
    }
    case 'home': {
      if (!at) return;
      const [whose, k] = at;
      const side = s.sides[whose];
      side.team = side.team.filter((x) => x !== k);
      // Creatures made by a card have no card to go back to.
      if (k.c < cardNo('pebble') && side.hand.length < MOST_HAND) side.hand.push({ u: s.nextU++, c: k.c });
      say(s, 'b', seat, k.u);
      return;
    }
    case 'nap':
      for (const k of e.to === 'foe' ? (at ? [at[1]] : []) : them.team) {
        k.nap = true;
        k.ready = false;
        say(s, 'z', seat, k.u);
      }
      return;
    case 'give': if (at) { at[1].keys |= e.key; say(s, 'g', seat, at[1].u); } return;
    case 'go': if (at) at[1].ready = true; return;
    case 'duckling':
      if (at) {
        const c = cardNo('duckling');
        Object.assign(at[1], { c, a: CARDS[c].a, h: CARDS[c].h, most: CARDS[c].h, keys: 0 });
        say(s, 'g', seat, at[1].u);
      }
      return;
    case 'return': {
      if (e.where === 'hand' ? me.hand.length >= MOST_HAND : me.team.length >= MOST_CREATURES) return;
      const c = takeLost(me);
      if (c === null) return;
      if (e.where === 'hand') me.hand.push({ u: s.nextU++, c });
      else arrive(s, seat, c);
      return;
    }
    case 'make': for (let i = 0; i < e.n; i++) arrive(s, seat, cardNo(e.card)); return;
  }
}

/** What a card must be aimed at: 'any', 'foe', 'mine', or null when it needs nothing picked. */
export function aimOf(k: Card): 'any' | 'foe' | 'mine' | null {
  for (const e of k.play ?? []) if ('to' in e && (e.to === 'any' || e.to === 'foe' || e.to === 'mine')) return e.to;
  return null;
}

type Purse = { kinds: readonly number[]; lands: readonly number[]; used: readonly number[]; sparks: number };
/** How a card is paid for: from its own land, from the other, and in sparks. Null if it can't be. */
export function payFor(side: Purse, k: Card): { own: number; rest: number; sparks: number } | null {
  const w = side.kinds.indexOf(k.land);
  if (w < 0) return null;
  const mine = side.lands[w] - side.used[w];
  const theirs = side.lands[1 - w] - side.used[1 - w];
  // The other land pays all it may, to save this one's magic.
  const rest = Math.min(theirs, k.cost - k.own);
  const own = Math.min(mine, k.cost - rest);
  const sparks = k.cost - rest - own;
  return sparks <= side.sparks ? { own, rest, sparks } : null;
}

/** Creatures and wizards an attacker may go for, from `seat`'s side: creature numbers, and THEM for the other wizard. */
export function attackTargets(team: readonly { u: number; keys: number }[], keys: number): number[] {
  const guards = team.filter((k) => k.keys & GUARD);
  if (guards.length && !(keys & FLIES)) return guards.map((k) => k.u);
  return [...team.map((k) => k.u), THEM];
}

/** A move: {l: hand card} play a land, {c, x?} play a card at x, {a, x} attack x, {d: 1} buy a card with sparks, {e: 1} end the turn. */
export type Move = { l: number } | { c: number; x?: number } | { a: number; x: number } | { d: 1 } | { e: 1 };

/** Does a move for the seat whose turn it is, or nothing if it isn't allowed. */
export function doMove(s: LandsState, seat: Seat, m: Record<string, unknown>): boolean {
  if (s.phase !== 'turn' || s.who !== seat) return false;
  const me = s.sides[seat];
  const them = s.sides[other(seat)];
  if (m.e === 1) {
    endTurn(s);
    return true;
  }
  if (m.d === 1) {
    if (me.sparks < DRAW_SPARKS || me.hand.length >= MOST_HAND || !me.deck.length) return false;
    me.sparks -= DRAW_SPARKS;
    draw(s, seat, 1);
    return true;
  }
  if (typeof m.l === 'number') {
    const at = me.hand.findIndex((x) => x.u === m.l && isLand(x.c));
    if (at < 0 || me.landPlayed) return false;
    const [card] = me.hand.splice(at, 1);
    me.landPlayed = true;
    if (me.lands[0] + me.lands[1] >= MOST_LANDS) draw(s, seat, 1);
    else {
      me.lands[me.kinds.indexOf(card.c - LAND)]++;
      say(s, 'l', seat, card.c);
    }
    return true;
  }
  if (typeof m.c === 'number') {
    const at = me.hand.findIndex((x) => x.u === m.c && !isLand(x.c));
    if (at < 0) return false;
    const card = me.hand[at];
    const k = CARDS[card.c];
    const pay = payFor(me, k);
    if (!pay || (isCreature(k) && me.team.length >= MOST_CREATURES)) return false;
    const need = aimOf(k);
    let aim: number | null = null;
    if (need) {
      const x = typeof m.x === 'number' ? m.x : NaN;
      const hit = x >= 0 ? find(s, x) : null;
      const good = need === 'any' ? !!hit || x === ME || x === THEM : hit?.[0] === (need === 'mine' ? seat : other(seat));
      // A creature may come with nothing to aim at; a spell may not.
      if (good) aim = x;
      else if (!isCreature(k) || (need !== 'mine' && them.team.length > 0) || need === 'any') return false;
    }
    if ((k.play ?? []).some((e) => e.do === 'return') && !isCreature(k) && (!me.lost.length || me.team.length >= MOST_CREATURES)) return false;
    me.hand.splice(at, 1);
    const w = me.kinds.indexOf(k.land);
    me.used[w] += pay.own;
    me.used[1 - w] += pay.rest;
    me.sparks -= pay.sparks;
    say(s, 'p', seat, card.c, aim === null ? 0 : aim >= 0 ? aim : wizardAt(aim === ME ? seat : other(seat)));
    const self = isCreature(k) ? (arrive(s, seat, card.c)?.u ?? 0) : 0;
    for (const e of k.play ?? []) doEffect(s, seat, e, aim, self);
    tidyUp(s);
    return true;
  }
  if (typeof m.a === 'number' && typeof m.x === 'number') {
    const k = me.team.find((x) => x.u === m.a);
    if (!k || !k.ready || k.a <= 0 || !attackTargets(them.team, k.keys).includes(m.x)) return false;
    k.ready = false;
    if (m.x === THEM) {
      say(s, 'a', seat, k.u, wizardAt(other(seat)));
      hurt(s, other(seat), k.a);
    } else {
      const foe = them.team.find((x) => x.u === m.x) as Creature;
      say(s, 'a', seat, k.u, foe.u);
      knock(s, other(seat), foe, k.a);
      if (!(k.keys & THROWS)) knock(s, seat, k, foe.a);
    }
    tidyUp(s);
    return true;
  }
  return false;
}

function startTurn(s: LandsState) {
  s.phase = 'turn';
  s.ms = TURN_MS;
  s.turn++;
  s.who = s.turn % 2 === 1 ? s.first : other(s.first);
  const me = s.sides[s.who];
  me.used = [0, 0];
  me.landPlayed = false;
  me.think = THINK_MS;
  for (const k of me.team) k.ready = !k.nap;
  say(s, 's', s.who);
  // Whoever goes first doesn't draw on their first turn.
  if (s.turn > 1) draw(s, s.who, 1);
  tidyUp(s);
}
function endTurn(s: LandsState) {
  for (const k of s.sides[s.who].team) { k.ready = false; k.nap = false; }
  if (s.turn >= LAST_TURN) {
    const [a, b] = s.sides.map((x) => x.hearts);
    finish(s, a === b ? 'draw' : a > b ? 0 : 1);
    return;
  }
  s.phase = 'rest';
  s.ms = REST_MS;
}
function startBreak(s: LandsState) {
  s.phase = 'break';
  s.pause = newBreak([s.sides[0].bot?.good ?? null, s.sides[1].bot?.good ?? null]);
}

// ---- The computer ----

const worth = (k: Creature) => k.a * 1.1 + k.h * 0.9 + (k.keys & FLIES ? k.a * 0.5 : 0) + (k.keys & GUARD ? 0.8 : 0) + (k.keys & THROWS ? 0.8 : 0) + (k.keys & BUBBLE ? 1.6 : 0) + 0.6 - (k.nap ? k.a * 0.6 : 0);
/** How good the table looks to a seat, from what it can see. */
function look(s: LandsState, seat: Seat): number {
  const me = s.sides[seat];
  const them = s.sides[other(seat)];
  if (them.hearts <= 0) return 1000;
  if (me.hearts <= 0) return -1000;
  const team = (side: Side) => side.team.reduce((n, k) => n + worth(k), 0);
  // What they could hit me for next turn matters more when hearts are low.
  const danger = them.team.reduce((n, k) => n + (k.nap ? 0 : k.a), 0) - me.team.reduce((n, k) => n + (k.keys & GUARD ? k.h : 0), 0);
  const fear = danger >= me.hearts ? 12 : danger >= me.hearts * 0.6 ? 4 : 0;
  return team(me) - team(them) * 1.05 + me.hearts * 0.45 - them.hearts * 0.62 + (me.hand.length - them.hand.length) * 1.6 + (me.lands[0] + me.lands[1]) * 1.5 + me.sparks * 0.9 - fear;
}

/** Every move a seat could make now (but not ending the turn). */
export function movesFor(s: LandsState, seat: Seat): Move[] {
  const me = s.sides[seat];
  const them = s.sides[other(seat)];
  const out: Move[] = [];
  const seen = new Set<number>();
  for (const { u, c } of me.hand) {
    if (seen.has(c)) continue;
    seen.add(c);
    if (isLand(c)) {
      if (!me.landPlayed) out.push({ l: u });
      continue;
    }
    const k = CARDS[c];
    if (!payFor(me, k) || (isCreature(k) && me.team.length >= MOST_CREATURES)) continue;
    const need = aimOf(k);
    const aims = need === null ? [] : need === 'mine' ? me.team.map((x) => x.u) : need === 'foe' ? them.team.map((x) => x.u) : [THEM, ...them.team.map((x) => x.u)];
    if (need === null || (!aims.length && isCreature(k))) out.push({ c: u });
    else out.push(...aims.map((x) => ({ c: u, x })));
  }
  for (const k of me.team) if (k.ready && k.a > 0) out.push(...attackTargets(them.team, k.keys).map((x) => ({ a: k.u, x })));
  return out;
}

/** The computer's next move: it tries each one on a copy of the table and keeps the best; a beginner often just does something. */
function computerMove(s: LandsState, seat: Seat): Move {
  const me = s.sides[seat];
  const bot = me.bot ?? STAND_IN;
  const moves = movesFor(s, seat);
  const land = moves.filter((m): m is { l: number } => 'l' in m);
  if (land.length) {
    // The kind it has less of.
    const kind = (m: { l: number }) => me.kinds.indexOf((me.hand.find((x) => x.u === m.l) as HandCard).c - LAND);
    return [...land].sort((a, b) => me.lands[kind(a)] - me.lands[kind(b)])[0];
  }
  if (!moves.length) return me.sparks >= DRAW_SPARKS + 2 && next(s) < bot.skill && me.hand.length < MOST_HAND - 2 && me.deck.length ? { d: 1 } : { e: 1 };
  if (next(s) > 0.25 + bot.skill * 0.75) {
    // A beginner's move: stop too soon, or anything that isn't silly.
    if (next(s) < 0.4) return { e: 1 };
    return moves[Math.floor(next(s) * moves.length)];
  }
  const now = look(s, seat);
  let best: Move = { e: 1 };
  let top = 0.05;
  const kept = JSON.stringify(s);
  for (const m of moves) {
    const t = JSON.parse(kept) as LandsState;
    // It can't see which card it would draw.
    if (!doMove(t, seat, m as Record<string, unknown>)) continue;
    const gain = look(t, seat) - now + ('c' in m ? 0.4 : 0);
    if (gain > top) [best, top] = [m, gain];
  }
  return best;
}

const breakRules = (s: LandsState): BreakRules => (s.solo ? { ...BREAK, ms: SOLO_BREAK_MS, longestMs: SOLO_BREAK_MS } : BREAK);

const newSide = (s: { random: number }, p: Pick, hearts: number, bot: Side['bot']): Side => ({
  hearts, sparks: 0, kinds: p.lands, lands: [0, 0], used: [0, 0], landPlayed: false, deck: fairDeck(s, p), hand: [], team: [], lost: [], tired: 0, bot, think: THINK_MS,
});

/** A wizard's deck: every card of their two lands, up to how far along the chart they are. */
export function wizardDeck(w: number): Pick {
  const z = WIZARDS[w];
  return { lands: [z.land, z.with], cards: readyDeck(z.land, z.with, (n) => (CARDS[n].win ?? -1) <= w) };
}

export const fiveLands: DuoRules<LandsState> = {
  id: 'lands',
  tickMs: 100,
  readPick,
  start({ seed, picks, bots, setup: raw }) {
    const setup = readSetup(raw);
    const s = {
      solo: bots[0] || bots[1], phase: 'break', ms: 0, turn: 0, who: 0, first: 0, sides: [], pause: null, happened: [], nextU: 1, nextN: 1, winner: null,
      random: seed >>> 0, sent: [0, 0],
    } as unknown as LandsState;
    // A pupil goes first against a wizard; friends toss for it.
    s.first = setup.kind === 'friend' && next(s) < 0.5 ? 1 : 0;
    const floor = setup.kind === 'tower' ? towerFloor(setup.floor) : null;
    const wizard = setup.kind === 'wizard' ? WIZARDS[setup.wizard] : null;
    const help = setup.kind === 'wizard' ? setup.help : 0;
    const rival = floor ?? wizard;
    const theirs = setup.kind === 'wizard' ? wizardDeck(setup.wizard) : floor ? wizardDeck(floor.wizard) : (picks[1] as Pick);
    s.sides = [
      newSide(s, readPick(picks[0]), setup.kind === 'tower' ? setup.hearts : HEARTS, bots[0] ? { ...STAND_IN } : null),
      newSide(s, theirs, rival ? Math.max(4, rival.hearts - help * HELP_HEARTS) : HEARTS, bots[1] ? { skill: rival?.skill ?? STAND_IN.skill, good: rival?.good ?? STAND_IN.good } : null),
    ];
    s.sides[0].sparks = help;
    s.sides[other(s.first)].sparks += SECOND_SPARKS;
    const guided = setup.kind === 'wizard' && !!setup.guided;
    if (guided) cheapFirst(s.sides[0].deck);
    for (const seat of [0, 1] as const) draw(s, seat, FIRST_HAND);
    s.happened = [];
    if (guided) startTurn(s);
    else startBreak(s);
    return s;
  },
  /** A Move (above), with `t`, the turn it was made in; or {skip: 1}: no question could be fetched, so it counts as answered. */
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object') return;
    const m = raw as Record<string, unknown>;
    if (m.skip === 1) {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (m.t === s.turn) doMove(s, seat, m);
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    s.sides[seat].bot = on ? { ...STAND_IN } : null;
    s.sides[seat].think = THINK_MS;
    if (s.pause) breakComputer(s.pause, seat, on ? STAND_IN.good : null);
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
      const p = s.pause;
      s.pause = null;
      for (const seat of [0, 1] as const) {
        const won = breakWon(p, seat, rules);
        s.sides[seat].sparks = Math.min(MOST_SPARKS, s.sides[seat].sparks + won);
        if (won) say(s, 'k', seat, won);
      }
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
    const me = s.sides[s.who];
    if (me.bot) {
      me.think -= ms;
      if (me.think > 0) return;
      me.think = THINK_MS;
      const m = computerMove(s, s.who) as Record<string, unknown>;
      if (!doMove(s, s.who, m)) endTurn(s);
      return;
    }
    // No clock for a pupil against the computer.
    if (s.solo) return;
    s.ms -= ms;
    if (s.ms <= 0) endTurn(s);
  },
  view(s, seat): LandsView {
    const side = (x: Side): SideView => ({
      h: x.hearts, k: x.sparks, kinds: x.kinds, l: x.lands, u: x.used, d: x.deck.length, n: x.hand.length,
      t: x.team.map((k) => [k.u, k.c, k.a, k.h, k.most, k.keys | (k.nap ? NAPS : 0) | (k.ready ? READY : 0)]),
    });
    const me = s.sides[seat];
    // Seat 1 sees the table from the other side.
    const flip = (x: number | undefined) => (seat === 1 && (x === ME || x === THEM) ? -3 - x : x);
    return {
      p: s.phase, t: s.turn, mine: s.phase === 'turn' && s.who === seat, s: s.solo || s.phase !== 'turn' ? null : Math.max(0, Math.ceil(s.ms / 1000)),
      me: { ...side(me), hand: me.hand.map((h) => [h.u, h.c]), land: !me.landPlayed }, them: side(s.sides[other(seat)]),
      q: s.pause && { mine: s.pause.answered[seat], theirs: s.pause.answered[other(seat)] },
      ev: s.happened.map(([n, what, who, a, b]) => {
        const e = [n, what, seat === 1 ? 1 - who : who] as Happened;
        if (a !== undefined) e.push(what === 'a' || what === 'h' || what === '+' ? flip(a) as number : a);
        if (b !== undefined) e.push(what === 'a' || what === 'p' ? flip(b) as number : b);
        return e;
      }),
      won: s.winner === null ? null : s.winner === 'draw' ? 'draw' : s.winner === seat ? 'me' : 'them',
    };
  },
  over(s) {
    if (s.phase !== 'over' || s.winner === null) return null;
    return {
      winner: s.winner === 'draw' ? null : s.winner,
      add: [{ sent: s.sent[0] }, { sent: s.sent[1] }],
      best: [{ hearts: s.sides[0].hearts }, { hearts: s.sides[1].hearts }],
    };
  },
};

export default fiveLands;
