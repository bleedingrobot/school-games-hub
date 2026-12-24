/**
 * Tower Tussle's rules for two (docs/TUSSLE-PLAN.md), run by the live room, by the page against the computer and by the tests.
 *
 * Each round both sides are given bricks, stardust and acorns and choose a card at the same moment, so nobody waits for a turn.
 * The cards are turned over together: first everything that builds happens for both, then everything that bumps. First tower
 * to the goal wins, or knock the other one flat. Before the first round and after every fourth comes a question break for
 * both at once; right answers win stars, which buy powers.
 *
 * Three things to spend, a wall before the tower, playing or swapping a card, "play again" cards and how the computer scores
 * its cards follow ArcoMage HD by Tom Chen (MIT, LICENSE beside this file). Choosing at the same moment, the cards, stars and
 * powers are ours.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type BreakRules, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  BRICKS, CARDS, CLIMB_MOST, CLIMB_TOWER, climbFloor, FLAGS, HAND, HELP, HURRY_MS, LANDS, MOST_HELP, MOST_QUICK, MOST_STARS, MOST_STUFF, PICK_MS, POWERS,
  RIVALS, ROOFS, ROUNDS_A_BREAK, SOLO_BREAK_MS, STAND_IN, SUNSET, type Card, type Fx, type Rival,
} from './config';

type Three = [number, number, number];
export interface Castle {
  tower: number;
  wall: number;
  makers: Three;
  stuff: Three;
}
export interface Bot { skill: number; good: number; likes: Rival['likes'] }

export interface Side extends Castle {
  hand: number[];
  /** Cards this side can draw (numbers in CARDS). */
  deck: number[];
  stars: number;
  /** Quick cards played this round (paid for already). */
  quick: number[];
  /** The main card: which place in the hand, and whether it is only swapped for another. */
  pick: { slot: number; swap: boolean } | null;
  double: boolean;
  bubble: boolean;
  ready: boolean;
  /** Computer: chooses when this runs out. */
  think: number;
  bot: Bot | null;
  /** Blocks knocked off the other side: ever, and the most in one round. */
  bumped: number;
  best: number;
}

/** One side's cards as they are turned over. */
export interface Shown {
  quick: number[];
  /** The main card (-1: none), swapped for another, counted twice, behind a bubble. */
  card: number;
  swap: boolean;
  double: boolean;
  bubble: boolean;
}

export type Phase = 'break' | 'pick' | 'show' | 'over';
export interface TussleState {
  land: number;
  goal: number;
  solo: boolean;
  phase: Phase;
  ms: number;
  round: number;
  sides: [Side, Side];
  pause: QuestionBreak | null;
  shown: [Shown, Shown] | null;
  /** Both castles after the building and before the bumping (what the page shows first). */
  mid: [Castle, Castle] | null;
  /** The wind blew at the end of the round being shown. */
  wind: boolean;
  winner: Seat | 'draw' | null;
  random: number;
}

/** A castle as sent to the page: tower, wall, makers, stuff. */
export type CastleView = [tower: number, wall: number, makers: Three, stuff: Three];
export interface TussleView {
  p: Phase;
  land: number;
  goal: number;
  r: number;
  /** Seconds left, or null when there is no hurry. */
  s: number | null;
  me: { c: CastleView; hand: number[]; stars: number; ready: boolean; pick: { slot: number; swap: boolean } | null; double: boolean; bubble: boolean; quick: number[] };
  them: { c: CastleView; ready: boolean };
  q: { mine: number; theirs: number } | null;
  show: { mine: Shown; theirs: Shown; mid: { mine: CastleView; theirs: CastleView }; wind: boolean } | null;
  won: 'me' | 'them' | 'draw' | null;
}

export type Setup =
  /** `guided`: a new pupil's first match, which starts with a card to pick (no questions yet). */
  | { kind: 'rival'; rival: number; help: number; won: number[]; guided?: true }
  | { kind: 'climb'; floor: number; tower: number; won: number[] }
  | { kind: 'friend'; land: number };

const whole = (v: unknown, low: number, high: number, otherwise: number) =>
  (typeof v === 'number' && Number.isInteger(v) && v >= low && v <= high ? v : otherwise);

