/**
 * Today's "Who needs maths help" (full review, 23 Dec 2026: Today said who had played, not who was stuck). The pupils finding
 * their ladder skill hard, or on it for two weeks, by the Skill map's own rules (needHelp in shared/maths/skillMap.ts), and why:
 * slow, wrong, Help me and skipping need different help (James, 24 Dec 2026).
 * Made-up names only: Today may be on a projector. Loaded on its own, since it brings the maths ladder with it.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { hasLesson } from '../../shared/maths/lessons';
import { needHelp, studentMap, type HelpNeeded, type HelpReason } from '../../shared/maths/skillMap';
import { classFacts } from '../data/foundational';
import { fetchMathsWeek } from '../data/skillMap';

/** Today names this many; the rest are a tap away on the Skill map. */
export const MOST_NAMED = 6;

const WORDS: Record<HelpReason, string> = {
  wrong: 'getting a lot wrong',
  slow: 'right but slow',
  help: 'uses Help me on most questions',
  skips: 'skips most questions',
  stuck: '',
};
export const why = (p: HelpNeeded) => p.reasons.map((r) => (r === 'stuck' ? `on it for ${p.days} days` : WORDS[r])).join(', ');

export function MathsHelp({ classId }: { classId: string }) {
  const [pupils, setPupils] = useState<HelpNeeded[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    // Without the week (it couldn't load) the skill map's own reasons still show.
    Promise.all([classFacts(classId), fetchMathsWeek(classId).catch(() => new Map<string, never>())]).then(
      ([data, weeks]) => {
        if (!current) return;
        const students = data.students.map((s) => ({ ...s, week: weeks.get(s.id), map: studentMap(s.facts, s.ladder, { enabledTables: s.enabledTables, division: s.division }) }));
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
              <span className="maths-help__skill">
                {p.skill.label}
                {hasLesson(p.skill.id) && (
                  <>
                    {' · '}
                    <Link to={`/teacher/${classId}/maths/videos?student=${p.id}&skill=${p.skill.id}`}>Set a video ›</Link>
                  </>
                )}
                {p.mostly && <span className="maths-help__mostly"> · this week’s questions were mostly {p.mostly.label.toLowerCase()} ({Math.round(p.mostly.share * 100)}%)</span>}
              </span>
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
