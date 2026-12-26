/** One Century Club set of literacy questions. Server only: it holds the question bank, with its answers. */
import { literacySkillOfFocus } from '../literacy/focus';
import { LiteracyPack } from '../literacy/pack';
import type { FactStats } from '../maths/leitner';
import { seededRandom } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { SET_SIZE } from './config';

export function makeLiteracySet(facts: readonly FactStats[], skills: readonly string[], seed: string): Question[] {
  const ids = skills.flatMap((id) => literacySkillOfFocus(id)?.id ?? []);
  if (!ids.length) return [];
  const random = seededRandom(`century:${seed}`);
  // Each skill in turn, so a mix has something from every ladder.
  const packs = ids.map((id) => new LiteracyPack(facts, random, { skills: [id], onlyThese: true }));
  const from = Math.floor(random() * packs.length);
  return Array.from({ length: SET_SIZE }, (_, i) => packs[(from + i) % packs.length].nextQuestion()).flatMap((q, id) => (q ? [{ ...q, id }] : []));
}
