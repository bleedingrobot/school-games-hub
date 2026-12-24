/**
 * Builds one picture to practise. Same seed, same progress and same index always make the same
 * picture, so a test (or a teacher preview) can make it again.
 */
import { askOf, FRAME_CAPACITY, GAP_FILLED, MORE, PAIR_TYPES, pairCode, pairOf, STAGES, SUBITISING_CONFIG, slotOf, stageOf, TYPE_RANGE, flashAnswer, type Ask, type PictureActivity, type PictureType, type StageNumber, type SubitisingConfig } from './config';
import { flashMs, type Progress } from './engine';
import { gapKey, subKey } from './keys';
import { makeGapPicture, makePicture, matchCards, type Picture, type Random } from './patterns';
import { seeded } from '../seededRandom';

export interface Trial {
  activity: PictureActivity;
  /** What the pupil is asked: how many, how many empty, which has more, which two parts, or which picture is the same. */
  ask: Ask;
  stage: StageNumber;
  type: PictureType;
  n: number;
  key: string;
  picture: Picture;
  /** The whole number the student should give. */
  answer: number;
  /** How long the picture shows (milliseconds). */
  flashMs: number;
  /** The answer buttons, in order, smallest first. */
  choices: number[];
  /** "Same number": the picture on each answer button, in the order of `choices`. */
  cards?: Picture[];
  /** True when this picture comes from a finished stage (review). */
  review: boolean;
}

/** A random-number maker that isn't dull in its first few numbers. */
export function rngFor(seed: number): Random {
  const rng = seeded(Math.abs(Math.floor(seed)) % 2147483647 || 1);
  for (let i = 0; i < 5; i++) rng();
  return rng;
}

const pick = <T,>(rng: Random, items: readonly T[]): T => items[Math.floor(rng() * items.length)];

/**
 * `count` buttons in a row of whole numbers, always holding the answer and kept within `lo` to `hi`
 * where it can. Where the run starts is picked at random among the valid starts, so the answer's
 * place in the row varies. A range narrower than `count` is widened on both sides (never below 1), so
 * stage 1 shows 1 to 5 and stage 2 (4 or 5) shows a row from 1-5 up to 3-7.
 */
export function choicesFor(answer: number, lo: number, hi: number, count: number, rng: Random): number[] {
  // A range narrower than the row is widened by the shortfall on both sides, so the answer can sit in different places.
  const extra = count - (hi - lo + 1);
  if (extra > 0) {
    lo = Math.max(1, lo - extra);
    hi += extra;
  }
  const top = Math.max(hi, lo + count - 1);
  const first = Math.max(lo, answer - count + 1);
  const last = Math.min(answer, top - count + 1);
  // An answer outside the range has no valid start: end the run on it.
  const start = last < first ? Math.max(1, answer - count + 1) : first + Math.floor(rng() * (last - first + 1));
  return Array.from({ length: count }, (_, i) => start + i);
}

/** Which stage and picture type to use, and whether it's review. */
function chooseSource(progress: Progress, index: number, last: { key: string } | null, rng: Random, config: SubitisingConfig): { stage: StageNumber; type: PictureType; review: boolean } {
  const finished = progress.stages.filter((s) => s.finished && s.id !== progress.current).map((s) => s.id);
  const review = finished.length > 0 && index > 0 && rng() < (progress.stages[progress.current - 1].waiting ? config.waitingReviewShare : config.reviewShare);
  const stage = review ? pick(rng, finished) : progress.current;
  const types = stageOf(stage).types;
  if (progress.stepBack && !review) return { stage, type: types[0], review };
  // Practise the types least seen lately, so none is left out.
  const seen = progress.stages[stage - 1].seen;
  const total = (t: PictureType) => (seen[slotOf('flash', t)] ?? 0) + (seen[slotOf('gap', t)] ?? 0);
  const fewest = Math.min(...types.map(total));
  const pool = types.filter((t) => total(t) === fewest);
  const lastType = last ? last.key.split(':')[1]?.split('-')[0] : null;
  const fresh = pool.filter((t) => t !== lastType);
  return { stage, type: pick(rng, fresh.length ? fresh : pool), review };
}

/** Builds picture number `index` of a session. `last` is the previous trial, so a picture doesn't come twice in a row. */
export function buildTrial(progress: Progress, seed: number, index: number, last: { key: string } | null = null, config: SubitisingConfig = SUBITISING_CONFIG): Trial {
  const rng = rngFor(seed * 31 + index * 7919);
  for (let attempt = 0; attempt < 6; attempt++) {
    const { stage, type, review } = chooseSource(progress, index + attempt, last, rng, config);
    const def = stageOf(stage);
    const gap = def.activity === 'gap' || (def.activity === 'mixed' && rng() < 0.5);
    // Stepping back makes the numbers smaller, never bigger than the stage's lower half.
    const hi = progress.stepBack && !review ? Math.max(def.min, Math.ceil((def.min + def.max) / 2)) : def.max;
    const easy = progress.stepBack && !review;
    const n = gap ? gapFilled(type, easy ? GAP_STEP_BACK_ANSWER : FRAME_CAPACITY[type] === 20 ? 9 : GAP_MAX_ANSWER, rng) : PAIR_TYPES[type] ? pairNumber(type, easy, rng) : typeRange(type, def.min, hi, rng);
    const key = gap ? gapKey(type, n) : subKey(type, n);
    if (last && last.key === key && attempt < 5) continue;
    const picture = gap ? makeGapPicture(type, n, rng) : makePicture(type, n, rng);
    const capacity = FRAME_CAPACITY[type] ?? def.max;
    const answer = gap ? capacity - n : flashAnswer(type, n);
    const ask = askOf(gap ? 'gap' : 'flash', type);
    const low = gap ? 1 : Math.max(1, def.min - 1);
    const high = gap ? (capacity === 20 ? 9 : capacity - 1) : (TYPE_RANGE[type]?.[1] ?? def.max);
    const choices = PAIR_TYPES[type] ? pairChoices(type, n, rng) : ask === 'match' ? matchChoices(n, rng) : choicesFor(answer, low, high, config.choiceCount, rng);
    return {
      activity: gap ? 'gap' : 'flash',
      ask,
      stage,
      type,
      n,
      key,
      picture,
      answer,
      flashMs: flashMs(stage, progress.stages[stage - 1].answers, config),
      choices,
      ...(ask === 'match' ? { cards: matchCards(choices, picture, rng) } : {}),
      review,
    };
  }
  throw new Error('unreachable');
}

