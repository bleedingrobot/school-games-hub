/**
 * A one-page maths report to print and hand to parents (full review, 23 Dec 2026): what the pupil can do, what they are working on,
 * what comes next, how much they practised and how to help at home. /teacher/:classId/report/:studentId is one pupil;
 * /teacher/:classId/report is the whole class, a page each. The name starts as the one in their
 * school login (their player name if the teacher hides real names); name and note can be typed over, and are only printed, never saved.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { LadderStage } from '../../shared/maths/ladder';
import { cellFor, studentMap, type StudentMap } from '../../shared/maths/skillMap';
import { skillYear } from '../../shared/maths/skillYear';
import { CHECK_FACTS } from '../../shared/training/check';
import { useAuth } from '../auth/AuthContext';
import { fetchClassFactsChecks, type CheckPupil } from '../data/factsCheck';
import { classFacts } from '../data/foundational';
import { fetchAnsweredByPupil } from '../data/questionLog';
import type { MapStudent } from '../data/skillMap';
import { useHideRealNames } from './Students';
import { useTeacherClass } from './TeacherClass';
import './parent-report.css';

export const PRACTICE_DAYS = 28;
/** How many skills each topic lists before "and N more", so a strong pupil still fits one page. */
const MOST_LISTED = 4;
const NEXT = 3;

const HELP_AT_HOME: Record<LadderStage, string> = {
  'early-facts': 'Play quick games with two dice: add them, then find the difference.',
  'times-tables': 'Practise one times table for two minutes a day, in any order.',
  'place-value': 'Read big numbers together on signs and price tags, and say what each digit is worth.',
  rounding: 'At the shops, round each price to the nearest dollar and guess the total.',
  'order-of-operations': 'Make up a sum with + and × in it, and talk about which part to do first.',
  'fractions-decimals-percentages': 'Cut up food together and name the pieces: halves, quarters, thirds.',
  integers: 'Look at cold temperatures together, and work out how much warmer or colder it got.',
  algebra: 'Play “I’m thinking of a number”: I add 5 and get 12. What was it?',
  'measurement-geometry': 'Talk about the time and the date each day, and let them do the measuring when you cook or build.',
  'data-chance': 'Look at a graph in the news together, and ask what it shows.',
};

const HELP_EARLY = 'Count things together every day: steps, stairs, toys. Count forwards and backwards, and ask “what comes next?”';
const HELP_ALL_DONE = 'Ask them to teach you a game from Games Hub, and to explain how they worked out an answer.';

/** One tip for home: by the topic they are on, simpler for a Year 1 or 2 skill, and a general one when nothing is left to learn. */
function helpAtHome(current: StudentMap['current']): string {
  if (!current) return HELP_ALL_DONE;
  if ((skillYear(current) ?? 9) <= 2 && (current.stage === 'early-facts' || current.stage === 'place-value')) return HELP_EARLY;
  return HELP_AT_HOME[current.stage];
}

export interface ReportFacts {
  can: { topic: string; skills: string[]; more: number }[];
  now: { label: string; percent: number; year: number | null } | null;
  /** Earlier skills the starting warm-up or a quick check passed over: taken as known, with no answers of their own to show. */
  passed: number;
  next: string[];
  help: string;
}

/** What the report says about a pupil's maths, from their skill map. Only skills their own answers show as secure count. */
export function reportFacts(map: StudentMap): ReportFacts {
  const can = map.stages.flatMap((s) => {
    const mine = s.cells.filter((c) => c.level === 'secure' || c.level === 'fluent').map((c) => c.skill.label);
    // The newest (hardest) ones say the most.
    return mine.length ? [{ topic: s.label, skills: mine.slice(-MOST_LISTED).reverse(), more: Math.max(0, mine.length - MOST_LISTED) }] : [];
  });
  const path = map.progress.skills.map((p) => p.skill);
  const at = map.current ? path.findIndex((s) => s.id === map.current!.id) : path.length;
  const next = path
    .slice(at + 1)
    .filter((s) => {
      const level = cellFor(map, s.id)?.level;
      return s.built && s.inAuto !== false && level !== undefined && level !== 'off' && level !== 'secure' && level !== 'fluent';
    })
    .slice(0, NEXT)
    .map((s) => s.label);
  return {
    can,
    now: map.current ? { label: map.current.label, percent: Math.round((cellFor(map, map.current.id)?.share ?? 0) * 100), year: skillYear(map.current) } : null,
    passed: map.stages.reduce((n, s) => n + s.cells.filter((c) => c.level === 'skipped').length, 0),
    next,
    help: helpAtHome(map.current),
  };
}

