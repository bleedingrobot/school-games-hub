/** This week in literacy: who ticked a skill, who is stuck and what to teach next, on the same sheet as maths (WeekSnapshot.tsx). */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { focusIdOf } from '../../../shared/literacy/show';
import { ladderOf, LITERACY_LADDERS, type LiteracySkill } from '../../../shared/literacy/skills';
import { percent } from '../../maths/focusHelp';
import { literacyWeek } from '../literacy/rules';
import { useClassLiteracy } from '../literacy/useClassLiteracy';
import { nameFromLogin } from '../ParentReport';
import { useMyHideRealNames } from '../Students';
import { Numbers, WeekSheet } from './WeekSheet';

const yearOf = (skill: LiteracySkill) => (skill.year ? `Year ${skill.year}` : 'First six months');
const ladderName = (skill: LiteracySkill) => LITERACY_LADDERS.find((l) => l.id === ladderOf(skill))?.name;

export function LiteracyWeek({ classId, className }: { classId: string; className: string }) {
  const { data, failed } = useClassLiteracy(classId);
  const [hideReal, setHideReal] = useMyHideRealNames();
  const [now] = useState(() => Date.now());
  const week = useMemo(() => data && literacyWeek(data.students), [data]);
  const names = useMemo(() => new Map((data?.students ?? []).map((s) => [s.id, (!hideReal && nameFromLogin(s.realName)) || s.name])), [data, hideReal]);
  if (failed) return <p className="panel" role="alert">{failed}</p>;
  if (!data || !week) return <p className="panel" role="status">Loading…</p>;
  if (!data.students.length) return <p className="panel">No students in this class yet. <Link to={`/teacher/${classId}/setup`}>Add some on Class set-up.</Link></p>;
  const map = (id: string) => <Link to={`/teacher/${classId}/maths/skills?pupil=${id}`}>{names.get(id)}</Link>;
  return (
    <WeekSheet
      title={`${className}: this week in literacy`}
      now={now}
      hide={data.students.some((s) => s.realName) ? { on: hideReal, set: setHideReal } : null}
      numbers={<Numbers what="literacy" away={week.away} answers={week.answers} total={data.students.length} />}
    >
      <section aria-labelledby="week-moved">
        <h3 id="week-moved">Who ticked a skill {week.ticked.length > 0 && <span className="panel__count">{week.ticked.length}</span>}</h3>
        {week.ticked.length === 0 ? (
          <p>Nobody has ticked a literacy skill this week.</p>
        ) : (
          <ul className="week-sheet__list week-sheet__list--two">
            {week.ticked.map((t) => (
              <li key={t.id}>
                {map(t.id)} <strong className="week-sheet__up">{t.skills.length} skill{t.skills.length === 1 ? '' : 's'}</strong>
                <span className="week-sheet__detail">{t.skills.map((s) => s.label).join(' · ')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="week-stuck">
        <h3 id="week-stuck">Who is stuck {week.stuck.length > 0 && <span className="panel__count">{week.stuck.length}</span>}</h3>
        {week.stuck.length === 0 ? (
          <p>Nobody who played this week looks stuck.</p>
        ) : (
          <ul className="week-sheet__list week-sheet__list--two">
            {week.stuck.map((p) => (
              <li key={`${p.id}:${p.skill.id}`}>
                {map(p.id)} <span>{percent(p.correct, p.answers)}% right ({p.correct} of {p.answers})</span>
                <span className="week-sheet__detail">On {p.skill.label}</span>
              </li>
            ))}
          </ul>
        )}
        {week.away.length > 0 && (
          <p>
            <strong>No literacy this week:</strong> {week.away.map((id) => names.get(id)).join(', ')}
          </p>
        )}
      </section>
      <section aria-labelledby="week-teach">
        <h3 id="week-teach">What to teach next</h3>
        {week.lessons.length === 0 ? (
          <p>
            No two students are working on the same literacy skill yet, so there is no group lesson to suggest. The{' '}
            <Link to={`/teacher/${classId}/maths/skills`}>Skill map</Link> shows where each student is.
          </p>
        ) : (
          <ol className="week-sheet__lessons">
            {week.lessons.map(({ skill, pupils }) => {
              const list = (help: boolean) => pupils.filter((p) => p.needsHelp === help).map((p) => names.get(p.id)).join(', ');
              return (
                <li key={skill.id}>
                  <h4>
                    {skill.label} <span className="week-sheet__year">{yearOf(skill)} · {ladderName(skill)} · {pupils.length} students</span>
                  </h4>
                  {list(true) && <p><strong>Start with:</strong> {list(true)}</p>}
                  {list(false) && <p><strong>{list(true) ? 'Also on it:' : 'Students:'}</strong> {list(false)}</p>}
                  <p className="week-sheet__links">
                    <Link to={`/teacher/${classId}/maths?students=${pupils.map((p) => p.id).join(',')}&skill=${focusIdOf(skill.id)}`}>Set as their focus ›</Link>
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </WeekSheet>
  );
}
