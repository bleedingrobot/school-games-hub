/**
 * Penalty Shootout's rules (docs/PENALTY-PLAN.md), run by the live match room for two friends and in the page against the
 * computer (docs/game-guide/12-two-player-live.md). Rules idea from Penalty Shootout in Arcade Games (MIT).
 *
 * Both choose a place at the same moment, in secret: one to kick, one to dive. Same place, it's saved; a different one, it's
 * a goal. Then they swap. Five kicks each, then sudden death. Right answers in the question breaks win power: a rocket shot
 * can't be stopped by a normal dive, and giant gloves cover two places (and stop rockets).
 */
import { breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoResult, DuoRules, Seat } from '../duo/types';
import {
  ANIMALS, BREAK, GLOVES_COVER, GROUNDS, HALF_TIME, HEARTS, KICK_MS, KICKS_EACH, LOOK_COUNT, LOOK_KINDS, MOST_POWER, PICK_FIRST_MS, PICK_MS, RIVALS, RIVALS_A_GROUND, SOLO_BREAK, STREAK_BREAK, SUDDEN_PAIRS,
  type DiveHabit, type KickHabit, type Rival, type Spot, type StarGoal,
} from './config';

export interface Wear { animal: number; shirt: number; ball: number; dance: number }

export type Setup = { mode: 'cup'; rival: number; ease: number } | { mode: 'streak' } | { mode: 'friend'; ground: number };

/** One kick, as it turned out. `dive` is a GLOVES_COVER number when `gloves` is on. */
export interface Kick { by: Seat; shot: Spot; rocket: boolean; dive: Spot; gloves: boolean; goal: boolean }
export interface Choice { at: Spot; power: boolean }
interface Tally { goals: number; saves: number; rockets: number; gloves: number; power: number; spots: number; row: number; bestRow: number }

export interface PenaltyState {
  setup: Setup;
  wear: [Wear, Wear];
  phase: 'break' | 'pick' | 'kick' | 'over';
  /** Time left in `pick` and `kick`. */
  ms: number;
  /** Kicks taken so far. */
  n: number;
  first: Seat;
  score: [number, number];
  /** Every kick, oldest first: 1 a goal, 0 saved. The kicker is worked out from `first`. */
  marks: number[];
  last: Kick | null;
  power: [number, number];
  choice: [Choice | null, Choice | null];
  /** Where each is pointing or looking (a bluff, or not!). */
  point: [Spot | null, Spot | null];
  /** Each seat's own last kick and dive, for the computer's habits. */
  kicked: [Spot | null, Spot | null];
  dived: [Spot | null, Spot | null];
  turns: [number, number];
  pause: QuestionBreak | null;
  computer: [boolean, boolean];
  tally: [Tally, Tally];
  hearts: number;
  random: number;
  winner: Seat | null;
}

export interface PenaltyView {
  ph: PenaltyState['phase'];
  n: number;
  /** Who kicks now. */
  by: Seat;
  sc: [number, number];
  /** The newest ten marks. */
  mk: number[];
  pw: [number, number];
  /** Seconds left to choose. */
  s: number;
  me: Choice | null;
  /** The other one has chosen. */
  them: boolean;
  /** Where the other one points. */
  pt: Spot | null;
  k: Kick | null;
  br: { a: [number, number]; r: [number, number]; s: number } | null;
  h: number;
  /** Streak Run: the rival now. */
  rv: number;
  t: Tally;
  w: Seat | null;
  wear: [Wear, Wear];
  /** The ground (GROUNDS). */
  gr: number;
}

const other = (s: Seat): Seat => (s === 0 ? 1 : 0);
const isSpot = (v: unknown): v is Spot => v === 0 || v === 1 || v === 2;
const whole = (v: unknown, below: number): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < below ? v : 0);
/** Random numbers from a number kept in the state, so the state stays plain JSON. */
const next = (s: PenaltyState): number => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const any = (s: PenaltyState): Spot => Math.floor(next(s) * 3) as Spot;
const except = (s: PenaltyState, not: Spot | null): Spot => (not === null ? any(s) : (((not + 1 + Math.floor(next(s) * 2)) % 3) as Spot));

export function readSetup(raw: unknown): Setup {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  if (r.mode === 'cup') return { mode: 'cup', rival: whole(r.rival, RIVALS.length), ease: whole(r.ease, 5) };
  if (r.mode === 'streak') return { mode: 'streak' };
  return { mode: 'friend', ground: whole(r.ground, GROUNDS.length) };
}

