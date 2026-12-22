/**
 * Doodle Dash's rules for the shared match room (docs/game-guide/12-two-player-live.md, docs/DOODLEDASH-PLAN.md). A question
 * break for both at once, then two words: both draw the same word at the same moment, and the first drawing Nib can guess
 * takes the most points. A device says "Nib got it" with its drawing, and the room asks its own copy of Nib before believing it.
 * The Marathon is the same rules with nobody in the other seat.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoNumbers, DuoRules, Seat } from '../duo/types';
import { gotIt, guesses, look } from './brain';
import {
  BREAK_EVERY, EASE_MS, FIRST, HATS, MARATHON, MAX_EASE, MAX_EXTRA, MAX_POTS, PENS, QUICK_MS, RIVALS, SECOND, STAND_IN, TIME, TRICKS, TWISTS, WORDS_IN, pageOf,
  type Hat, type Look, type PageId, type Pen, type Trick, type Twist,
} from './config';
import { inkLength, inkText, readInk, MAX_POINTS, MAX_STROKES, type Stroke } from './ink';
import { SAMPLES } from './samples';
import { LEVELS } from './words';

interface Side {
  /** The drawing so far, as text (ink.ts). */
  ink: string;
  /** Ms from the start of drawing to Nib's guess, or null. */
  done: number | null;
  /** Tricks used on this word. */
  used: Trick[];
  /** Ink covers their page until this moment of the word. */
  splatUntil: number;
  /** What Nib thought it was at the end (a word, or -1 for no idea). */
  thought: number;
  points: number;
  pots: number;
  /** Added up over the match. */
  words: number;
  quick: number;
  fast: number;
}

/** The computer's plan for this word: one of the real drawings, drawn stroke by stroke. */
interface Bot {
  sample: number;
  startAt: number;
  endAt: number;
  gets: boolean;
  splatAt: number;
}

export interface DashState {
  page: PageId;
  twist: Twist;
  rival: number | null;
  ease: number;
  marathon: boolean;
  /** The words of the match, in order. */
  deck: number[];
  /** Which word this is (from 0), and how many there are. */
  n: number;
  of: number;
  part: 'break' | 'ready' | 'draw' | 'show';
  /** Ms gone in this part, and when this word's drawing ends. */
  ms: number;
  ends: number;
  /** Drawings are shown to the other one a couple of times a second. */
  peeped: number;
  pause: QuestionBreak | null;
  sides: [Side, Side];
  bots: [Bot | null, Bot | null];
  computer: [boolean, boolean];
  /** What the other device was last shown of each drawing. */
  shown: [string, string];
  hearts: number;
  checked: [number, number];
  random: number;
  over: { winner: Seat | null } | null;
}

export type DashMove =
  | ['i', n: number, ink: string]
  | ['g', n: number, ink: string, ms: number]
  | ['t', n: number, trick: Trick]
  | 'pass';

export interface DashView {
  p: DashState['part'];
  page: PageId;
  tw: Twist;
  n: number;
  of: number;
  w: number;
  /** Seconds left in this part. */
  s: number;
  pts: [number, number];
  /** Ink pots, tricks used on this word, and whether Nib got each drawing (ms). */
  pots: number;
  used: Trick[];
  /** Tricks the other one has used: only the splat matters to me. */
  splat: number;
  done: [number | null, number | null];
  q?: { a: [number, number]; s: number };
  /** The other one's drawing; while both are shown, mine too, and what Nib thought each was. */
  ink: string;
  mine?: string;
  th?: [number, number];
  /** The Marathon's hearts. */
  h?: number;
}

const next = (s: DashState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let v = s.random;
  v = Math.imul(v ^ (v >>> 15), v | 1);
  v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
  return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
};
const setupOf = (raw: unknown) => {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { rival?: unknown; ease?: unknown; page?: unknown; marathon?: unknown };
  const rival = Number.isInteger(s.rival) && RIVALS[s.rival as number] ? (s.rival as number) : null;
  const ease = Math.min(MAX_EASE, Math.max(0, Math.floor(Number(s.ease) || 0)));
  return { rival, ease, marathon: s.marathon === true, page: rival === null ? pageOf(s.page).id : RIVALS[rival].page };
};
const newSide = (): Side => ({ ink: '', done: null, used: [], splatUntil: 0, thought: -1, points: 0, pots: 0, words: 0, quick: 0, fast: 0 });
const levelOf = (s: DashState, seat: Seat) => (seat === 1 && s.rival !== null ? RIVALS[s.rival] : STAND_IN);
const goods = (s: DashState): [number | null, number | null] => [s.computer[0] ? levelOf(s, 0).good : null, s.computer[1] ? levelOf(s, 1).good : null];

