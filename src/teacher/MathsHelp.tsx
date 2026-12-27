/**
 * Today's "Who needs maths help", or literacy help while the header's switch is on Literacy: the same panel, each with its own rules (full review, 23 Dec 2026: Today said who had played, not who was stuck). The pupils finding
 * their ladder skill hard, or on it for two weeks, by the Skill map's own rules (needHelp in shared/maths/skillMap.ts; literacyWeek in ./literacy/rules.ts), and why:
 * slow, wrong, Help me and skipping need different help (James, 24 Dec 2026).
 * Made-up names only: Today may be on a projector. Loaded on its own, since it brings the maths ladder with it.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { hasLesson } from '../../shared/maths/lessons';
import { needHelp, studentMap, type HelpNeeded, type HelpReason } from '../../shared/maths/skillMap';
import { classFacts } from '../data/foundational';
import { fetchMathsWeek } from '../data/skillMap';
import { percent } from '../maths/focusHelp';
import { literacyWeek } from './literacy/rules';
import { useClassLiteracy } from './literacy/useClassLiteracy';
import type { Subject } from './teacherSubject';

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
  const rows = pupils?.map((p) => ({
    key: p.id,
    id: p.id,
    name: p.name,
    why: why(p),
    detail: (
      <>
        {p.skill.label}
        {hasLesson(p.skill.id) && (
          <>
            {' · '}
            <Link to={`/teacher/${classId}/maths/videos?student=${p.id}&skill=${p.skill.id}`}>Set a video ›</Link>
          </>
        )}
        {p.mostly && <span className="maths-help__mostly"> · this week’s questions were mostly {p.mostly.label.toLowerCase()} ({Math.round(p.mostly.share * 100)}%)</span>}
      </>
    ),
  }));
  return <HelpPanel classId={classId} subject="maths" rows={rows ?? null} failed={failed} />;
}

/** The same for literacy: the pupils getting a skill they are on wrong this week. A pupil stuck on two ladders has a line for each. */
export function LiteracyHelp({ classId }: { classId: string }) {
  const { data, failed } = useClassLiteracy(classId);
  const rows = useMemo(() => {
    if (!data) return null;
    const names = new Map(data.students.map((s) => [s.id, s.name]));
    return literacyWeek(data.students).stuck.map((p) => ({
      key: `${p.id}:${p.skill.id}`,
      id: p.id,
      name: names.get(p.id) ?? '',
      why: `${percent(p.correct, p.answers)}% right (${p.correct} of ${p.answers})`,
      detail: p.skill.label,
    }));
  }, [data]);
  return <HelpPanel classId={classId} subject="literacy" rows={rows} failed={failed !== null} />;
}

interface HelpRow {
  key: string;
  id: string;
  name: string;
  why: string;
  /** The skill they are on, and what to do about it. */
  detail: ReactNode;
}

function HelpPanel({ classId, subject, rows, failed }: { classId: string; subject: Subject; rows: HelpRow[] | null; failed: boolean }) {
  const map = `/teacher/${classId}/maths/skills`;
  return (
    <section className="panel" aria-labelledby="maths-help-title">
      <h2 id="maths-help-title" className="panel__title">
        Who needs {subject} help
        {rows && rows.length > 0 && <span className="panel__count">{new Set(rows.map((r) => r.id)).size}</span>}
      </h2>
      {failed ? (
        <p className="panel__empty">This couldn’t load. The Skill map shows the same pupils.</p>
      ) : !rows ? (
        <p className="panel__empty" role="status">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="this-week__line">Nobody who played this week looks stuck on their {subject}.</p>
      ) : (
        <ul className="maths-help">
          {rows.slice(0, MOST_NAMED).map((r) => (
            <li key={r.key}>
              <Link to={`${map}?pupil=${r.id}`}>{r.name}</Link>
              <span className="maths-help__why">{r.why}</span>
              <span className="maths-help__skill">{r.detail}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="this-week__links">
        <Link to={map}>{rows && rows.length > MOST_NAMED ? `${rows.length - MOST_NAMED} more on the Skill map ›` : 'Skill map ›'}</Link>
      </p>
    </section>
  );
}
