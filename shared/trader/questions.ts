/**
 * Star Trader's maths questions (docs/TRADER-PLAN.md, sections 6 and 14). Every question comes from the pupil's shared
 * focus (`makeFocusPack` through `makeSpacePack`). The server makes a day's list when the pupil first plays that day, keeps
 * it where pupils can't read it, hands out one at a time in order, and marks each answer against the list.
 */
import { isLiteracyKey } from '../literacy/show';
import { makeRunQuestions, markQuestion, sameAnswer, type MathsContext } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';

/** How many questions a pupil gets in a day (a check on about one trade in three, laser rounds, junk). */
export const QUESTIONS_PER_DAY = 45;

export { markQuestion, sameAnswer, type MathsContext };

/**
 * A literacy day's list also holds these after the day's own: a short word with a gap for each junk run gate (a long question
 * can't be read while flying). A gate takes the one its slot picks, so the count of questions used is the same.
 */
export const GATE_QUESTIONS = 15;
/** Where the other subject's list is kept, when the pupil switches part way through a day (a day has one list a key). */
export const OTHER_SUBJECT_DAY = 1_000_000;

/** One day's list, different from each other where the focus allows. Every one can be marked. */
export function makeDayQuestions(context: MathsContext, count: number, random: () => number): Question[] {
  const gates = context.focus?.makePack ? GATE_QUESTIONS : 0;
  return makeRunQuestions(context, count + gates, random, (slot) => (slot >= count ? 3 : 0));
}

/** The question on a junk gate at this slot: a literacy list's short one, else the slot's own. */
export const gateQuestion = (list: readonly Question[], slot: number): Question | undefined =>
  list.length > QUESTIONS_PER_DAY && isLiteracyKey(list[slot]?.factKey) ? list[QUESTIONS_PER_DAY + (slot % (list.length - QUESTIONS_PER_DAY))] : list[slot];

/**
 * The numbers on a junk run's three answer gates (docs/plans/trader-flight/PLAN.md, F.1): the right answer and two near
 * misses, shuffled. A question with choices uses its own; otherwise the answer give or take 1 to 10 (in its last decimal
 * place), never below 0. Null if the question can't be marked.
 */
export function gateOptions(q: Question | undefined, random: () => number): number[] | null {
  const m = markQuestion(q);
  if (!q || !m) return null;
  const answer = m.answer;
  let others: number[];
  if (q.choices && q.choices.length >= 2) {
    others = q.choices.filter((c) => !sameAnswer(c, answer));
  } else {
    const places = (String(answer).split('.')[1] ?? '').length;
    const step = 10 ** -places;
    others = [];
    for (let d = 1; d <= 10; d++) for (const s of [-1, 1]) {
      const v = Number((answer + s * d * step).toFixed(places));
      if (v >= 0) others.push(v);
    }
  }
  const out = [answer];
  while (out.length < 3 && others.length) out.push(others.splice(Math.floor(random() * Math.min(others.length, out.length === 1 ? 6 : others.length)), 1)[0]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
