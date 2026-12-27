/** Today's "This week" lines while the header's switch is on Literacy: counts only, never names, as for maths (../Today.tsx). */
import { Link } from 'react-router';
import { percent } from '../../maths/focusHelp';
import { hardestSkills, literacyWeek } from './rules';
import { useClassLiteracy } from './useClassLiteracy';

export function LiteracyWeekLines({ classId, members }: { classId: string; members: number }) {
  const { data, failed } = useClassLiteracy(classId);
  if (failed) return <p className="this-week__line">This week’s literacy couldn’t load.</p>;
  if (!data) return null;
  const { away, answers } = literacyWeek(data.students);
  const hardest = hardestSkills(data.students);
  return (
    <>
      {!data.open && (
        <p className="this-week__line">
          Literacy isn’t open to this class yet. <Link to={`/teacher/${classId}/maths`}>Literacy ›</Link>
        </p>
      )}
      {(data.open || answers.all > 0) && (
        <p className="this-week__line">
          Last 7 days: <strong>{data.students.length - away.length}</strong> of {members} student{members === 1 ? '' : 's'} answered literacy questions ·{' '}
          <strong>{answers.all.toLocaleString('en-NZ')}</strong> question{answers.all === 1 ? '' : 's'}
          {answers.all > 0 && (
            <>
              {' '}· <strong>{percent(answers.right, answers.all)}%</strong> right
            </>
          )}
        </p>
      )}
      {hardest.length > 0 && (
        <p className="this-week__line">
          Hardest this week: {hardest.map((h) => `${h.skill.label} (${percent(h.correct, h.answers)}%)`).join('; ')}{' '}
          <Link to={`/teacher/${classId}/maths/skills`}>Skill map ›</Link>
        </p>
      )}
    </>
  );
}