/** Words for a match: mixed up, the easier ones first, none twice. */
function dealWords(s: DashState, count: number, hardest: number) {
  const pool = LEVELS.flatMap((l, w) => (l <= hardest ? [{ w, at: next(s) + (l - 1) * 0.25 }] : []));
  return pool.sort((a, b) => a.at - b.at).slice(0, count).map((p) => p.w);
}

function newWord(s: DashState) {
  const every = s.marathon ? MARATHON.breakEvery : BREAK_EVERY;
  s.ms = 0;
  s.sides.forEach((d) => Object.assign(d, { ink: '', done: null, used: [], splatUntil: 0, thought: -1 }));
  s.shown = ['', ''];
  s.peeped = 0;
  s.checked = [-1000, -1000];
  s.bots = [null, null];
  s.ends = s.marathon ? Math.max(MARATHON.leastMs, MARATHON.firstMs - s.n * MARATHON.lessMs) : TIME.draw;
  const set = pageOf(s.page).twist;
  s.twist = set ?? TWISTS[Math.floor(next(s) * TWISTS.length)];
  if (s.n % every === 0 && s.n < s.of) {
    s.part = 'break';
    s.pause = newBreak(goods(s));
  } else s.part = 'ready';
}

/** Plans the computer's drawing from now on. */
function plan(s: DashState, seat: Seat) {
  if (s.marathon) return;
  const l = levelOf(s, seat);
  const slow = seat === 1 && s.rival !== null ? s.ease * EASE_MS : 0;
  const hard = 1 + (LEVELS[s.deck[s.n]] - 1) * 0.08;
  const startAt = s.ms + 700 + next(s) * 900;
  s.bots[seat] = {
    sample: Math.floor(next(s) * SAMPLES[s.deck[s.n]].length), startAt, endAt: Math.max(startAt + 2500, (l.ms * hard + slow) * (0.78 + next(s) * 0.44)),
    gets: next(s) < l.sure, splatAt: next(s) < l.splat ? 2500 + next(s) * 5000 : Infinity,
  };
  // JSON has no Infinity: never is a day away.
  const b = s.bots[seat] as Bot;
  if (b.splatAt === Infinity) b.splatAt = 86_400_000;
  s.sides[seat].ink = '';
}

/** The first part of a drawing, as if the pen were still moving. */
export function partOf(strokes: readonly Stroke[], share: number): Stroke[] {
  let left = Math.ceil(strokes.reduce((n, k) => n + k.length, 0) * Math.max(0, Math.min(1, share)));
  const out: Stroke[] = [];
  for (const k of strokes) {
    if (left <= 0) break;
    out.push(k.slice(0, left));
    left -= k.length;
  }
  return out;
}

/** Fewer points, for showing on the other screen: about 160 at most, however long the drawing. */
export function thin(text: string, most = 160): string {
  const strokes = readInk(text) ?? [];
  const points = strokes.reduce((n, k) => n + k.length, 0);
  if (points <= most) return text;
  const step = Math.ceil(points / most);
  return inkText(strokes.map((k) => k.filter((_, i) => i % step === 0 || i === k.length - 1)));
}

function splat(s: DashState, from: Seat) {
  const to = s.sides[from ? 0 : 1];
  if (to.done === null) to.splatUntil = s.ms + TIME.splat;
}

function finished(s: DashState, seat: Seat, ms: number) {
  const d = s.sides[seat];
  if (d.done !== null) return;
  d.done = Math.max(TIME.soonest, Math.round(ms));
  d.thought = s.deck[s.n];
  // The other one gets a little longer, never more than the word had.
  s.ends = Math.min(s.ends, s.ms + (s.marathon ? 0 : TIME.closing));
}

