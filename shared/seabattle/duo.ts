/**
 * Sea Battle's rules for two (docs/SEABATTLE-PLAN.md), run by the live room, by the page against the computer and by the tests.
 *
 * Both sides hide their boats, then aim and throw at the same moment, volley after volley, so nobody waits for a turn. Before
 * the first volley and after every third comes a question break for both at once; right answers win pearls, which buy
 * powers. First to sink every boat wins; if both fleets go in the same volley it is a draw.
 *
 * Boats, squares and the hunting computer follow NavalGame by Ismael Leon (MIT, LICENSE beside this file).
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type BreakRules, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import {
  AIM_MS, CAPTAINS, CHEST_PEARLS, HELP_A_LOSS, HURRY_MS, MOST_HELP, MOST_PEARLS, PLACE_MS, POWERS, SEAS, SOLO_BREAK_MS, STAND_IN,
  VOLLEYS_A_BREAK, VOYAGE_FLEET, voyageLeg,
} from './config';

/** `len` squares from square `at`, across (0) or down (1). */
export interface Boat {
  len: number;
  at: number;
  down: 0 | 1;
}

/**
 * One letter for each square of a sea: `.` nothing known, `r` rock, `o` splash (missed), `x` hit, `c` an opened chest,
 * `k` a cross octopus. Only what the other side has found; `d` (a dolphin saw a boat) and `w` (it saw only water) are added.
 */
export type Marks = string;

/** A ball's landing: the square, what happened, and which ball it was. `s`: hit, and that sank the boat. `b`: bounced. */
export type Landing = [at: number, what: 'o' | 'x' | 's' | 'b' | 'c' | 'k', ball: number];

export interface Side {
  boats: Boat[];
  marks: Marks;
  /** What this side's dolphins saw in the OTHER sea: square to `d` or `w`. */
  seen: Record<string, 'd' | 'w'>;
  chests: number[];
  octopuses: number[];
  pearls: number;
  bubble: boolean;
  /** Inked: one ball fewer this volley. */
  inked: boolean;
  aims: number[];
  /** Extra balls bought for this volley, and which aimed square gets the big splash (-1: none). */
  extra: number;
  big: number;
  ready: boolean;
  /** Computer: ready when this runs out. */
  think: number;
  bot: { skill: number; good: number; fewer: number } | null;
  streak: number;
  bestStreak: number;
  hits: number;
}

export type Phase = 'place' | 'break' | 'aim' | 'fire' | 'over';

export interface SeaState {
  sea: number;
  size: number;
  balls: number;
  solo: boolean;
  phase: Phase;
  /** Time left in this phase (place, aim, fire). */
  ms: number;
  volley: number;
  sides: [Side, Side];
  pause: QuestionBreak | null;
  /** The volley being shown: each side's landings on the other's sea. */
  shots: [Landing[], Landing[]];
  winner: Seat | 'draw' | null;
  random: number;
  /** What the computer plays like, for a seat it takes over. */
  rival: { skill: number; good: number; fewer: number };
}

export interface SeaView {
  p: Phase;
  sea: number;
  size: number;
  v: number;
  /** Seconds left, or null when there is no hurry. */
  s: number | null;
  /** Balls to aim before any extra ones. */
  balls: number;
  me: { m: Marks; b: Boat[]; pearls: number; bubble: boolean; ready: boolean; inked: boolean };
  /** Their sea as I know it: boats only once sunk (all of them at the end), and the lengths still afloat. */
  them: { m: Marks; b: Boat[]; left: number[]; bubble: boolean; ready: boolean };
  /** The break: answers in so far (never how many were right). */
  q: { mine: number; theirs: number } | null;
  shots: { mine: Landing[]; theirs: Landing[] } | null;
  won: 'me' | 'them' | 'draw' | null;
}

export type Setup =
  | { kind: 'captain'; captain: number; help: number }
  | { kind: 'voyage'; leg: number; boats: number[] }
  | { kind: 'friend'; sea: number };

const whole = (v: unknown, low: number, high: number, otherwise: number) =>
  (typeof v === 'number' && Number.isInteger(v) && v >= low && v <= high ? v : otherwise);

