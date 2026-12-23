/**
 * A question's key from the pupils' shared maths record in words a teacher can read, for the Hardest questions page:
 * "7 × 8", "28 ÷ 4", "3 = 1 + ?", or for a made-up-each-time question its skill with one example.
 */
import { parseFactKey } from '../../shared/maths/facts';
import { LADDER, questionForKey } from '../../shared/maths/ladder';
import { skillYear } from '../../shared/maths/skillYear';
import { randomFromSeed } from '../../shared/space/random';

export function hardestWords(key: string): { question: string; topic: string | null } {
  const times = parseFactKey(key);
  if (times) return { question: `${times.a} × ${times.b}`, topic: 'Times tables' };
  const share = /^div:(\d+)\/(\d+)$/.exec(key);
  if (share) return { question: `${share[1]} ÷ ${share[2]}`, topic: 'Division facts' };
  const skill = LADDER.find((s) => s.keys.includes(key));
  const sample = (seed: string): string | null => {
    try {
      const q = questionForKey(key, 0, randomFromSeed(`hardest:${seed}:${key}`));
      return q ? [q.prompt, q.parts.join(' ')].filter(Boolean).join(' ') : null;
    } catch {
      return null;
    }
  };
  const example = sample('a');
  if (!skill) return { question: example ?? key, topic: null };
  if (!example) return { question: skill.label, topic: skillYear(skill) ? `Year ${skillYear(skill)}` : null };
  // A bare fact is the same sum every time, so the sum is the question. Anything else is made new each time: name the skill
  // and give one example.
  const fixed = [sample('b'), sample('c')].every((other) => other === example);
  if (fixed) return { question: example, topic: skill.label };
  return { question: `${skill.label}, like “${example}”`, topic: skillYear(skill) ? `Year ${skillYear(skill)}` : null };
}
