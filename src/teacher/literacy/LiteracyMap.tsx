/**
 * The Skill map while the teacher is looking at literacy: one row for each student, one column for each literacy ladder, with the
 * skill they are on and how many are ticked. A student's name opens all their ladders; a skill opens a focus on it for them.
 */
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { focusIdOf } from '../../../shared/literacy/show';
import { LITERACY_LADDERS } from '../../../shared/literacy/skills';
import type { LiteracyStudent } from '../../data/literacy';
import { LadderLists } from '../../literacy/LiteracyLadder';
import { nameFromLogin } from '../ParentReport';
import { HideRealNamesBox, useMyHideRealNames } from '../Students';
import { useTeacherClass } from '../TeacherClass';
import { literacyFocusText, placesOf } from './rules';
import { useClassLiteracy } from './useClassLiteracy';
import './literacy.css';

export function LiteracyMap() {
  const { classId } = useTeacherClass();
  return classId ? <ClassMap key={classId} classId={classId} /> : null;
}

function ClassMap({ classId }: { classId: string }) {
  const { data, failed } = useClassLiteracy(classId);
  const [hideReal, setHideReal] = useMyHideRealNames();
  const [params] = useSearchParams();
  const [open, setOpen] = useState<string | null>(params.get('pupil'));
  if (failed) return <p className="panel" role="alert">{failed}</p>;
  if (!data) return <p className="panel" role="status">Loading…</p>;
  if (!data.students.length) return <p className="panel">No students in this class yet. <Link to={`/teacher/${classId}/setup`}>Add some on Class set-up.</Link></p>;
  const nameOf = (s: LiteracyStudent) => (!hideReal && nameFromLogin(s.realName)) || s.name;
  const picked = data.students.find((s) => s.id === open);
  return (
    <>
      <section className="panel" aria-labelledby="lit-map-title">
        <h2 id="lit-map-title" className="panel__title">Literacy skill map</h2>
        <p className="class-panel__hint">
          The skill each student is on, and how many they have ticked. Tap a name to see every skill, or a skill to set it as their focus.
        </p>
        {data.students.some((s) => s.realName) && <HideRealNamesBox hide={hideReal} onChange={setHideReal} />}
        <div className="lit-map__scroll" tabIndex={0} role="region" aria-label="Literacy skill map">
          <table className="stats-table lit-map">
            <thead>
              <tr>
                <th scope="col">Student</th>
                {LITERACY_LADDERS.map((l) => <th key={l.id} scope="col">{l.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.students.map((s) => (
                <tr key={s.id}>
                  <th scope="row">
                    <button type="button" className="lit-map__name" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? null : s.id)}>{nameOf(s)}</button>
                  </th>
                  {placesOf(s.facts).map((p) => (
                    <td key={p.ladder} data-started={p.started || undefined}>
                      {!p.started ? (
                        'Not started'
                      ) : p.now ? (
                        <Link to={`/teacher/${classId}/maths?student=${s.id}&skill=${focusIdOf(p.now.skill.id)}`}>{p.now.skill.label}</Link>
                      ) : (
                        'All ticked'
                      )}
                      {p.started && <span className="lit-map__how">{p.done} of {p.of} ticked</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {picked && (
        <section className="panel" aria-labelledby="lit-one-title">
          <h2 id="lit-one-title" className="panel__title">{nameOf(picked)}’s literacy ladders</h2>
          <div className="lit-ladder lit-ladder--teacher"><LadderLists facts={picked.facts} /></div>
        </section>
      )}
    </>
  );
}

/** A student's own page: their literacy ladders, once they have done any. */
export function StudentLiteracy({ classId, studentId }: { classId: string; studentId: string }) {
  const { data } = useClassLiteracy(classId);
  const student = data?.students.find((s) => s.id === studentId);
  if (!student || !(student.facts.length || student.focus || data?.open)) return null;
  const answers = student.week.reduce((n, r) => n + r[1], 0);
  return (
    <section className="panel" aria-labelledby="student-literacy">
      <h2 id="student-literacy" className="panel__title">Literacy</h2>
      <p>Last 7 days: {answers} question{answers === 1 ? '' : 's'}{answers > 0 && `, ${Math.round((student.week.reduce((n, r) => n + r[2], 0) / answers) * 100)}% right`}</p>
      <p>Literacy focus: {literacyFocusText(student)}</p>
      <div className="lit-ladder lit-ladder--teacher"><LadderLists facts={student.facts} /></div>
    </section>
  );
}