function endWord(s: DashState) {
  const word = s.deck[s.n];
  const [a, b] = s.sides;
  const last = s.n >= s.of - 1 && !s.marathon ? 2 : 1;
  const first = a.done !== null && b.done !== null ? (a.done === b.done ? null : a.done < b.done ? 0 : 1) : a.done !== null ? 0 : b.done !== null ? 1 : null;
  s.sides.forEach((d, i) => {
    if (d.done === null) {
      const sure = look(readInk(d.ink) ?? []);
      d.thought = sure ? (guesses(sure, 2).find((g) => g.word !== word)?.word ?? -1) : -1;
      return;
    }
    d.words++;
    if (d.done <= QUICK_MS) d.quick++;
    d.fast = d.fast ? Math.min(d.fast, d.done) : d.done;
    d.points += s.marathon ? 1 : last * (first === null || first === i ? FIRST : SECOND);
  });
  if (s.marathon && a.done === null) s.hearts--;
  s.part = 'show';
  s.ms = 0;
  s.bots = [null, null];
  s.shown = [thin(a.ink), thin(b.ink)];
}

function afterShow(s: DashState) {
  const [a, b] = s.sides;
  s.n++;
  if (s.marathon) {
    if (s.hearts <= 0 || s.n >= s.of) s.over = { winner: null };
  } else if (s.n >= s.of) {
    // Level at the end: one more word, twice at most.
    if (a.points === b.points && s.of < s.deck.length) s.of++;
    else s.over = { winner: a.points === b.points ? null : a.points > b.points ? 0 : 1 };
  }
  // The last word stays on show under the result.
  if (s.over) s.n--;
  else newWord(s);
}

const isLook = (raw: unknown): raw is Look => !!raw && typeof raw === 'object' && PENS.includes((raw as Look).pen) && HATS.includes((raw as Look).hat);