/** What the match is about, made safe: it came from a device. */
export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.kind === 'captain') return { kind: 'captain', captain: whole(r.captain, 0, CAPTAINS.length - 1, 0), help: whole(r.help, 0, MOST_HELP, 0) };
  if (r.kind === 'voyage') {
    const boats = Array.isArray(r.boats) ? r.boats.filter((n): n is number => VOYAGE_FLEET.includes(n as number)).slice(0, VOYAGE_FLEET.length) : [];
    return { kind: 'voyage', leg: whole(r.leg, 1, 999, 1), boats: boats.length ? boats : [...VOYAGE_FLEET] };
  }
  return { kind: 'friend', sea: whole(r.sea, 0, SEAS.length - 1, 0) };
}

const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T>(s: { random: number }, list: readonly T[]): T => list[Math.floor(next(s) * list.length)];

export const cellsOf = (b: Boat, size: number): number[] => Array.from({ length: b.len }, (_, i) => b.at + i * (b.down ? size : 1));

/** On the board, all in one line. */
export function fits(b: Boat, size: number): boolean {
  const col = b.at % size;
  const row = Math.floor(b.at / size);
  return b.at >= 0 && row < size && (b.down ? row + b.len <= size : col + b.len <= size);
}

/** Every boat on the board, none over another or on a rock. */
export function goodFleet(boats: readonly Boat[], size: number, marks: Marks): boolean {
  const taken = new Set<number>();
  for (const b of boats) {
    if (!fits(b, size)) return false;
    for (const c of cellsOf(b, size)) {
      if (taken.has(c) || marks[c] === 'r') return false;
      taken.add(c);
    }
  }
  return true;
}

/** A fleet put down at random. */
export function randomFleet(lens: readonly number[], size: number, marks: Marks, random: () => number): Boat[] {
  for (;;) {
    const boats: Boat[] = [];
    for (const len of lens) {
      const spots: Boat[] = [];
      for (let at = 0; at < size * size; at++) {
        for (const down of [0, 1] as const) {
          const b = { len, at, down };
          if (fits(b, size) && goodFleet([...boats, b], size, marks)) spots.push(b);
        }
      }
      if (!spots.length) break;
      boats.push(spots[Math.floor(random() * spots.length)]);
    }
    if (boats.length === lens.length) return boats;
  }
}

const isSunk = (b: Boat, marks: Marks, size: number) => cellsOf(b, size).every((c) => marks[c] === 'x');
export const sunkBoats = (boats: readonly Boat[], marks: Marks, size: number) => boats.filter((b) => isSunk(b, marks, size));
const put = (marks: Marks, at: number, what: string) => marks.slice(0, at) + what + marks.slice(at + 1);
const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);
const beside = (c: number, size: number) => [c % size > 0 ? c - 1 : -1, c % size < size - 1 ? c + 1 : -1, c - size, c + size].filter((n) => n >= 0 && n < size * size);
/** A big splash: the square and those beside it. */
export const splashCells = (c: number, size: number) => [c, ...beside(c, size)];
/** What a dolphin sees: the square and the eight round it. */
export function dolphinCells(c: number, size: number): number[] {
  const out: number[] = [];
  for (let r = Math.floor(c / size) - 1; r <= Math.floor(c / size) + 1; r++) {
    for (let k = (c % size) - 1; k <= (c % size) + 1; k++) if (r >= 0 && r < size && k >= 0 && k < size) out.push(r * size + k);
  }
  return out;
}

/** How many balls a side throws this volley. */
export const ballsOf = (s: Pick<SeaState, 'balls'>, side: Side) => Math.max(1, s.balls - (side.inked ? 1 : 0) - (side.bot?.fewer ?? 0)) + side.extra;

/** What a seat knows of the other sea: the marks, and what its dolphins saw. */
export function known(s: SeaState, seat: Seat): Marks {
  let m = s.sides[other(seat)].marks;
  for (const [c, what] of Object.entries(s.sides[seat].seen)) if (m[Number(c)] === '.') m = put(m, Number(c), what);
  return m;
}

/**
 * The computer's next ball, from what its seat knows and nothing else. A clever one works out where the boats left could be;
 * a beginner finishes a boat it has hit (most of the time) and otherwise throws anywhere.
 */
