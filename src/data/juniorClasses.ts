/**
 * The 11 junior games' class numbers for the teacher's Games tab, in one call (teacher_junior_classes,
 * docs/plans/teacher-shared/PLAN.md stage T2). Each game's fetch<Game>Class asks here: the first one starts the call and the
 * others share its answer, so opening the Games tab makes 1 call instead of 11. An answer is kept for 20 seconds.
 */
import { supabase } from '../lib/supabase';

export type JuniorGame = 'weka' | 'tui' | 'pipi' | 'korora' | 'hop' | 'lizard' | 'parrot' | 'pigeon' | 'swamphen' | 'robin' | 'beanstalk';

const KEEP_MS = 20_000;
let last: { classId: string; at: number; answer: Promise<Record<string, unknown> | null> } | null = null;

function allFor(classId: string): Promise<Record<string, unknown> | null> {
  if (last && last.classId === classId && Date.now() - last.at < KEEP_MS) return last.answer;
  const answer = Promise.resolve(supabase.rpc('teacher_junior_classes', { target_class: classId })).then(
    ({ data, error }) => (error || !data || typeof data !== 'object' ? null : (data as Record<string, unknown>)),
    () => null,
  );
  const mine = { classId, at: Date.now(), answer };
  last = mine;
  // A failed answer isn't kept, so the next look asks again.
  void answer.then((a) => { if (a === null && last === mine) last = null; });
  return answer;
}

/** One junior game's part of the class answer, or null if it couldn't be read. */
export async function juniorClass<T>(classId: string, game: JuniorGame): Promise<T | null> {
  const all = await allFor(classId);
  const part = all?.[game];
  return part && typeof part === 'object' ? (part as T) : null;
}

/** For tests: forget the kept answer. */
export function forgetJuniorClasses(): void {
  last = null;
}
