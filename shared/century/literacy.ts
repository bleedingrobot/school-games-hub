/**
 * What Century Club can ask from the literacy ladders, in the same three choices as maths (choices.ts). A player climbs seven
 * ladders side by side, so "My step" is the current skill of each, "Past steps" the ticked ones and "Learn something new" the
 * skill after the current one on each. Literacy is never timed, so it is always Chill and think. The browser reads this to show
 * the choices and the server to check them; the questions themselves are made in literacySet.ts (server only).
 */
import { literacySkillOfFocus, type LiteracyFocus } from '../literacy/focus';
import { focusIdOf } from '../literacy/show';
import { ladderOf, literacyProgress, LITERACY_LADDERS, type LiteracyFact, type SkillProgress } from '../literacy/skills';
import type { CenturyView, SkillChoice } from './choices';

/** Skills are named as in a teacher's focus ("lit-long-a"), so a set's skills can never be taken for maths ones. */
const choice = (p: SkillProgress): SkillChoice => ({
  id: focusIdOf(p.skill.id),
  label: p.skill.label,
  timed: false,
  share: Math.min(1, p.secure / p.skill.types),
  ladder: LITERACY_LADDERS.find((l) => l.id === ladderOf(p.skill))!.name,
});

export function literacyView(facts: Iterable<Pick<LiteracyFact, 'key' | 'box' | 'attempts'>>, focus: LiteracyFocus | null): CenturyView {
  const progress = literacyProgress(facts);
  const todo = LITERACY_LADDERS.map((l) => progress.filter((p) => !p.done && ladderOf(p.skill) === l.id));
  // As in maths: a teacher's focus is "My step"; a student's own pick is for the games.
  const teacher = focus && focus.source !== 'student' ? focus : null;
  return {
    step: (teacher ? progress.filter((p) => teacher.skills.includes(p.skill.id)) : todo.flatMap(([now]) => now ?? [])).map(choice),
    teacherFocus: !!teacher,
    past: progress.filter((p) => p.done).map(choice).sort((a, b) => a.share - b.share),
    next: todo.flatMap(([, next]) => next ?? []).map(choice),
  };
}

export const isLiteracySet = (skills: readonly string[]): boolean => skills.length > 0 && skills.every((id) => literacySkillOfFocus(id) !== null);
