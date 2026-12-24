/**
 * This week (/teacher/:classId/week): one page, to read or print, with who moved up the maths ladder in the last 7 days, who is
 * stuck and what to teach next (James, 25 Dec 2026). The rules are in ./snapshot.ts. Real names can be hidden for a projector.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { hasLesson } from '../../../shared/maths/lessons';
import type { MathsWeek } from '../../../shared/maths/skillMap';
import { classFacts } from '../../data/foundational';
import { FriendlyError } from '../../data/profile';
import { fetchLadderWeek, fetchMathsWeek, type LadderWeek, type MapStudent } from '../../data/skillMap';
import { factName } from '../../pages/factName';
import { why } from '../MathsHelp';
import { nameFromLogin } from '../ParentReport';
import { HideRealNamesBox, useMyHideRealNames } from '../Students';
import { useTeacherClass } from '../TeacherClass';
import { snapshot, type Lesson, type Snapshot } from './snapshot';
import './week.css';

/** Moves up the ladder are only known from this day (migration 20261225061830). */
const MOVES_KEPT_FROM = Date.parse('2026-12-25T00:00:00+13:00');
const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

const shortDay = (at: number) => new Date(at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', timeZone: 'Pacific/Auckland' });
const pupils = (n: number) => `${n} pupil${n === 1 ? '' : 's'}`;

interface Loaded {
  students: MapStudent[];
  weeks: Map<string, MathsWeek> | null;
  climbs: Map<string, LadderWeek> | null;
}

export default function WeekSnapshot() {
  const { classId, current } = useTeacherClass();
  if (!classId || !current) return null;
  return <Page key={classId} classId={classId} className={current.name} />;
}

function Page({ classId, className }: { classId: string; className: string }) {
  const [hideReal, setHideReal] = useMyHideRealNames();
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  useEffect(() => {
    let live = true;
    Promise.all([classFacts(classId), fetchMathsWeek(classId).catch(() => null), fetchLadderWeek(classId).catch(() => null)]).then(
      ([map, weeks, climbs]) => live && setData({ students: map.students, weeks, climbs }),
      (error) => live && setFailed(error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.'),
    );
    return () => {
      live = false;
    };
  }, [classId]);
  const week = useMemo(() => data && snapshot(data.students, data.weeks, data.climbs, now), [data, now]);
  const names = useMemo(() => new Map((data?.students ?? []).map((s) => [s.id, (!hideReal && nameFromLogin(s.realName)) || s.name])), [data, hideReal]);

  if (failed) return <p className="panel" role="alert">{failed}</p>;
  if (!data || !week) return <p className="panel" role="status">Loading…</p>;
  if (data.students.length === 0) {
    return (
      <p className="panel">
        No students in this class yet. <Link to={`/teacher/${classId}/setup`}>Add some on Class set-up.</Link>
      </p>
    );
  }
  return (
    <div className="week-page">
      <div className="week-page__tools">
        {data.students.some((s) => s.realName) && <HideRealNamesBox hide={hideReal} onChange={setHideReal} />}
        <button type="button" className="button button--primary" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <article className="panel week-sheet" aria-labelledby="week-sheet-title">
        <header>
          <h2 id="week-sheet-title">{className}: this week in maths</h2>
          <p className="week-sheet__when">
            {shortDay(now - WEEK_MS + DAY_MS)} to {shortDay(now)}
          </p>
          <Numbers week={week} total={data.students.length} />
        </header>
        <Moved week={week} names={names} classId={classId} now={now} />
        <Stuck week={week} names={names} classId={classId} />
        <TeachNext lessons={week.lessons} names={names} classId={classId} />
      </article>
    </div>
  );
}

type Names = ReadonlyMap<string, string>;

function Numbers({ week, total }: { week: Snapshot; total: number }) {
  const { answers, away } = week;
  return (
    <dl className="week-sheet__numbers">
      <div>
        <dt>did maths</dt>
        <dd>{away ? `${total - away.length} of ${total}` : '–'}</dd>
      </div>
      <div>
        <dt>answers on their own</dt>
        <dd>{answers ? answers.all.toLocaleString('en-NZ') : '–'}</dd>
      </div>
      <div>
        <dt>right</dt>
        <dd>{answers?.all ? `${Math.round((answers.right / answers.all) * 100)}%` : '–'}</dd>
      </div>
    </dl>
  );
}

function Moved({ week, names, classId, now }: { week: Snapshot; names: Names; classId: string; now: number }) {
  return (
    <section aria-labelledby="week-moved">
      <h3 id="week-moved">
        Who moved up {!!week.moved?.length && <span className="panel__count">{week.moved.length}</span>}
      </h3>
      {!week.moved ? (
        <p>This couldn’t load. Please try again later.</p>
      ) : week.moved.length === 0 ? (
        <p>Nobody has moved up the maths ladder this week.</p>
      ) : (
        <ul className="week-sheet__list week-sheet__list--two">
          {week.moved.map((m) => (
            <li key={m.id}>
              <Link to={`/teacher/${classId}/maths/skills?pupil=${m.id}`}>{names.get(m.id)}</Link>{' '}
              <strong className="week-sheet__up">
                up {m.skills} skill{m.skills === 1 ? '' : 's'}
              </strong>
              <span className="week-sheet__detail">
                Now on {m.to.label}<span className="week-sheet__was"> (was {m.from.label})</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {week.moved && now - WEEK_MS < MOVES_KEPT_FROM && <p className="week-sheet__note">Moves up the ladder are counted from {shortDay(MOVES_KEPT_FROM)}.</p>}
    </section>
  );
}

function Stuck({ week, names, classId }: { week: Snapshot; names: Names; classId: string }) {
  return (
    <section aria-labelledby="week-stuck">
      <h3 id="week-stuck">
        Who is stuck {week.stuck.length > 0 && <span className="panel__count">{week.stuck.length}</span>}
      </h3>
      {week.stuck.length === 0 ? (
        <p>Nobody who played this week looks stuck.</p>
      ) : (
        <ul className="week-sheet__list week-sheet__list--two">
          {week.stuck.map((p) => (
            <li key={p.id}>
              <Link to={`/teacher/${classId}/maths/skills?pupil=${p.id}`}>{names.get(p.id)}</Link> <span>{why(p)}</span>
              <span className="week-sheet__detail">On {p.skill.label}</span>
            </li>
          ))}
        </ul>
      )}
      {!!week.away?.length && (
        <p>
          <strong>No maths this week:</strong> {week.away.map((id) => names.get(id)).join(', ')}
        </p>
      )}
    </section>
  );
}

function TeachNext({ lessons, names, classId }: { lessons: Lesson[]; names: Names; classId: string }) {
  return (
    <section aria-labelledby="week-teach">
      <h3 id="week-teach">What to teach next</h3>
      {lessons.length === 0 ? (
        <p>
          No two pupils are working on the same maths yet, so there is no group lesson to suggest. The{' '}
          <Link to={`/teacher/${classId}/maths/skills`}>Skill map</Link> shows where each pupil is.
        </p>
      ) : (
        <ol className="week-sheet__lessons">
          {lessons.map((l) => (
            <LessonCard key={l.skills[0].id} lesson={l} names={names} classId={classId} />
          ))}
        </ol>
      )}
    </section>
  );
}

function LessonCard({ lesson, names, classId }: { lesson: Lesson; names: Names; classId: string }) {
  const [skill] = lesson.skills;
  const one = lesson.skills.length === 1;
  const needing = lesson.pupils.filter((p) => p.needsHelp).map((p) => names.get(p.id));
  const others = lesson.pupils.filter((p) => !p.needsHelp).map((p) => names.get(p.id));
  return (
    <li>
      <h4>
        {lesson.title} <span className="week-sheet__year">{lesson.year ? `Year ${lesson.year} · ` : ''}{pupils(lesson.pupils.length)}</span>
      </h4>
      {!one && <p>{lesson.skills.map((s) => s.label).join(' · ')}</p>}
      {needing.length > 0 && (
        <p>
          <strong>Start with:</strong> {needing.join(', ')}
        </p>
      )}
      {others.length > 0 && (
        <p>
          <strong>{needing.length > 0 ? 'Also on it:' : 'Pupils:'}</strong> {others.join(', ')}
        </p>
      )}
      {lesson.hardest && (
        <p>
          <strong>Hardest for them:</strong> {factName(lesson.hardest.key)} ({Math.round(lesson.hardest.right * 100)}% right
          {lesson.hardest.wrong && `, often answered ${lesson.hardest.wrong}`})
        </p>
      )}
      {one && (
        <p className="week-sheet__links">
          <Link to={`/teacher/${classId}/maths?students=${lesson.pupils.map((p) => p.id).join(',')}&skill=${skill.id}`}>Set as their focus ›</Link>
          {hasLesson(skill.id) && <Link to={`/teacher/${classId}/maths/videos?skill=${skill.id}`}>Set a video ›</Link>}
        </p>
      )}
    </li>
  );
}