export function readWear(raw: unknown, seat: Seat): Wear {
  if (!raw || typeof raw !== 'object') return { animal: seat, shirt: seat, ball: 0, dance: 0 };
  const r = raw as Record<string, unknown>;
  return Object.fromEntries(LOOK_KINDS.map((k) => [k, whole(r[k], LOOK_COUNT[k])])) as unknown as Wear;
}

/** Which rival the computer is now: the cup's, or in a Streak Run a new one after each break (easy ones first). */
export const rivalNow = (setup: Setup, n: number): number =>
  setup.mode === 'cup' ? setup.rival : setup.mode === 'streak' ? Math.floor(n / STREAK_BREAK) % RIVALS.length : -1;
export const groundNow = (setup: Setup, n: number): number =>
  setup.mode === 'friend' ? setup.ground : setup.mode === 'cup' ? Math.floor(setup.rival / RIVALS_A_GROUND) : Math.floor(n / STREAK_BREAK) % GROUNDS.length;
const breakRules = (s: PenaltyState) => (s.setup.mode === 'friend' ? BREAK : SOLO_BREAK);
/** How the computer plays for a friend who dropped out: fair, and not easy to read. */
const STAND_IN: Pick<Rival, 'kicks' | 'dives' | 'sure' | 'maths' | 'spend'> = { kicks: 'fresh', dives: 'mix', sure: 0.6, maths: 0.6, spend: 0.5 };
const mind = (s: PenaltyState) => {
  const r = RIVALS[rivalNow(s.setup, s.n)] ?? STAND_IN;
  const ease = s.setup.mode === 'cup' ? s.setup.ease : 0;
  // Each loss makes a rival easier to read and slower to spend, so nobody stays stuck.
  return ease ? { ...r, sure: Math.min(0.95, r.sure + ease * 0.07), maths: Math.max(0.1, r.maths - ease * 0.12), spend: Math.max(0.1, r.spend - ease * 0.12) } : r;
};
export const kickerOf = (s: Pick<PenaltyState, 'n' | 'first'>): Seat => (s.n % 2 === 0 ? s.first : other(s.first));

function habit(s: PenaltyState, seat: Seat, what: KickHabit | DiveHabit, sure: number, mine: Spot | null): { at: Spot; look: Spot | null } {
  const keeps = next(s) < sure;
  const turn = Math.floor(s.turns[seat] / 2);
  const theirs = s.kicked[other(seat)];
  switch (what) {
    case 'left': case 'middle': case 'right': {
      const at = { left: 0, middle: 1, right: 2 }[what] as Spot;
      return { at: keeps ? at : any(s), look: null };
    }
    case 'zigzag': return { at: keeps ? (turn % 2 === 0 ? 0 : 2) : any(s), look: null };
    case 'turns': return { at: keeps ? ((turn % 3) as Spot) : any(s), look: null };
    case 'fresh': return { at: keeps ? except(s, mine) : any(s), look: null };
    case 'copy': case 'follow': return { at: keeps && theirs !== null ? theirs : any(s), look: null };
    case 'eyes': {
      const at = any(s);
      return { at, look: keeps ? at : except(s, at) };
    }
    case 'fake': {
      const at = any(s);
      return { at, look: keeps ? except(s, at) : at };
    }
    default: return { at: any(s), look: null };
  }
}

/** The computer makes up its mind the moment it's time to choose (so its eyes can give it away). */
function think(s: PenaltyState, seat: Seat) {
  const m = mind(s);
  const kicking = kickerOf(s) === seat;
  const h = habit(s, seat, kicking ? m.kicks : m.dives, m.sure, kicking ? s.kicked[seat] : s.dived[seat]);
  const power = s.power[seat] > 0 && next(s) < m.spend * 0.6;
  let at = h.at;
  if (power && !kicking) {
    // Giant gloves over the place it wanted and one more.
    const covers = SPOTS_COVERING[h.at];
    at = covers[Math.floor(next(s) * covers.length)];
  }
  s.choice[seat] = { at, power };
  s.point[seat] = h.look;
}
const SPOTS_COVERING: readonly (readonly Spot[])[] = [[0, 1], [0, 2], [1, 2]];

const good = (s: PenaltyState): [number | null, number | null] => [s.computer[0] ? mind(s).maths : null, s.computer[1] ? mind(s).maths : null];
const pause = (s: PenaltyState) => {
  s.phase = 'break';
  s.pause = newBreak(good(s));
};
function toPick(s: PenaltyState, first: boolean) {
  s.phase = 'pick';
  s.ms = first ? PICK_FIRST_MS : PICK_MS;
  s.choice = [null, null];
  s.point = [null, null];
  for (const seat of [0, 1] as const) if (s.computer[seat]) think(s, seat);
}