export const doodledash: DuoRules<DashState> = {
  id: 'doodledash',
  tickMs: 100,
  // A whole drawing, and the words round it.
  maxMessage: MAX_POINTS * 3 + MAX_STROKES + 120,
  readPick: (raw, seat): Look => (isLook(raw) ? { pen: raw.pen, hat: raw.hat } : { pen: (seat ? 'red' : 'navy') as Pen, hat: 'none' as Hat }),
  start({ seed, bots, setup }) {
    const { rival, ease, marathon, page } = setupOf(setup);
    const s: DashState = {
      page, twist: 'plain', rival, ease, marathon, deck: [], n: 0, of: marathon ? MARATHON.most : rival === null ? WORDS_IN.friend : WORDS_IN.solo,
      part: 'ready', ms: 0, ends: TIME.draw, peeped: 0, pause: null, sides: [newSide(), newSide()], bots: [null, null], computer: [...bots], shown: ['', ''],
      hearts: MARATHON.hearts, checked: [-1000, -1000], random: seed >>> 0, over: null,
    };
    s.deck = dealWords(s, marathon ? s.of : s.of + MAX_EXTRA, rival === null ? 3 : RIVALS[rival].words);
    s.of = Math.min(s.of, s.deck.length);
    newWord(s);
    return s;
  },
  input(s, seat, raw) {
    // No question could be fetched: it counts as answered, so nobody waits for it.
    if (raw === 'pass') {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (!Array.isArray(raw) || raw[1] !== s.n || s.part !== 'draw') return;
    const d = s.sides[seat];
    if (raw[0] === 't') {
      const trick = raw[2] as Trick;
      if (!TRICKS.includes(trick) || d.used.includes(trick) || d.pots < 1 || d.done !== null || (s.marathon && trick === 'splat')) return;
      d.pots--;
      d.used.push(trick);
      if (trick === 'splat') splat(s, seat);
      return;
    }
    if ((raw[0] !== 'i' && raw[0] !== 'g') || d.done !== null) return;
    const strokes = readInk(raw[2]);
    if (!strokes) return;
    d.ink = raw[2] as string;
    // Nib looks at most three times a second for each seat, however often a device asks.
    if (raw[0] !== 'g' || s.ms - s.checked[seat] < 300 || s.ms < TIME.soonest || inkLength(strokes) < 0.3) return;
    s.checked[seat] = s.ms;
    if (!gotIt(look(strokes), s.deck[s.n], s.ms / 1000, d.used.includes('kind'))) return;
    const said = typeof raw[3] === 'number' && Number.isFinite(raw[3]) ? raw[3] : s.ms;
    finished(s, seat, Math.max(s.ms - TIME.lag, Math.min(s.ms, said)));
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    s.computer[seat] = on;
    s.bots[seat] = null;
    if (s.pause) breakComputer(s.pause, seat, on ? levelOf(s, seat).good : null);
    if (on && s.part === 'draw' && s.sides[seat].done === null) plan(s, seat);
  },
  tick(s, ms) {
    if (s.over) return;
    if (s.pause) {
      // A pupil who has finished never waits for a computer player to think. In the Marathon there is nobody else.
      for (const i of [0, 1] as const) {
        const c = s.pause.computer[i];
        const o = i ? 0 : 1;
        if (c && !s.computer[o] && s.pause.answered[o] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 200);
      }
      if (!breakTick(s.pause, ms, () => next(s))) return;
      for (const i of [0, 1] as const) s.sides[i].pots = Math.min(MAX_POTS, s.sides[i].pots + breakWon(s.pause, i));
      s.pause = null;
      s.part = 'ready';
      s.ms = 0;
      return;
    }
    s.ms += ms;
    if (s.part === 'ready') {
      if (s.ms < TIME.ready) return;
      s.part = 'draw';
      s.ms = 0;
      for (const i of [0, 1] as const) if (s.computer[i]) plan(s, i);
      return;
    }
    if (s.part === 'show') {
      if (s.ms >= TIME.show) afterShow(s);
      return;
    }
    for (const i of [0, 1] as const) {
      const b = s.bots[i];
      const d = s.sides[i];
      if (!b || d.done !== null) continue;
      if (s.ms < d.splatUntil) {
        // A splat holds the computer up too.
        b.endAt += ms;
        b.startAt += ms;
        continue;
      }
      if (s.ms >= b.splatAt && d.pots > 0) {
        b.splatAt = 86_400_000;
        d.pots--;
        splat(s, i);
      }
      const share = (s.ms - b.startAt) / (b.endAt - b.startAt);
      d.ink = inkText(partOf(readInk(SAMPLES[s.deck[s.n]][b.sample]) as Stroke[], b.gets ? share : Math.min(0.6, share)));
      if (share >= 1 && b.gets) finished(s, i, s.ms);
    }
    if (s.ms - s.peeped >= 500) {
      s.peeped = s.ms;
      s.shown = [thin(s.sides[0].ink), thin(s.sides[1].ink)];
    }
    const [a, b] = s.sides;
    const all = a.done !== null && (s.marathon || b.done !== null);
    // A drawing on its way over slow wifi may still be the first one.
    if (s.ms >= s.ends + (all ? 0 : TIME.lag / 2) || (all && s.ms >= Math.max(a.done ?? 0, b.done ?? 0) + TIME.lag)) endWord(s);
  },
  view(s, seat): DashView {
    const other = seat ? 0 : 1;
    const me = s.sides[seat];
    const lasts = s.part === 'ready' ? TIME.ready : s.part === 'show' ? TIME.show : s.ends;
    return {
      p: s.part, page: s.page, tw: s.twist, n: s.n, of: s.of, w: s.part === 'break' ? -1 : s.deck[s.n], s: Math.max(0, Math.ceil((lasts - s.ms) / 1000)),
      pts: [s.sides[0].points, s.sides[1].points], pots: me.pots, used: me.used, splat: s.part === 'draw' && me.splatUntil > s.ms ? 1 : 0, done: [s.sides[0].done, s.sides[1].done],
      ink: s.part === 'draw' || s.part === 'show' ? s.shown[other] : '',
      ...(s.pause ? { q: { a: s.pause.answered, s: Math.floor(s.pause.ms / 1000) } } : {}),
      ...(s.part === 'show' ? { mine: s.shown[seat], th: [s.sides[0].thought, s.sides[1].thought] as [number, number] } : {}),
      ...(s.marathon ? { h: s.hearts } : {}),
    };
  },
  over(s) {
    if (!s.over) return null;
    const add = (d: Side): DuoNumbers => ({ words: d.words, quick: d.quick, points: d.points });
    const least = (d: Side): DuoNumbers => (d.fast ? { fast: Math.round(d.fast / 100) / 10 } : ({} as DuoNumbers));
    return { winner: s.over.winner, add: [add(s.sides[0]), add(s.sides[1])], least: [least(s.sides[0]), least(s.sides[1])] };
  },
};

export default doodledash;