/** What the match is about, made safe: it came from a device. */
export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const won = Array.isArray(r.won) ? [...new Set(r.won.filter((n): n is number => whole(n, 0, RIVALS.length - 1, -1) >= 0))] : [];
  if (r.kind === 'rival') return { kind: 'rival', rival: whole(r.rival, 0, RIVALS.length - 1, 0), help: whole(r.help, 0, MOST_HELP, 0), won, ...(r.guided === true ? { guided: true as const } : {}) };
  if (r.kind === 'climb') return { kind: 'climb', floor: whole(r.floor, 1, 999, 1), tower: whole(r.tower, 1, CLIMB_MOST + 10, CLIMB_TOWER), won };
  return { kind: 'friend', land: whole(r.land, 0, LANDS.length - 1, 0) };
}

const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);
const EVERY_CARD = CARDS.map((_, i) => i);
/** The cards from the start, and the ones these rivals gave. */
export const deckOf = (won: readonly number[]) => EVERY_CARD.filter((i) => CARDS[i].win === undefined || won.includes(CARDS[i].win as number));

/** A card from the deck, never one already in the hand. */
function draw(s: TussleState, side: Pick<Side, 'deck' | 'hand'>, only: (c: Card) => boolean = () => true): number {
  let from = side.deck.filter((i) => !side.hand.includes(i) && only(CARDS[i]));
  if (!from.length) from = side.deck;
  let at = next(s) * from.reduce((n, i) => n + CARDS[i].often, 0);
  for (const i of from) if ((at -= CARDS[i].often) < 0) return i;
  return from[from.length - 1];
}
const canPay = (c: Castle, card: Card) => c.stuff[card.kind] >= card.cost;
/** A new hand, with at least two cards that can be played now. */
function deal(s: TussleState, side: Side) {
  side.hand = [];
  for (let i = 0; i < HAND; i++) side.hand.push(draw(s, side, i < 2 ? (c) => !c.quick && canPay(side, c) : undefined));
}

const castle = (c: Castle): Castle => ({ tower: c.tower, wall: c.wall, makers: [...c.makers], stuff: [...c.stuff] });
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

/** Everything a card does with its bonus, if that is true for these two castles. */
function effects(card: Card, me: Castle, them: Castle): Fx[] {
  const b = card.bonus;
  if (!b) return [card.fx];
  const yes = b.when === 'noWall' ? them.wall === 0 : b.when === 'myWallHigher' ? me.wall > them.wall
    : b.when === 'myTowerLower' ? me.tower < them.tower : me.makers[card.kind] < them.makers[card.kind];
  return yes ? [card.fx, b.fx] : [card.fx];
}
function build(c: Castle, fx: Fx, goal: number) {
  c.tower = Math.min(goal, c.tower + (fx.tower ?? 0));
  c.wall = Math.min(99, c.wall + (fx.wall ?? 0));
  for (const k of [0, 1, 2] as const) {
    c.makers[k] = Math.min(9, c.makers[k] + (fx.makers?.[k] ?? 0));
    c.stuff[k] = Math.min(MOST_STUFF, c.stuff[k] + (fx.gain?.[k] ?? 0));
  }
}
/** Knocks blocks off `c`; gives back how many came off. Taking happens to `me` too. */
function bump(c: Castle, me: Castle, fx: Fx, blocks = true): number {
  const before = c.tower + c.wall;
  if (blocks) {
    const through = Math.max(0, (fx.bump ?? 0) - c.wall);
    c.wall = Math.max(0, c.wall - (fx.bump ?? 0) - (fx.crack ?? 0));
    c.tower = Math.max(0, c.tower - through - (fx.zap ?? 0));
  }
  for (const k of [0, 1, 2] as const) {
    const got = Math.min(c.stuff[k], fx.take?.[k] ?? 0);
    c.stuff[k] -= got;
    me.stuff[k] = Math.min(MOST_STUFF, me.stuff[k] + got);
    c.makers[k] = Math.max(Math.min(1, c.makers[k]), c.makers[k] - (fx.slow?.[k] ?? 0));
  }
  return before - c.tower - c.wall;
}