export function chooseBall(m: Marks, size: number, left: readonly number[], sunk: ReadonlySet<number>, taken: ReadonlySet<number>, skill: number, random: () => number): number {
  const free = (c: number) => !taken.has(c) && (m[c] === '.' || m[c] === 'd' || m[c] === 'w');
  const all = Array.from({ length: size * size }, (_, c) => c).filter(free);
  if (!all.length) return -1;
  const any = (list: number[]) => list[Math.floor(random() * list.length)];
  const seen = all.filter((c) => m[c] === 'd');
  if (seen.length) return any(seen);
  const open = new Set(Array.from({ length: size * size }, (_, c) => c).filter((c) => m[c] === 'x' && !sunk.has(c)));
  if (random() < skill) {
    const score = new Array<number>(size * size).fill(0);
    for (const len of left) {
      for (let at = 0; at < size * size; at++) {
        for (const down of [0, 1] as const) {
          const b = { len, at, down };
          if (!fits(b, size)) continue;
          const cells = cellsOf(b, size);
          if (cells.some((c) => sunk.has(c) || (m[c] !== '.' && m[c] !== 'x'))) continue;
          const hits = cells.filter((c) => open.has(c)).length;
          for (const c of cells) score[c] += 1 + hits * hits * 30;
        }
      }
    }
    const best = Math.max(...all.map((c) => score[c]));
    if (best > 0) return any(all.filter((c) => score[c] === best));
  }
  if (open.size && random() < 0.55 + skill * 0.45) {
    const near = new Set<number>();
    for (const h of open) {
      for (const step of [1, size]) {
        const inLine = open.has(h - step) && (step === size || h % size > 0) ? h + step : open.has(h + step) && (step === size || h % size < size - 1) ? h - step : -1;
        if (inLine >= 0 && beside(h, size).includes(inLine) && free(inLine)) near.add(inLine);
      }
    }
    if (!near.size) for (const h of open) for (const c of beside(h, size)) if (free(c)) near.add(c);
    if (near.size) return any([...near]);
  }
  const wet = all.filter((c) => m[c] !== 'w');
  return any(wet.length ? wet : all);
}

const newSide = (boats: Boat[], marks: Marks, bot: Side['bot']): Side => ({
  boats, marks, seen: {}, chests: [], octopuses: [], pearls: 0, bubble: false, inked: false, aims: [], extra: 0, big: -1, ready: false,
  think: 0, bot, streak: 0, bestStreak: 0, hits: 0,
});

const breakRules = (s: SeaState): BreakRules => (s.solo ? { ...BREAK, ms: SOLO_BREAK_MS, longestMs: SOLO_BREAK_MS } : BREAK);

function startBreak(s: SeaState) {
  s.phase = 'break';
  s.pause = newBreak([s.sides[0].bot?.good ?? null, s.sides[1].bot?.good ?? null]);
}

function startAim(s: SeaState) {
  s.phase = 'aim';
  s.ms = AIM_MS;
  s.volley++;
  s.shots = [[], []];
  for (const side of s.sides) {
    side.aims = [];
    side.extra = 0;
    side.big = -1;
    side.ready = false;
    side.think = 1200 + next(s) * 2500;
  }
}

/** Battle stations: chests and octopuses hide in squares no boat is on. */
function startBattle(s: SeaState) {
  const sea = SEAS[s.sea];
  for (const side of s.sides) {
    const boats = new Set(side.boats.flatMap((b) => cellsOf(b, s.size)));
    const free = Array.from({ length: s.size * s.size }, (_, c) => c).filter((c) => side.marks[c] === '.' && !boats.has(c));
    const take = (n: number) => Array.from({ length: n }, () => free.splice(Math.floor(next(s) * free.length), 1)[0]);
    side.chests = take(sea.chests);
    side.octopuses = take(sea.octopuses);
    side.ready = false;
  }
  startBreak(s);
}

const sunkCells = (side: Side, size: number) => new Set(sunkBoats(side.boats, side.marks, size).flatMap((b) => cellsOf(b, size)));
const afloat = (side: Side, size: number) => side.boats.filter((b) => !isSunk(b, side.marks, size)).map((b) => b.len);

