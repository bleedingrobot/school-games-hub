/**
 * A pretend Century Club server in the browser, for the preview (preview/century) and screen checks. It uses the shared
 * rules (choices, sets, checkpoints) the real `century` function uses; nothing is saved anywhere.
 */
import { centuryView, hideAnswer, makeSet, skillsFor } from '../../shared/century/choices';
import { literacyView } from '../../shared/century/literacy';
import { checkpointsPassed, DAILY_MAX, GUESS_MS, type Mode, type Pick } from '../../shared/century/config';
import { AUTO_FOCUS, type MathsFocus } from '../../shared/maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer } from '../../shared/maths/serverQuestions';
import type { Question } from '../../shared/maths/skillPack';
import type { CenturyBackend } from './CenturyPage';
import type { CenturyDay } from '../data/century';

/** `literacySet` (shared/century/literacySet.ts) makes the preview ask literacy: passed in, as it holds the question bank. */
export function trialBackend(start: { answered?: number; placement?: string; literacySet?: (facts: [], skills: readonly string[], seed: string) => Question[] } = {}): CenturyBackend {
  const focus: MathsFocus = { ...AUTO_FOCUS, ladder: { on: true, placed: 'done', placement: start.placement ?? 'tables-7', furthest: null } };
  const settings = { enabledTables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], division: true };
  const day: CenturyDay = { answered: start.answered ?? 0, literacy: 0, right_answers: 0, speed: 0, chill: 0, speed_sets: 0, chill_sets: 0, best_flame: 0, done_at: null };
  const sets = new Map<string, { questions: Question[]; answered: Set<number>; mode: Mode }>();
  let n = 0;
  return {
    loadTiming: async () => {},
    fetchMyLadder: async () => ({ facts: [], settings, focus }),
    fetchMyCentury: async () => ({
      on: true,
      today: { ...day },
      stats: { answers: 1240, days_100: 9, best_day: 150, streak: 3, best_streak: 6, full_weeks: 1, speed_sets: 60, chill_sets: 40, best_flame: 31, new_skills: 4 },
      week: ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d, i) => ({ day: d, answered: i < 2 ? 100 : i === 2 ? day.answered : 0, done: i < 2 })),
    }),
    async startSet(mode: Mode, pick: Pick, skill?: string) {
      const view = start.literacySet ? literacyView([], null) : centuryView([], focus, settings);
      const skills = skillsFor(view, mode, pick, skill);
      if (!skills) throw new Error("That can't be picked right now.");
      const seed = (++n).toString(16).padStart(16, '0');
      const questions = start.literacySet?.([], skills, seed) ?? makeSet({ facts: [], focus, settings }, skills, mode, seed);
      sets.set(seed, { questions, answered: new Set(), mode });
      return {
        seed,
        mode,
        pick,
        skills,
        questions: questions.map((q, slot) => publicQuestion(q, slot)),
        ...(mode === 'speed' ? { checks: questions.map((q, slot) => hideAnswer(seed, slot, markQuestion(q)?.answer ?? NaN)) } : {}),
        counted: day.answered,
      };
    },
    fetchMyLiteracyLadder: async () => ({ facts: [], focus: null, canChoose: true, own: null }),
    showQuestion: async (seed, slot) => sets.get(seed)!.questions[slot].end!,
    async sendAnswers(seed, items) {
      const set = sets.get(seed);
      if (!set) throw new Error('No such set.');
      const before = day.answered;
      const results = items.map(({ slot, value, ms }) => {
        const marked = markQuestion(set.questions[slot])!;
        const right = sameAnswer(value, marked.answer);
        const fresh = !set.answered.has(slot);
        set.answered.add(slot);
        const counted = fresh && (right || ms >= GUESS_MS);
        if (counted && day.answered < DAILY_MAX) {
          day.answered++;
          if (start.literacySet) day.literacy = (day.literacy ?? 0) + 1;
        }
        return { slot, right, answer: marked.answer, counted, ...endIfWrong(set.questions[slot], right) };
      });
      return { results, reached: checkpointsPassed(before, day.answered), setDone: set.answered.size >= set.questions.length, day: { ...day } };
    },
  };
}