const VALUE = { tower: 3.67, wall: 2.02, stuff: [1, 1.28, 1.05], maker: 18, attack: 1.08 };
/**
 * How good a card looks to the computer: what both castles would be worth after it, less what it costs (after ArcoMage HD's
 * src/ai). `likes` leans it to building or bumping.
 */
export function worth(card: Card, me: Castle, them: Castle, goal: number, likes: Rival['likes']): number {
  const a = castle(me);
  const b = castle(them);
  const all = effects(card, me, them);
  for (const fx of all) build(a, fx, goal);
  for (const fx of all) bump(b, a, fx);
  if (b.tower === 0 || a.tower >= goal) return 9999;
  const gain = (x: Castle, y: Castle) => (x.tower - y.tower) * VALUE.tower + (x.wall - y.wall) * VALUE.wall
    + [0, 1, 2].reduce((n, k) => n + (x.stuff[k] - y.stuff[k]) * VALUE.stuff[k] + (x.makers[k] - y.makers[k]) * VALUE.maker * VALUE.stuff[k], 0);
  const up = likes === 'build' ? 1.25 : 1;
  const down = (likes === 'bump' ? 1.35 : 1) * VALUE.attack;
  // A low tower is worth guarding, and a low one worth finishing.
  const danger = me.tower < 14 && (card.fx.tower || card.fx.wall) ? 8 : 0;
  const finish = them.tower + them.wall < 16 && (card.fx.bump || card.fx.zap) ? 8 : 0;
  return gain(a, me) * up - gain(b, them) * down - card.cost * VALUE.stuff[card.kind] + danger + finish;
}

const breakRules = (s: TussleState): BreakRules => (s.solo ? { ...BREAK, ms: SOLO_BREAK_MS, longestMs: SOLO_BREAK_MS } : BREAK);
function startBreak(s: TussleState) {
  s.phase = 'break';
  s.pause = newBreak([s.sides[0].bot?.good ?? null, s.sides[1].bot?.good ?? null]);
}
function startPick(s: TussleState) {
  s.phase = 'pick';
  s.ms = PICK_MS;
  s.round++;
  s.shown = null;
  s.mid = null;
  s.wind = false;
  for (const side of s.sides) {
    // The first round is played with what the land gives.
    if (s.round > 1) for (const k of [0, 1, 2] as const) side.stuff[k] = Math.min(MOST_STUFF, side.stuff[k] + side.makers[k]);
    side.quick = [];
    side.pick = null;
    side.double = false;
    side.bubble = false;
    side.ready = false;
    side.think = 1000 + next(s) * 1800;
  }
}

function playQuick(s: TussleState, side: Side, slot: number): boolean {
  const n = side.hand[slot];
  const card = CARDS[n];
  if (!card?.quick || !canPay(side, card) || side.quick.length >= MOST_QUICK) return false;
  side.stuff[card.kind] -= card.cost;
  side.quick.push(n);
  // What it gives can be spent at once; the rest waits for the cards to be turned over.
  if (card.fx.gain) build(side, { gain: card.fx.gain }, s.goal);
  side.hand[slot] = draw(s, side);
  if (side.pick?.slot === slot) side.pick = null;
  return true;
}

