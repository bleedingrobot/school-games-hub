/**
 * The question break most two-player games use between rounds (docs/game-guide/12-two-player-live.md): both pupils answer
 * their own ladder questions at the same moment, so nobody sits waiting while the other thinks. Plain JSON inside the
 * game's own state.
 *
 * Fair for every year: each pupil gets the same number of questions, and the first right answer is worth the most (`worth`),
 * so a pupil with long questions who only gets to one isn't far behind. The break ends when both are done or time is up;
 * a pupil still on their first question gets a little longer.
 */
import type { DuoBoost, Seat } from './types';

export interface BreakRules {
  /** Questions each. */
  each: number;
  /** The break's length, and the longest it may run on for a pupil who hasn't answered any yet. */
  ms: number;
  longestMs: number;
  /** What 0, 1, 2… right answers win. */
  worth: readonly number[];
}

/** Two questions in 30 seconds (45 for someone still on their first): one right wins 2, both win 3. */
export const BREAK: BreakRules = { each: 2, ms: 30_000, longestMs: 45_000, worth: [0, 2, 3] };

export interface QuestionBreak {
  ms: number;
  answered: [number, number];
  right: [number, number];
  quick: [number, number];
  /** For a seat the computer plays: when its next answer comes (ms into the break) and how good it is (0 to 1). */
  computer: [{ at: number; good: number } | null, { at: number; good: number } | null];
}

/** `computer`: how often each computer-played seat is right (null for a pupil). */
export function newBreak(computer: readonly [number | null, number | null]): QuestionBreak {
  const c = (good: number | null) => (good === null ? null : { at: 5000, good });
  return { ms: 0, answered: [0, 0], right: [0, 0], quick: [0, 0], computer: [c(computer[0]), c(computer[1])] };
}

/** The computer takes (or gives back) a seat in the middle of a break. */
export function breakComputer(b: QuestionBreak, seat: Seat, good: number | null) {
  b.computer[seat] = good === null ? null : { at: b.ms + 3000, good };
}

/** A pupil's marked answer. False once they have answered all of this break's questions. */
export function breakBoost(b: QuestionBreak, seat: Seat, boost: DuoBoost, rules: BreakRules = BREAK): boolean {
  if (b.answered[seat] >= rules.each) return false;
  b.answered[seat]++;
  if (boost.right) b.right[seat]++;
  if (boost.quick) b.quick[seat]++;
  return true;
}

/** Runs the break on. True once it is over. */
export function breakTick(b: QuestionBreak, ms: number, random: () => number, rules: BreakRules = BREAK): boolean {
  b.ms += ms;
  for (const s of [0, 1] as const) {
    const c = b.computer[s];
    if (!c || b.answered[s] >= rules.each || b.ms < c.at) continue;
    b.answered[s]++;
    if (random() < c.good) b.right[s]++;
    c.at = b.ms + 4000 + random() * 5000;
  }
  if (b.answered[0] >= rules.each && b.answered[1] >= rules.each) return true;
  if (b.ms >= rules.longestMs) return true;
  return b.ms >= rules.ms && b.answered[0] > 0 && b.answered[1] > 0;
}

/** What each seat won. */
export const breakWon = (b: QuestionBreak, seat: Seat, rules: BreakRules = BREAK): number => rules.worth[Math.min(b.right[seat], rules.worth.length - 1)];