export const isSaved = (shot: Spot, rocket: boolean, dive: Spot, gloves: boolean): boolean => (gloves ? GLOVES_COVER[dive].includes(shot) : !rocket && shot === dive);

function kick(s: PenaltyState) {
  const by = kickerOf(s);
  const keeper = other(by);
  // Nobody chose in time: a gentle kick or dive somewhere, never a telling off.
  const shot = s.choice[by] ?? { at: any(s), power: false };
  const dive = s.choice[keeper] ?? { at: any(s), power: false };
  const goal = !isSaved(shot.at, shot.power, dive.at, dive.power);
  if (shot.power) { s.power[by]--; s.tally[by].power++; }
  if (dive.power) { s.power[keeper]--; s.tally[keeper].power++; }
  const k = s.tally[by];
  const g = s.tally[keeper];
  if (goal) {
    s.score[by]++;
    k.goals++;
    k.spots |= 1 << shot.at;
    if (shot.power) k.rockets++;
    g.row = 0;
  } else {
    g.saves++;
    g.row++;
    g.bestRow = Math.max(g.bestRow, g.row);
    if (dive.power) g.gloves++;
  }
  if (s.setup.mode === 'streak' && goal !== (by === 0)) s.hearts--;
  s.marks.push(goal ? 1 : 0);
  if (s.marks.length > 60) s.marks.splice(0, 2);
  s.last = { by, shot: shot.at, rocket: shot.power, dive: dive.at, gloves: dive.power, goal };
  s.kicked[by] = shot.at;
  s.dived[keeper] = dive.power ? null : dive.at;
  s.turns[0]++;
  s.turns[1]++;
  s.n++;
  s.phase = 'kick';
  s.ms = KICK_MS;
}

/** Undefined: play on. Null: a draw. */
export function decided(s: Pick<PenaltyState, 'n' | 'first' | 'score'>): Seat | null | undefined {
  const all = KICKS_EACH * 2;
  if (s.n <= all) {
    const left = (seat: Seat) => KICKS_EACH - (seat === s.first ? Math.ceil(s.n / 2) : Math.floor(s.n / 2));
    for (const seat of [0, 1] as const) if (s.score[seat] > s.score[other(seat)] + left(other(seat))) return seat;
    return undefined;
  }
  if (s.n % 2) return undefined;
  if (s.score[0] !== s.score[1]) return s.score[0] > s.score[1] ? 0 : 1;
  return s.n >= all + SUDDEN_PAIRS * 2 ? null : undefined;
}

function after(s: PenaltyState) {
  if (s.setup.mode === 'streak') {
    if (s.hearts <= 0 || s.n >= 400) s.phase = 'over';
    else if (s.n % STREAK_BREAK === 0) pause(s);
    else toPick(s, false);
    return;
  }
  const won = decided(s);
  if (won !== undefined) {
    s.phase = 'over';
    s.winner = won;
  } else if (s.n === HALF_TIME) pause(s);
  else toPick(s, false);
}

const tally = (): Tally => ({ goals: 0, saves: 0, rockets: 0, gloves: 0, power: 0, spots: 0, row: 0, bestRow: 0 });