/** The computer's round (also for a pupil who ran out of time with nothing chosen: `skill` 0, no powers). */
function computerPicks(s: TussleState, seat: Seat, bot: Bot, powers: boolean) {
  const side = s.sides[seat];
  const them = s.sides[other(seat)];
  if (powers) {
    const keen = 0.25 + bot.skill * 0.5;
    if (side.stars >= POWERS.hand.cost && next(s) < keen && !side.hand.some((n) => canPay(side, CARDS[n]))) {
      side.stars -= POWERS.hand.cost;
      deal(s, side);
    }
    if (side.stars >= POWERS.bubble.cost && (side.tower < 12 || next(s) < 0.12) && next(s) < keen) {
      side.stars -= POWERS.bubble.cost;
      side.bubble = true;
    } else if (side.stars > POWERS.double.cost && next(s) < keen * 0.4) {
      side.stars -= POWERS.parcel.cost;
      parcel(side);
    }
    for (let slot = 0; slot < HAND; slot++) if (next(s) < 0.4 + bot.skill * 0.5) playQuick(s, side, slot);
  }
  const score = side.hand.map((n) => worth(CARDS[n], side, them, s.goal, bot.likes));
  const can = side.hand.flatMap((n, slot) => (canPay(side, CARDS[n]) ? [slot] : []));
  const spread = Math.max(20, ...score.filter((n) => n < 9999)) * (1 - bot.skill) * 1.6;
  const best = (slots: number[], sign: number) => slots.map((slot) => ({ slot, n: sign * score[slot] + (next(s) - 0.5) * spread })).sort((a, b) => b.n - a.n)[0];
  if (can.length) {
    const top = best(can, 1);
    // A clever one saves up when nothing it can pay for is any good.
    if (score[top.slot] < 4 && next(s) < bot.skill) side.pick = { slot: best([0, 1, 2, 3, 4], -1).slot, swap: true };
    else side.pick = { slot: top.slot, swap: false };
    if (powers && !side.pick.swap && side.stars >= POWERS.double.cost && score[top.slot] > 14 && next(s) < 0.3 + bot.skill * 0.6) side.double = true;
  } else side.pick = { slot: best([0, 1, 2, 3, 4], -1).slot, swap: true };
}

function parcel(side: Side) {
  const n = POWERS.parcel.each;
  build(side, { gain: [n, n, n] }, 999);
}

/** How long the page shows a round (Tussle.tsx keeps to these): the cards turning over, the building, the bumping. */
export const TURN_MS = 1500;
export const BUILD_MS = 1300;
export const BUMP_MS = 1900;
const hurts = (n: number) => { const c = CARDS[n]; return !!(c.fx.bump || c.fx.zap || c.fx.crack || c.fx.take || c.fx.slow); };
export const anyBump = (a: Shown, b: Shown, wind: boolean) => wind || [a, b].some((x) => x.quick.some(hurts) || (x.card >= 0 && !x.swap && hurts(x.card)));

function turnOver(s: TussleState) {
  for (const seat of [0, 1] as const) {
    const side = s.sides[seat];
    if (side.bot) computerPicks(s, seat, side.bot, true);
    else if (!side.pick) computerPicks(s, seat, { skill: 0, good: 0, likes: 'both' }, false);
  }
  const shown = s.sides.map((side): Shown => {
    const p = side.pick;
    const n = p ? side.hand[p.slot] : -1;
    const swap = !p || p.swap || !canPay(side, CARDS[n]);
    const double = side.double && !swap && side.stars >= POWERS.double.cost;
    if (double) side.stars -= POWERS.double.cost;
    if (!swap) side.stuff[CARDS[n].kind] -= CARDS[n].cost;
    return { quick: side.quick, card: n, swap, double, bubble: side.bubble };
  }) as [Shown, Shown];
  // Both sides' cards look at the castles as they stood when the cards were turned over, so neither side goes first.
  const before = s.sides.map(castle);
  const all = shown.map((x, seat) => {
    const them = before[other(seat as Seat)];
    const quick = x.quick.flatMap((n) => effects(CARDS[n], before[seat], them)).map((fx) => ({ ...fx, gain: undefined }));
    const main = x.card >= 0 && !x.swap ? effects(CARDS[x.card], before[seat], them) : [];
    return [...quick, ...main, ...(x.double ? main : [])];
  });
  for (const seat of [0, 1] as const) for (const fx of all[seat]) build(s.sides[seat], fx, s.goal);
  s.mid = [castle(s.sides[0]), castle(s.sides[1])];
  for (const seat of [0, 1] as const) {
    const them = s.sides[other(seat)];
    const off = all[seat].reduce((n, fx) => n + bump(them, s.sides[seat], fx, !shown[other(seat)].bubble), 0);
    s.sides[seat].bumped += off;
    s.sides[seat].best = Math.max(s.sides[seat].best, off);
  }
  const wind = LANDS[s.land].wind;
  s.wind = !!wind && s.round % wind.every === 0;
  if (wind && s.wind) for (const side of s.sides) side.wall = Math.max(0, side.wall - wind.off);
  for (const side of s.sides) if (side.pick) side.hand[side.pick.slot] = draw(s, side);
  s.shown = shown;
  s.phase = 'show';
  s.ms = TURN_MS + BUILD_MS + (anyBump(shown[0], shown[1], s.wind) ? BUMP_MS : 300);
}