/**
 * The name to print, from what the school knows the pupil as: "Jane Smith" stays, the login "jane.smith" becomes "Jane Smith" and
 * a one-word "jane" becomes "Jane". Null when it isn't plainly a name (letters and numbers mixed), so the player name is used.
 */
export function nameFromLogin(login: string | null): string | null {
  const known = login?.trim();
  if (!known) return null;
  if (/^[\p{L}'-]+( [\p{L}'-]+)+$/u.test(known)) return known;
  if (!/^[a-z'-]+([._][a-z'-]+)*$/i.test(known)) return null;
  return known.toLowerCase().split(/[._]/).map((w) => w.replace(/(^|[-'])([a-z])/g, (_, gap: string, letter: string) => gap + letter.toUpperCase())).join(' ');
}

const today = () => new Date().toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Pacific/Auckland' });

function Sheet({ student, printName, className, answered, checks }: { student: MapStudent; printName: string; className: string; answered: number | null; checks: CheckPupil['checks'] }) {
  // Still the made-up player name: say so on screen (never printed), so the teacher types the real one.
  const playerName = printName === student.name;
  const facts = useMemo(
    () => reportFacts(studentMap(student.facts, student.ladder, { enabledTables: student.enabledTables, division: student.division })),
    [student],
  );
  const [name, setName] = useState(printName);
  const [note, setNote] = useState('');
  const first = checks[0];
  const last = checks[checks.length - 1];
  return (
    <article className="parent-report__sheet" aria-label={`Report for ${student.name}`}>
      <header>
        <p className="parent-report__kind">Maths report</p>
        <input className="parent-report__name" aria-label={`Name on the report for ${student.name}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        {playerName && name === printName && <p className="parent-report__hint">This is the player name. Type the pupil’s own name above before you print.</p>}
        <p className="parent-report__when">
          {className} · {today()}
        </p>
      </header>
      <section>
        <h3>What I can do</h3>
        {facts.can.length === 0 ? (
          <p>{facts.passed > 0 ? 'No skills finished on Games Hub yet.' : 'Just getting started. There are no finished skills to show yet.'}</p>
        ) : (
          <dl>
            {facts.can.map((t) => (
              <div key={t.topic}>
                <dt>{t.topic}</dt>
                <dd>
                  {t.skills.join(' · ')}
                  {t.more > 0 && ` · and ${t.more} more`}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {facts.passed > 0 && (
          <p>
            My starting check showed I already know {facts.passed} earlier skill{facts.passed === 1 ? '' : 's'}, so I started further up.
          </p>
        )}
      </section>
      <div className="parent-report__pair">
        <section>
          <h3>What I’m working on</h3>
          {facts.now ? (
            <>
              <p>
                <strong>{facts.now.label}</strong>
                {facts.now.year ? ` (a Year ${facts.now.year} skill)` : ''}
              </p>
              <div className="parent-report__bar" aria-hidden="true">
                <i style={{ width: `${facts.now.percent}%` }} />
              </div>
              <p>{facts.now.percent ? `${facts.now.percent}% of this skill is secure.` : 'Just starting this skill.'}</p>
            </>
          ) : (
            <p>Every skill on my path is secure.</p>
          )}
        </section>
        <section>
          <h3>What comes next</h3>
          {facts.next.length ? (
            <ul>
              {facts.next.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          ) : (
            <p>Keeping these skills quick.</p>
          )}
        </section>
      </div>
      <section>
        <h3>My practice</h3>
        <p>
          {answered === null
            ? 'The number of questions could not load.'
            : answered === 0
              ? `I haven’t answered any maths questions on Games Hub in the last ${PRACTICE_DAYS / 7} weeks.`
              : `I answered ${answered.toLocaleString('en-NZ')} maths question${answered === 1 ? '' : 's'} on Games Hub in the last ${PRACTICE_DAYS / 7} weeks.`}
        </p>
        {last && (
          <p>
            Basic facts check: {last.right} out of {CHECK_FACTS.length} right, {last.quick} of them quickly.
            {first !== last && ` My first check was ${first.right} right, ${first.quick} quickly.`}
          </p>
        )}
      </section>
      <section>
        <h3>How to help at home</h3>
        <p>{facts.help}</p>
      </section>
      <section className="parent-report__note" data-empty={!note.trim() || undefined}>
        <h3>From the teacher</h3>
        <textarea className="parent-report__typing" aria-label={`Note from the teacher for ${student.name}`} placeholder="Type a note here if you like" value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} rows={3} />
        {/* A textarea prints only what fits its box, so the note prints from here. */}
        <p className="parent-report__printed">{note}</p>
      </section>
    </article>
  );
}

export default function ParentReport() {
  const { classId, current } = useTeacherClass();
  const { studentId } = useParams();
  const { profile } = useAuth();
  const [hideReal] = useHideRealNames(profile?.id ?? '');
  const [students, setStudents] = useState<MapStudent[] | null>(null);
  const [failed, setFailed] = useState(false);
  // null while loading or when it can't load: the report says so, never a made-up 0.
  const [answered, setAnswered] = useState<{ done: boolean; by: Map<string, number> | null }>({ done: false, by: null });
  const [checks, setChecks] = useState<Map<string, CheckPupil['checks']>>(new Map());
  useEffect(() => {
    if (!classId) return;
    let live = true;
    classFacts(classId).then(
      (d) => live && setStudents(d.students),
      () => live && setFailed(true),
    );
    // Games and Training together (Training was left out at first: second review, 23 Dec 2026).
    fetchAnsweredByPupil(classId, PRACTICE_DAYS).then(
      (by) => live && setAnswered({ done: true, by }),
      () => live && setAnswered({ done: true, by: null }),
    );
    fetchClassFactsChecks(classId).then(
      (rows) => live && setChecks(new Map(rows.map((r) => [r.id, r.checks]))),
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [classId]);
  if (!classId || !current) return null;
  const shown = students?.filter((s) => !studentId || s.id === studentId) ?? [];
  const ready = students !== null && answered.done;
  return (
    <div className="parent-report">
      <div className="panel parent-report__top">
        <Link to={`/teacher/${classId}/students${studentId ? `/${studentId}` : ''}`}>‹ Back</Link>
        <p>
          {studentId ? 'One page to print for parents.' : 'One page for each student.'} Check the name, and type a note if you like. They are only printed,
          not saved, so print before you leave this page.
        </p>
        <button type="button" className="button button--primary" disabled={!ready || shown.length === 0} onClick={() => window.print()}>
          {studentId ? 'Print' : `Print all ${shown.length || ''}`}
        </button>
      </div>
      {failed ? (
        <p className="panel" role="alert">The report couldn’t load. Please try again.</p>
      ) : !ready ? (
        <p className="panel" role="status">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="panel">{studentId ? 'That student isn’t in this class.' : 'No students in this class yet.'}</p>
      ) : (
        shown.map((s) => <Sheet key={s.id} student={s} printName={(!hideReal && nameFromLogin(s.realName)) || s.name} className={current.name} answered={answered.by ? (answered.by.get(s.id) ?? 0) : null} checks={checks.get(s.id) ?? []} />)
      )}
    </div>
  );
}