/** The most empty squares a student is asked for, and when stepping back. */
const GAP_MAX_ANSWER = 7;
const GAP_STEP_BACK_ANSWER = 4;

/** Counters showing in a gap picture: the type's range, keeping the answer (squares empty) at most `maxAnswer`. */
function gapFilled(type: PictureType, maxAnswer: number, rng: Random): number {
  const [fLo, fHi] = GAP_FILLED[type]!;
  const capacity = FRAME_CAPACITY[type]!;
  const lo = Math.min(fHi, Math.max(fLo, capacity - maxAnswer));
  return lo + Math.floor(rng() * (fHi - lo + 1));
}

/** The numbers a picture type can show: a five-frame holds 5, dice stop at 6, and so on. */
function typeRange(type: PictureType, min: number, max: number, rng: Random): number {
  let lo = min;
  let hi = max;
  const own = TYPE_RANGE[type];
  if (own) {
    lo = own[0];
    hi = Math.max(lo, Math.min(own[1], max));
  }
  if (type === 'doubles') return 2 * (lo / 2 + Math.floor(rng() * (Math.floor(hi / 2) - lo / 2 + 1)));
  if (type === 'five') {
    hi = Math.min(hi, 5);
  } else if (type === 'fiveplus') {
    lo = 6;
    hi = Math.min(Math.max(hi, 6), 7);
  } else if (type === 'pair' || type === 'dots') {
    lo = Math.max(lo, 2);
  }
  if (hi < lo) hi = lo;
  return lo + Math.floor(rng() * (hi - lo + 1));
}

/** How often the two pictures of "Which has more?" are the same (the research says 20 to 25%). */
const SAME_SHARE = 0.25;

/** The two numbers of a pair picture, as one (`pairCode`). Easy: smaller numbers, and further apart for "Which has more?". */
function pairNumber(type: PictureType, easy: boolean, rng: Random): number {
  const { a: ra, b: rb } = PAIR_TYPES[type]!;
  const from = ([lo, hi]: readonly [number, number]) => lo + Math.floor(rng() * ((easy ? Math.ceil((lo + hi) / 2) : hi) - lo + 1));
  if (askOf('flash', type) !== 'more') {
    let a = from(ra);
    const b = from(rb);
    // Two parts of 1 and 1 (or 2) are too small to be worth a look.
    if (type === 'parts' && a + b < 4) a = 5 - b;
    return pairCode(a, b);
  }
  if (rng() < SAME_SHARE) {
    const same = from(ra);
    return pairCode(same, same);
  }
  // Close enough to need a real look (1 to 3 apart), but clearly different when stepping back.
  const gap = easy ? 3 : 1 + Math.floor(rng() * 3);
  const small = ra[0] + Math.floor(rng() * (ra[1] - gap - ra[0] + 1));
  return rng() < 0.5 ? pairCode(small, small + gap) : pairCode(small + gap, small);
}

function shuffled<T>(rng: Random, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The answer buttons for a pair picture. */
function pairChoices(type: PictureType, code: number, rng: Random): number[] {
  const [a, b] = pairOf(code);
  const range = PAIR_TYPES[type]!;
  const ask = askOf('flash', type);
  if (ask === 'more') return [MORE.left, MORE.same, MORE.right];
  if (ask === 'parts') {
    // Other pairs near this one: one part right and the other out by one or two, and both parts moved along by one.
    const fits = ([p, q]: readonly [number, number]) => p >= range.a[0] && p <= range.a[1] && q >= range.b[0] && q <= range.b[1];
    const near = ([[a + 1, b - 1], [a - 1, b + 1], [a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1], [a + 2, b], [a, b + 2], [a - 2, b], [a, b - 2]] as const).filter(fits);
    return shuffled(rng, [code, ...shuffled(rng, near).slice(0, 3).map(([p, q]) => pairCode(p, q))]);
  }
  // Equal groups and rows: one group more or fewer, one more or fewer in each, so counting on by ones gives nothing away.
  const right = a * b;
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, right + 1, right - 1, right + 2].filter((v, i, all) => v !== right && v > 1 && all.indexOf(v) === i);
  return [right, ...shuffled(rng, near).slice(0, 4)].sort((p, q) => p - q);
}

/** Three numbers for "Same number": the right one and two close to it, in any order. */
function matchChoices(n: number, rng: Random): number[] {
  const near = [n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 3 && v <= 10);
  return shuffled(rng, [n, ...shuffled(rng, near).slice(0, 2)]);
}

export { STAGES };
