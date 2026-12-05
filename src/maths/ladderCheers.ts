/**
 * Ladder cheers (James, 5 Dec 2026): pop-ups in every maths game when a pupil's ladder moves. Four kinds:
 *   'halfway' : the skill they are on is half way to being ticked off (35% of its facts secure, half the 70% that ticks it);
 *   'ticked'  : the skill they were on is ticked off (secure), or a skipped skill passed its quick check;
 *   'secure'  : another skill (one behind them, from review) turned secure;
 *   'fluent'  : a skill turned fluent (70% right and quick on two different days).
 * Each one says what's next. Worked out by comparing the pupil's skill map before and after an answer, so it uses exactly the
 * rules the skill map and the teacher's views use.
 */
import { STEP_SECURE_SHARE } from '../../shared/maths/selector';
import type { LadderSkill } from '../../shared/maths/ladder';
import type { SkillCell, StudentMap } from '../../shared/maths/skillMap';

export type CheerKind = 'halfway' | 'ticked' | 'secure' | 'fluent';

export interface Cheer {
  kind: CheerKind;
  skillId: string;
  /** Big words at the top. */
  title: string;
  /** What they did, as a sentence. */
  line: string;
  /** What's next, as a sentence. */
  next: string;
  emoji: string;
}

export const HALFWAY_SHARE = STEP_SECURE_SHARE / 2;

/** Most exciting first: only the top one or two are shown when several happen at once. */
export const ORDER: Record<CheerKind, number> = { fluent: 0, ticked: 1, secure: 2, halfway: 3 };

const isSecure = (c: SkillCell) => c.level === 'secure' || c.level === 'fluent';

/** The skill's name as it reads inside a sentence. */
export const skillName = (skill: LadderSkill) => skill.label;

function nextLine(after: StudentMap): string {
  const current = after.current;
  return current ? `Next up: ${skillName(current)}.` : 'You have finished every skill on your ladder. Amazing!';
}

/** The cheers for the change from `before` to `after` (the same pupil, one or a few answers apart), most exciting first. */
export function cheersBetween(before: StudentMap, after: StudentMap): Cheer[] {
  const was = new Map(before.stages.flatMap((s) => s.cells).map((c) => [c.skill.id, c]));
  const cheers: Cheer[] = [];
  for (const cell of after.stages.flatMap((s) => s.cells)) {
    const old = was.get(cell.skill.id);
    if (!old || cell.level === 'off' || cell.skill.inAuto === false) continue;
    const name = skillName(cell.skill);
    if (cell.level === 'fluent' && old.level !== 'fluent') {
      cheers.push({
        kind: 'fluent',
        skillId: cell.skill.id,
        emoji: '🚀',
        title: 'Super fast!',
        line: `${name} is now fluent. Right and quick on two different days!`,
        next: nextLine(after),
      });
    } else if (isSecure(cell) && !isSecure(old)) {
      const wasCurrent = old.status === 'current' || old.level === 'skipped';
      cheers.push(
        wasCurrent
          ? {
              kind: 'ticked',
              skillId: cell.skill.id,
              emoji: '✅',
              title: 'Skill ticked off!',
              line: `You ticked off ${name}. Well done!`,
              next: nextLine(after),
            }
          : {
              kind: 'secure',
              skillId: cell.skill.id,
              emoji: '⭐',
              title: 'Now secure!',
              line: `${name} is now secure. You really know it!`,
              next: 'Answer it quickly on two different days to make it fluent.',
            },
      );
    } else if (
      cell.status === 'current' &&
      cell.level === 'learning' &&
      old.share < HALFWAY_SHARE &&
      cell.share >= HALFWAY_SHARE
    ) {
      cheers.push({
        kind: 'halfway',
        skillId: cell.skill.id,
        emoji: '🎉',
        title: 'Halfway there!',
        line: `You are halfway through ${name}.`,
        next: 'Keep answering to tick it off.',
      });
    }
  }
  return cheers.sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
}

/** Cheers waiting together: a skill's lesser cheer goes once it has a bigger one ("Halfway" is old news once it's ticked off), most exciting first. */
export function mergeCheers(waiting: readonly Cheer[], fresh: readonly Cheer[]): Cheer[] {
  const all = [...waiting, ...fresh];
  const best = new Map<string, number>();
  for (const c of all) best.set(c.skillId, Math.min(best.get(c.skillId) ?? 9, ORDER[c.kind]));
  return all.filter((c) => ORDER[c.kind] === best.get(c.skillId)).sort((a, b) => ORDER[a.kind] - ORDER[b.kind]);
}