function lookWithDolphin(s: SeaState, seat: Seat, at: number) {
  const me = s.sides[seat];
  const them = s.sides[other(seat)];
  me.pearls -= POWERS.dolphin.cost;
  const cells = dolphinCells(at, s.size).filter((c) => them.marks[c] === '.');
  const boats = new Set(them.boats.flatMap((b) => cellsOf(b, s.size)));
  const found = cells.filter((c) => boats.has(c));
  // One boat square if there is any; else it is all water.
  if (found.length) me.seen[pick(s, found)] = 'd';
  else for (const c of cells) me.seen[c] = 'w';
}

/** The computer spends its pearls: never on the easiest captains' behalf in a way that feels unfair, one thing a volley. */
function computerSpends(s: SeaState, seat: Seat) {
  const side = s.sides[seat];
  if (!side.bot || side.pearls < 1 || next(s) > 0.35 + side.bot.skill * 0.6) return;
  const open = Object.values(side.seen).includes('d');
  const roll = next(s);
  if (roll < 0.3 && side.pearls >= POWERS.bubble.cost && !side.bubble) {
    side.pearls -= POWERS.bubble.cost;
    side.bubble = true;
  } else if (roll < 0.6 && !open) {
    const m = known(s, seat);
    const spots = [...m].flatMap((w, c) => (w === '.' ? [c] : []));
    if (spots.length) lookWithDolphin(s, seat, pick(s, spots));
  } else side.extra = 1;
}

/** Aims for every ball a side has left to throw: the computer's own way, or for a pupil who ran out of time, anywhere. */
function fillAims(s: SeaState, seat: Seat) {
  const side = s.sides[seat];
  const them = s.sides[other(seat)];
  const m = known(s, seat);
  const sunk = sunkCells(them, s.size);
  const skill = side.bot?.skill ?? 0;
  while (side.aims.length < ballsOf(s, side)) {
    const c = chooseBall(m, s.size, afloat(them, s.size), sunk, new Set(side.aims), skill, () => next(s));
    if (c < 0) break;
    side.aims.push(c);
  }
}

function throwAll(s: SeaState) {
  for (const seat of [0, 1] as const) {
    const side = s.sides[seat];
    if (side.bot) computerSpends(s, seat);
    fillAims(s, seat);
    side.pearls -= side.extra * POWERS.ball.cost + (side.big >= 0 ? POWERS.big.cost : 0);
    side.inked = false;
  }
  const gained: [number, number] = [0, 0];
  const inked: [boolean, boolean] = [false, false];
  for (const seat of [0, 1] as const) {
    const side = s.sides[seat];
    const them = s.sides[other(seat)];
    const boats = new Map(them.boats.flatMap((b) => cellsOf(b, s.size).map((c) => [c, b] as const)));
    const shots: Landing[] = [];
    side.aims.forEach((aim, ball) => {
      for (const c of aim === side.big ? splashCells(aim, s.size) : [aim]) {
        if (them.marks[c] !== '.') continue;
        const boat = boats.get(c);
        if (boat && them.bubble) {
          them.bubble = false;
          side.seen[c] = 'd';
          shots.push([c, 'b', ball]);
          continue;
        }
        const what = boat ? 'x' : them.chests.includes(c) ? 'c' : them.octopuses.includes(c) ? 'k' : 'o';
        them.marks = put(them.marks, c, what);
        if (what === 'c') gained[seat] += CHEST_PEARLS;
        if (what === 'k') inked[seat] = true;
        if (boat) {
          side.hits++;
          side.streak++;
          side.bestStreak = Math.max(side.bestStreak, side.streak);
        } else if (what !== 'c') side.streak = 0;
        shots.push([c, boat && isSunk(boat, them.marks, s.size) ? 's' : what, ball]);
      }
    });
    s.shots[seat] = shots;
  }
  for (const seat of [0, 1] as const) {
    const side = s.sides[seat];
    side.pearls = Math.min(MOST_PEARLS, side.pearls + gained[seat]);
    side.inked = inked[seat];
  }
  s.phase = 'fire';
  s.ms = showMs(s.shots[0]) + showMs(s.shots[1]);
}

