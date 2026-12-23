/**
 * Today's "Who needs maths help" (full review, 23 Dec 2026: Today said who had played, not who was stuck). The pupils finding
 * their ladder skill hard, or on it for two weeks, by the Skill map's own rules (needHelp in shared/maths/skillMap.ts).
 * Made-up names only: Today may be on a projector. Loaded on its own, since it brings the maths ladder with it.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { needHelp, studentMap, type HelpNeeded } from '../../shared/maths/skillMap';
import { classFacts } from '../data/foundational';

/** Today names this many; the rest are a tap away on the Skill map. */
export const MOST_NAMED = 6;

const why = (p: HelpNeeded) => [p.hard ? 'getting a lot wrong' : '', p.days !== null ? `on it for ${p.days} days` : ''].filter(Boolean).join(', ');

export function MathsHelp({ classId }: { classId: string }) {
  const [pupils, setPupils] = useState<HelpNeeded[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    classFacts(classId).then(
      (data) => {
        if (!current) return;
        const students = data.students.map((s) => ({ ...s, map: studentMap(s.facts, s.ladder, { enabledTables: s.enabledTables, division: s.division }) }));
        setPupils(needHelp(students, Date.now()));
      },
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [classId]);
  const map = `/teacher/${classId}/maths/skills`;
  return (
    <section className="panel" aria-labelledby="maths-help-title">
      <h2 id="maths-help-title" className="panel__title">
        Who needs maths help
        {pupils && pupils.length > 0 && <span className="panel__count">{pupils.length}</span>}
      </h2>
      {failed ? (
        <p className="panel__empty">This couldn’t load. The Skill map shows the same pupils.</p>
      ) : !pupils ? (
        <p className="panel__empty" role="status">Loading…</p>
      ) : pupils.length === 0 ? (
        <p className="this-week__line">Nobody who played this week looks stuck on their maths.</p>
      ) : (
        <ul className="maths-help">
          {pupils.slice(0, MOST_NAMED).map((p) => (
            <li key={p.id}>
              <Link to={`${map}?pupil=${p.id}`}>{p.name}</Link>
              <span className="maths-help__why">{why(p)}</span>
              <span className="maths-help__skill">{p.skill.label}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="this-week__links">
        <Link to={map}>{pupils && pupils.length > MOST_NAMED ? `${pupils.length - MOST_NAMED} more on the Skill map ›` : 'Skill map ›'}</Link>
      </p>
    </section>
  );
}
