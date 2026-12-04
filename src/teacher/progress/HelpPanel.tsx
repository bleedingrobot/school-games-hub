/**
 * "Help me" on the Progress tab (docs/plans/help-me/PLAN.md H9, James 26 Nov 2026; tracking James 5 Dec 2026): for today or
 * the last 7 days, how many questions each pupil opened Help me on, how many they tapped "Still stuck? Show me" on, how
 * many helped answers were right, and whether they got the next question right on their own. Below, the skills the class
 * asked help on most. Pupils who tap Show me on most of their questions are flagged.
 * Helped answers don't tick anything off the ladder, so a pupil who uses help a lot is still being asked those questions.
 */
import { useEffect, useState } from 'react';
import { fetchHelpReport, helpBySkill, leansOnShowMe, skillName, type HelpReport } from '../../data/helpUses';
import '../../pages/teacher-question-skips.css';

type Span = 'today' | 'week';

const outOf = (n: number, of: number) => (of ? `${n} of ${of}` : '–');

export function HelpPanel({ classId, load = fetchHelpReport }: { classId: string; load?: typeof fetchHelpReport }) {
  const [report, setReport] = useState<HelpReport | null>(null);
  const [failed, setFailed] = useState(false);
  const [span, setSpan] = useState<Span>('week');

  useEffect(() => {
    let current = true;
    load(classId).then(
      (rows) => current && setReport(rows),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [classId, load]);

  const pupils = (report?.pupils ?? [])
    .filter((p) => p[span].opened + p[span].shown + p[span].helped > 0)
    .sort((a, b) => b[span].shown + b[span].opened - (a[span].shown + a[span].opened) || a.name.localeCompare(b.name));
  const flagged = (report?.pupils ?? []).filter(leansOnShowMe);
  const skills = report ? helpBySkill(report.keys).slice(0, 8) : [];
  const when = span === 'today' ? 'today' : 'in the last 7 days';

  return (
    <section className="panel qs-teacher help-panel" aria-labelledby="help-uses-title">
      <h2 id="help-uses-title" className="panel__title">
        Help me
      </h2>
      <p className="qs-teacher__switch-note">
        How your pupils use Help me on maths questions. “Show me” is the “Still stuck?” button that finishes the working and
        gives the answer. A helped answer doesn’t tick the fact off, so the ladder keeps asking it. “Next one right” is the
        question after a helped one, answered on their own.
      </p>
      <div className="help-panel__spans" role="group" aria-label="Show">
        <button type="button" className="progress__sort" aria-pressed={span === 'today'} onClick={() => setSpan('today')}>
          Today
        </button>
        <button type="button" className="progress__sort" aria-pressed={span === 'week'} onClick={() => setSpan('week')}>
          Last 7 days
        </button>
      </div>
      {failed ? (
        <p className="panel__empty">We couldn’t load this. Please try again later.</p>
      ) : !report ? (
        <p className="panel__empty" role="status">Loading…</p>
      ) : (
        <>
          {flagged.length > 0 && (
            <p className="help-panel__flag" role="note">
              ⚠️ Tapping Show me on most questions this week: {flagged.map((p) => p.name).join(', ')}. They may need a
              check-in.
            </p>
          )}
          {pupils.length === 0 ? (
            <p className="panel__empty">Nobody has used Help me {when}.</p>
          ) : (
            <div className="qs-teacher__scroll">
              <table className="stats-table qs-teacher__table">
                <caption>Pupils, most help first ({when})</caption>
                <thead>
                  <tr>
                    <th scope="col">Pupil</th>
                    <th scope="col">Help me</th>
                    <th scope="col">Show me</th>
                    <th scope="col">Right after help</th>
                    <th scope="col">Next one right</th>
                    <th scope="col">Mostly on</th>
                  </tr>
                </thead>
                <tbody>
                  {pupils.map((p) => {
                    const c = p[span];
                    return (
                      <tr key={p.id} data-high={leansOnShowMe(p) ? '' : undefined}>
                        <th scope="row">
                          {leansOnShowMe(p) && <span aria-label="Shows most answers">⚠️ </span>}
                          {p.name}
                          <span className="qs-teacher__real">{p.realName}</span>
                        </th>
                        <td>{c.opened}</td>
                        <td>{c.shown}</td>
                        <td>{outOf(c.right, c.helped)}</td>
                        <td>{outOf(c.nextRight, c.next)}</td>
                        <td className="qs-teacher__where">{[...new Set(p.topKeys.map(skillName))].join(', ') || '–'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {skills.length > 0 && (
            <div className="qs-teacher__scroll">
              <table className="stats-table qs-teacher__table help-panel__skills">
                <caption>Skills the class asked help on most (last 7 days)</caption>
                <thead>
                  <tr>
                    <th scope="col">Skill</th>
                    <th scope="col">Pupils</th>
                    <th scope="col">Helped answers</th>
                    <th scope="col">Show me</th>
                    <th scope="col">Right after help</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s.skill}>
                      <th scope="row" className="qs-teacher__where">{s.skill}</th>
                      <td>{s.pupils}</td>
                      <td>{s.helped}</td>
                      <td>{s.shown}</td>
                      <td>{outOf(s.right, s.helped)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