export const penalty: DuoRules<PenaltyState> = {
  id: 'penalty',
  tickMs: 100,
  readPick: (raw, seat) => readWear(raw, seat),
  start({ seed, picks, bots, setup }) {
    const s: PenaltyState = {
      setup: readSetup(setup), wear: [picks[0] as Wear, picks[1] as Wear], phase: 'break', ms: 0, n: 0, first: 0, score: [0, 0], marks: [], last: null,
      power: [0, 0], choice: [null, null], point: [null, null], kicked: [null, null], dived: [null, null], turns: [0, 0], pause: null,
      computer: [bots[0], bots[1]], tally: [tally(), tally()], hearts: HEARTS, random: seed >>> 0, winner: null,
    };
    const r = RIVALS[rivalNow(s.setup, 0)];
    if (r) s.wear[1] = rivalWear(rivalNow(s.setup, 0));
    // Two friends in the same shirt: the second one plays in blue (or red), so everyone can see who is who.
    else if (s.wear[0].shirt === s.wear[1].shirt) s.wear[1] = { ...s.wear[1], shirt: s.wear[0].shirt === 1 ? 0 : 1 };
    // Against the computer the pupil kicks first; friends take it by chance.
    s.first = s.setup.mode === 'friend' && next(s) < 0.5 ? 1 : 0;
    pause(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object') return;
    // No question could be fetched (no internet): that pupil's part of the break is over, so nobody waits for it.
    if (s.pause && (raw as { skip?: unknown }).skip === s.n) s.pause.answered[seat] = BREAK.each;
    if (s.phase !== 'pick') return;
    const m = raw as { go?: unknown; power?: unknown; point?: unknown; n?: unknown };
    // A choice sent for an earlier kick that arrives late on slow wifi isn't used for this one.
    if (m.n !== s.n) return;
    if (isSpot(m.point)) s.point[seat] = m.point;
    if (isSpot(m.go) && !s.choice[seat]) s.choice[seat] = { at: m.go, power: m.power === true && s.power[seat] > 0 };
  },
  boost(s, seat, b) {
    if (!s.pause) return;
    breakBoost(s.pause, seat, b, { ...breakRules(s), settle: READ_BREAK.settle });
    // Against the computer nobody waits: once the pupil is done, its answers come at once.
    const c = s.pause.computer[other(seat)];
    if (c && s.pause.answered[seat] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 300);
  },
  computer(s, seat, on) {
    s.computer[seat] = on;
    if (s.pause) breakComputer(s.pause, seat, on ? mind(s).maths : null);
    if (on && s.phase === 'pick' && !s.choice[seat]) think(s, seat);
  },
  tick(s, ms) {
    if (s.phase === 'over') return;
    if (s.phase === 'break' && s.pause) {
      const p = s.pause;
      const over = breakTick(p, ms, () => next(s), breakRules(s));
      // The computer's second answer straight after its first, when the pupil is waiting.
      for (const seat of [0, 1] as const) {
        const c = p.computer[seat];
        if (c && p.answered[other(seat)] >= BREAK.each) c.at = Math.min(c.at, p.ms + 300);
      }
      if (!over) return;
      for (const seat of [0, 1] as const) s.power[seat] = Math.min(MOST_POWER, s.power[seat] + breakWon(p, seat, BREAK));
      s.pause = null;
      const r = rivalNow(s.setup, s.n);
      if (r >= 0) s.wear[1] = rivalWear(r);
      toPick(s, true);
      return;
    }
    s.ms -= ms;
    if (s.phase === 'pick') {
      if ((s.choice[0] && s.choice[1]) || s.ms <= 0) kick(s);
    } else if (s.ms <= 0) after(s);
  },
  view(s, seat): PenaltyView {
    return {
      ph: s.phase, n: s.n, by: s.phase === 'kick' && s.last ? s.last.by : kickerOf(s), sc: s.score, mk: s.marks.slice(-20), pw: s.power,
      s: s.phase === 'pick' ? Math.max(0, Math.ceil(s.ms / 1000)) : 0,
      me: s.choice[seat], them: !!s.choice[other(seat)], pt: s.point[other(seat)], k: s.phase === 'pick' ? null : s.last,
      br: s.pause && { a: s.pause.answered, r: s.pause.right, s: Math.max(0, Math.ceil((breakRules(s).ms - s.pause.ms) / 1000)) },
      h: s.hearts, rv: rivalNow(s.setup, s.n), t: s.tally[seat], w: s.winner, wear: s.wear, gr: groundNow(s.setup, s.n),
    };
  },
  over(s): DuoResult | null {
    if (s.phase !== 'over') return null;
    const add = (t: Tally) => ({ goals: t.goals, saves: t.saves, rockets: t.rockets, gloves: t.gloves });
    return {
      winner: s.winner, add: [add(s.tally[0]), add(s.tally[1])],
      best: [{ by: Math.max(0, s.score[0] - s.score[1]) }, { by: Math.max(0, s.score[1] - s.score[0]) }],
    };
  },
};

export const rivalWear = (n: number): Wear => {
  const r = RIVALS[n];
  return { animal: ANIMALS.indexOf(r.animal), shirt: r.shirt, ball: 0, dance: n % LOOK_COUNT.dance };
};

/** The third star against a rival: won, and did what they asked. */
export function starGoalMet(goal: StarGoal, t: Tally, won: boolean, by: number): boolean {
  switch (goal) {
    case 'saves3': return t.saves >= 3;
    case 'by2': return won && by >= 2;
    case 'rocket': return t.rockets >= 1;
    case 'gloves': return t.gloves >= 1;
    case 'allspots': return t.spots === 7;
    case 'clean': return t.bestRow >= 2;
    case 'plain': return won && t.power === 0;
    default: return t.goals >= 4;
  }
}
export type { Tally };
export default penalty;