/** How long the page takes to show one side's balls (scene.ts keeps to it). */
export const BALL_GAP_MS = 420;
export const BALL_FLY_MS = 900;
export function showMs(shots: readonly Landing[]): number {
  const balls = shots.length ? Math.max(...shots.map((l) => l[2])) + 1 : 0;
  return 500 + balls * BALL_GAP_MS + BALL_FLY_MS + (shots.some((l) => l[1] === 's') ? 1300 : 300);
}

function endVolley(s: SeaState) {
  const down = s.sides.map((side) => afloat(side, s.size).length === 0);
  if (down[0] || down[1]) {
    s.winner = down[0] && down[1] ? 'draw' : down[0] ? 1 : 0;
    s.phase = 'over';
  } else if (s.volley % VOLLEYS_A_BREAK === 0) startBreak(s);
  else startAim(s);
}

/** A seat's boats from its device, or null if they can't go there. */
function readFleet(raw: unknown, side: Side, s: SeaState): Boat[] | null {
  if (!Array.isArray(raw) || raw.length !== side.boats.length) return null;
  const boats = raw.map((r, i): Boat | null =>
    (Array.isArray(r) && Number.isInteger(r[0]) && r[0] >= 0 && (r[1] === 0 || r[1] === 1) ? { len: side.boats[i].len, at: r[0], down: r[1] } : null));
  return boats.every((b): b is Boat => !!b) && goodFleet(boats, s.size, side.marks) ? boats : null;
}

/**
 * What a device sends:
 *   {f: [[at, down], …], go?}       my boats, in the order I was given them, and that I'm ready
 *   {v, a: [squares], x, b, go?}    this volley's aims, extra balls, the big splash's square (-1: none), and throw
 *   {v, d: square}                  a dolphin, please            {v, u: 1}   a bubble, please
 *   {skip: 1}                       no question could be fetched: it counts as answered
 */
function input(s: SeaState, seat: Seat, raw: unknown) {
  if (!raw || typeof raw !== 'object') return;
  const m = raw as Record<string, unknown>;
  const me = s.sides[seat];
  if (m.skip === 1 && s.pause) {
    breakBoost(s.pause, seat, { id: '', right: false, quick: false });
    return;
  }
  if (s.phase === 'place' && !me.ready && 'f' in m) {
    const boats = readFleet(m.f, me, s);
    if (boats) me.boats = boats;
    if (boats && m.go === 1) me.ready = true;
    return;
  }
  if (s.phase !== 'aim' || me.ready || m.v !== s.volley) return;
  const spend = () => me.extra * POWERS.ball.cost + (me.big >= 0 ? POWERS.big.cost : 0);
  if (Array.isArray(m.a)) {
    const sea = s.sides[other(seat)].marks;
    me.extra = 0;
    me.big = -1;
    if (whole(m.b, 0, sea.length - 1, -1) >= 0 && me.pearls >= POWERS.big.cost && m.a.includes(m.b)) me.big = m.b as number;
    me.extra = Math.min(whole(m.x, 0, POWERS.ball.most, 0), me.pearls - spend());
    me.aims = [...new Set(m.a.filter((c): c is number => Number.isInteger(c) && sea[c as number] === '.'))].slice(0, ballsOf(s, me));
    if (!me.aims.includes(me.big)) me.big = -1;
    if (m.go === 1) me.ready = true;
  } else if (typeof m.d === 'number' && Number.isInteger(m.d) && m.d >= 0 && m.d < s.size * s.size) {
    if (me.pearls - spend() >= POWERS.dolphin.cost) lookWithDolphin(s, seat, m.d);
  } else if (m.u === 1 && !me.bubble && me.pearls - spend() >= POWERS.bubble.cost) {
    me.pearls -= POWERS.bubble.cost;
    me.bubble = true;
  }
}