function endRound(s: TussleState) {
  const [a, b] = s.sides;
  const tall = (x: Side) => x.tower >= s.goal;
  if (a.tower === 0 || b.tower === 0 || tall(a) || tall(b) || s.round >= SUNSET) {
    s.winner = a.tower > b.tower ? 0 : b.tower > a.tower ? 1 : a.wall > b.wall ? 0 : b.wall > a.wall ? 1 : 'draw';
    s.phase = 'over';
  } else if (s.round % ROUNDS_A_BREAK === 0) startBreak(s);
  else startPick(s);
}

/**
 * What a device sends, all but the first with the round `v`:
 *   {skip: 1}                 no question could be fetched: it counts as answered
 *   {v, q: slot, n}           play this quick card (`n` is the card there, so one lost on bad wifi is never played twice)
 *   {v, c: slot, w, d, go?}   my main card, swap it (w: 1), count it twice (d: 1), and that I'm ready
 *   {v, u: 'parcel' | 'hand' | 'bubble'}   a power, please
 */
function input(s: TussleState, seat: Seat, raw: unknown) {
  if (!raw || typeof raw !== 'object') return;
  const m = raw as Record<string, unknown>;
  const me = s.sides[seat];
  if (m.skip === 1 && s.pause) {
    breakBoost(s.pause, seat, { id: '', right: false, quick: false });
    return;
  }
  if (s.phase !== 'pick' || me.ready || m.v !== s.round) return;
  if ('q' in m) {
    const slot = whole(m.q, 0, HAND - 1, -1);
    if (slot >= 0 && me.hand[slot] === m.n) playQuick(s, me, slot);
  } else if ('c' in m) {
    const slot = whole(m.c, 0, HAND - 1, -1);
    if (slot < 0) {
      me.pick = null;
      me.double = false;
      return;
    }
    const swap = m.w === 1;
    if (!swap && !canPay(me, CARDS[me.hand[slot]])) return;
    me.pick = { slot, swap };
    me.double = m.d === 1 && !swap && me.stars >= POWERS.double.cost;
    if (m.go === 1) me.ready = true;
  } else if (m.u === 'parcel' && me.stars >= POWERS.parcel.cost) {
    me.stars -= POWERS.parcel.cost;
    parcel(me);
  } else if (m.u === 'hand' && me.stars >= POWERS.hand.cost) {
    me.stars -= POWERS.hand.cost;
    me.pick = null;
    deal(s, me);
  } else if (m.u === 'bubble' && !me.bubble && me.stars >= POWERS.bubble.cost) {
    me.stars -= POWERS.bubble.cost;
    me.bubble = true;
  }
  if (me.stars < POWERS.double.cost) me.double = false;
}

const see = (c: Castle): CastleView => [c.tower, c.wall, c.makers, c.stuff];

