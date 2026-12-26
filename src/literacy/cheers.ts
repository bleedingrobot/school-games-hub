/** The literacy ladder's cheers: the same pop-ups as maths (src/maths/ladderCheers.ts), when a skill is halfway or ticked. */
import { focusIdOf } from '../../shared/literacy/show';
import { ladderOf, literacyProgress, type LiteracyFact, type SkillProgress } from '../../shared/literacy/skills';
import type { Cheer } from '../maths/ladderCheers';

type Facts = Iterable<Pick<LiteracyFact, 'key' | 'box' | 'attempts'>>;

/** The next skill to climb on the same ladder. */
function nextLine(all: readonly SkillProgress[], { skill }: SkillProgress): string {
  const next = all.find((p) => !p.done && ladderOf(p.skill) === ladderOf(skill));
  return next ? `Next up: ${next.skill.label}.` : 'You have finished every skill on this ladder. Amazing!';
}

export function literacyCheers(before: Facts, after: Facts): Cheer[] {
  const was = literacyProgress(before);
  const now = literacyProgress(after);
  const ticked = now.filter((p, i) => p.done && !was[i].done);
  const halfway = now.filter((p, i) => !p.done && p.secure * 2 >= p.need && was[i].secure * 2 < p.need);
  return [
    ...ticked.map((p): Cheer => ({
      kind: 'ticked',
      skillId: focusIdOf(p.skill.id),
      emoji: '✅',
      title: 'Skill ticked off!',
      line: `You ticked off ${p.skill.label}. Well done!`,
      next: nextLine(now, p),
    })),
    ...halfway.map((p): Cheer => ({
      kind: 'halfway',
      skillId: focusIdOf(p.skill.id),
      emoji: '🎉',
      title: 'Halfway there!',
      line: `You are halfway through ${p.skill.label}.`,
      next: 'Keep answering to tick it off.',
    })),
  ];
}