export const seaBattle: DuoRules<SeaState> = {
  id: 'seabattle',
  tickMs: 100,
  /** How my boats look to my friend: three small numbers. */
  readPick: (raw) => {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return { paint: whole(r.paint, 0, 30, 0), crew: whole(r.crew, 0, 30, 0), ball: whole(r.ball, 0, 30, 0) };
  },
  start({ seed, bots, setup: raw }) {
    const setup = readSetup(raw);
    const leg = setup.kind === 'voyage' ? voyageLeg(setup.leg) : null;
    const captain = setup.kind === 'captain' ? CAPTAINS[setup.captain] : null;
    const seaNo = setup.kind === 'friend' ? setup.sea : (leg?.sea ?? captain?.sea ?? 0);
    const sea = SEAS[seaNo];
    const help = setup.kind === 'captain' ? setup.help : 0;
    const rival = leg ? { skill: leg.skill, good: leg.good, fewer: leg.boats.length < 3 ? 1 : 0 }
      : captain ? { skill: Math.max(0, captain.skill * (1 - help * HELP_A_LOSS)), good: captain.good, fewer: Math.min(Math.floor(sea.balls / 2), (captain.fewer ?? 0) + (help >= 2 ? 1 : 0)) }
        : { ...STAND_IN, fewer: 0 };
    const s: SeaState = {
      sea: seaNo, size: sea.size, balls: sea.balls, solo: bots[0] || bots[1], phase: 'place', ms: PLACE_MS, volley: 0,
      sides: [] as unknown as [Side, Side], pause: null, shots: [[], []], winner: null, random: seed >>> 0, rival,
    };
    let marks = '.'.repeat(sea.size * sea.size);
    for (let n = 0; n < sea.rocks;) {
      const c = Math.floor(next(s) * marks.length);
      if (marks[c] === 'r') continue;
      marks = put(marks, c, 'r');
      n++;
    }
    const mine = setup.kind === 'voyage' ? setup.boats : sea.boats;
    s.sides = [0, 1].map((seat) => newSide(
      randomFleet(seat === 1 && leg ? leg.boats : mine, sea.size, marks, () => next(s)), marks, bots[seat] ? { ...(seat === 1 ? rival : { ...STAND_IN, fewer: 0 }) } : null,
    )) as [Side, Side];
    return s;
  },
  input,
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    const side = s.sides[seat];
    side.bot = on ? { ...STAND_IN, fewer: 0 } : null;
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
      for (const seat of [0, 1] as const) s.sides[seat].pearls = Math.min(MOST_PEARLS, s.sides[seat].pearls + breakWon(s.pause, seat, rules));
      s.pause = null;
      startAim(s);
      return;
    }
    if (s.phase === 'fire') {
      s.ms -= ms;
      if (s.ms <= 0) endVolley(s);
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
      if (s.phase === 'aim' && a.ready !== b.ready) s.ms = Math.min(s.ms, HURRY_MS);
    }
    if (s.ms > 0 && !s.sides.every((side) => side.ready)) return;
    if (s.phase === 'place') startBattle(s);
    else throwAll(s);
  },
  view(s, seat): SeaView {
    const me = s.sides[seat];
    const them = s.sides[other(seat)];
    return {
      p: s.phase, sea: s.sea, size: s.size, v: s.volley,
      s: s.solo || (s.phase !== 'aim' && s.phase !== 'place') ? null : Math.max(0, Math.ceil(s.ms / 1000)),
      balls: Math.max(1, s.balls - (me.inked ? 1 : 0)),
      me: { m: me.marks, b: me.boats, pearls: me.pearls, bubble: me.bubble, ready: me.ready, inked: me.inked },
      them: {
        m: known(s, seat), b: s.phase === 'over' ? them.boats : sunkBoats(them.boats, them.marks, s.size), left: afloat(them, s.size), bubble: them.bubble,
        ready: them.ready,
      },
      q: s.pause && { mine: s.pause.answered[seat], theirs: s.pause.answered[other(seat)] },
      shots: s.phase === 'fire' || s.phase === 'over' ? { mine: s.shots[seat], theirs: s.shots[other(seat)] } : null,
      won: s.winner === null ? null : s.winner === 'draw' ? 'draw' : s.winner === seat ? 'me' : 'them',
    };
  },
  over(s) {
    if (s.phase !== 'over' || s.winner === null) return null;
    const sunk = (seat: Seat) => sunkBoats(s.sides[other(seat)].boats, s.sides[other(seat)].marks, s.size).length;
    const add = (seat: Seat) => ({ sunk: sunk(seat), hits: s.sides[seat].hits });
    const best = (seat: Seat) => ({ streak: s.sides[seat].bestStreak });
    return { winner: s.winner === 'draw' ? null : s.winner, add: [add(0), add(1)], best: [best(0), best(1)] };
  },
};

export default seaBattle;