export const tussle: DuoRules<TussleState> = {
  id: 'tussle',
  tickMs: 100,
  /** How my tower looks to my friend: three small numbers. */
  readPick: (raw) => {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return { bricks: whole(r.bricks, 0, BRICKS.length - 1, 0), roof: whole(r.roof, 0, ROOFS.length - 1, 0), flag: whole(r.flag, 0, FLAGS.length - 1, 0) };
  },
  start({ seed, bots, setup: raw }) {
    const setup = readSetup(raw);
    const floor = setup.kind === 'climb' ? climbFloor(setup.floor) : null;
    const rival = setup.kind === 'rival' ? RIVALS[setup.rival] : null;
    const help = setup.kind === 'rival' ? setup.help : 0;
    const landNo = setup.kind === 'friend' ? setup.land : (floor?.land ?? rival?.land ?? 0);
    const land = LANDS[landNo];
    const s: TussleState = {
      land: landNo, goal: land.goal, solo: bots[0] || bots[1], phase: 'break', ms: 0, round: 0, sides: [] as unknown as [Side, Side], pause: null, shown: null,
      mid: null, wind: false, winner: null, random: seed >>> 0,
    };
    const them: Bot = floor ?? (rival ? { skill: Math.max(0, rival.skill * (1 - help * HELP.skill)), good: rival.good, likes: rival.likes } : STAND_IN);
    s.sides = [0, 1].map((seat): Side => {
      const mine = seat === 0;
      const won = setup.kind === 'friend' ? null : setup.won;
      const tower = setup.kind === 'climb' && mine ? setup.tower : land.tower + (mine ? 0 : (floor?.head ?? 0) + (rival?.head ?? 0) - help * HELP.head);
      const side: Side = {
        tower: clamp(tower, 6, s.goal - 10), wall: land.wall + (mine ? help * HELP.wall : 0), makers: [...land.makers], stuff: [...land.stuff],
        hand: [],
        // A rival brings its own card, so a pupil meets it before winning it.
        deck: won === null ? EVERY_CARD : mine ? deckOf(won) : deckOf([...won, ...(setup.kind === 'rival' ? [setup.rival] : [])]),
        stars: 0, quick: [], pick: null, double: false, bubble: false, ready: false, think: 0,
        bot: bots[seat] ? { ...(mine ? STAND_IN : { skill: them.skill, good: them.good, likes: them.likes }) } : null, bumped: 0, best: 0,
      };
      return side;
    }) as [Side, Side];
    for (const side of s.sides) deal(s, side);
    if (setup.kind === 'rival' && setup.guided) startPick(s);
    else startBreak(s);
    return s;
  },
  input,
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    const side = s.sides[seat];
    side.bot = on ? { ...STAND_IN } : null;
    side.think = 1500;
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
      for (const seat of [0, 1] as const) s.sides[seat].stars = Math.min(MOST_STARS, s.sides[seat].stars + breakWon(s.pause, seat, rules));
      s.pause = null;
      startPick(s);
      return;
    }
    if (s.phase === 'show') {
      s.ms -= ms;
      if (s.ms <= 0) endRound(s);
      return;
    }
    for (const side of s.sides) {
      if (!side.bot || side.ready) continue;
      side.think -= ms;
      if (side.think <= 0) side.ready = true;
    }
    // No clock for a pupil against the computer.
    if (!s.solo) {
      s.ms -= ms;
      const [a, b] = s.sides;
      if (a.ready !== b.ready) s.ms = Math.min(s.ms, HURRY_MS);
    }
    if (s.ms > 0 && !s.sides.every((side) => side.ready)) return;
    turnOver(s);
  },
  view(s, seat): TussleView {
    const me = s.sides[seat];
    const them = s.sides[other(seat)];
    const showing = (s.phase === 'show' || s.phase === 'over') && s.shown && s.mid;
    return {
      p: s.phase, land: s.land, goal: s.goal, r: s.round,
      s: s.solo || s.phase !== 'pick' ? null : Math.max(0, Math.ceil(s.ms / 1000)),
      me: { c: see(me), hand: me.hand, stars: me.stars, ready: me.ready, pick: me.pick, double: me.double, bubble: me.bubble, quick: me.quick },
      them: { c: see(them), ready: them.ready },
      q: s.pause && { mine: s.pause.answered[seat], theirs: s.pause.answered[other(seat)] },
      show: showing && s.shown && s.mid
        ? { mine: s.shown[seat], theirs: s.shown[other(seat)], mid: { mine: see(s.mid[seat]), theirs: see(s.mid[other(seat)]) }, wind: s.wind } : null,
      won: s.winner === null ? null : s.winner === 'draw' ? 'draw' : s.winner === seat ? 'me' : 'them',
    };
  },
  over(s) {
    if (s.phase !== 'over' || s.winner === null) return null;
    const add = (seat: Seat) => ({ bumped: s.sides[seat].bumped });
    const best = (seat: Seat) => ({ bump: s.sides[seat].best, tower: s.sides[seat].tower });
    return { winner: s.winner === 'draw' ? null : s.winner, add: [add(0), add(1)], best: [best(0), best(1)] };
  },
};

export default tussle;
