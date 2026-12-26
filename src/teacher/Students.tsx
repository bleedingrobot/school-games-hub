/**
 * The Students tab (/teacher/:classId/students; docs/TEACHER-VIEW-PLAN.md, section 4.3, stage 4): the class roster, one row per
 * student, sortable, with a link to each student's page. "All my students" shows the old list (a school admin: the whole school,
 * teachers too), for finding someone who isn't in this class. The season resets sit underneath, as before.
 *
 * Every action is checked by the database, which refuses anyone who isn't a teacher, and a class they don't teach.
 */
import { Suspense, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { AuthContext, useAuth } from '../auth/AuthContext';
import { AvatarImage } from '../avatar/AvatarImage';
import { whenPlayed } from '../components/MyGames';
import { fetchClassOverview, type RosterStudent } from '../data/classOverview';
import { FriendlyError } from '../data/profile';
import { fetchPeople, type Person } from '../data/teacher';
import { fetchLadderCaps, fetchStudentYears, fetchTrainingExcused, setLadderCap, setStudentYear, setTrainingExcused, TEACHER_YEARS, yearName, type StudentYear } from '../data/years';
import { ALL_GAMES } from '../games/registry';
import { gameName, share } from '../pages/TeacherQuestionSkips';
import type { LiteracyStudent } from '../data/literacy';
import { literacyFocusText, literacyTicked } from './literacy/rules';
import { useClassLiteracy } from './literacy/useClassLiteracy';
import { useTeacherSubject } from './teacherSubject';
import { isTeacherFocus, skillList, skillShortLabel, type MathsFocus } from '../../shared/maths/focus';
import { trainingOn } from '../training/switch';
import { useTeacherClass } from './TeacherClass';
import '../pages/teacher-page.css';
import './students.css';

/** The words a teacher types to start a new season. The server checks them too. */
export const NEW_SEASON_WORDS = 'NEW SEASON';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');

/** Where a student is on the maths ladder, in a few words. */
export function ladderText(focus: MathsFocus): string {
  const l = focus.ladder;
  if (!l) return '–';
  if (l.furthest) return skillShortLabel(l.furthest);
  if (l.placed === 'done' && l.placement) return skillShortLabel(l.placement);
  if (l.placed === 'skipped') return 'Warm-up skipped';
  return 'No warm-up yet';
}

/** Their focus now, in a few words: who picked it and what. */
export function focusText(focus: MathsFocus): string {
  if (focus.source === 'auto') return focus.ladder?.on ? 'Auto (ladder)' : 'None';
  const what = skillList(focus.skills);
  if (isTeacherFocus(focus)) return `${focus.source === 'teacher-class' ? 'Class' : focus.source === 'teacher-group' ? 'Group' : 'Just them'}: ${what}`;
  return `Own: ${what}`;
}

// ---------------------------------------------------------------- "Hide real names", remembered per teacher on this computer

const hideKey = (me: string) => `sgh-hide-real-names:${me}`;

export function useHideRealNames(me: string): [boolean, (hide: boolean) => void] {
  const [hide, setHide] = useState(() => {
    try {
      return localStorage.getItem(hideKey(me)) === '1';
    } catch {
      return false;
    }
  });
  // Another teacher signing in on this computer gets their own choice.
  useEffect(() => {
    try {
      setHide(localStorage.getItem(hideKey(me)) === '1');
    } catch {
      setHide(false);
    }
  }, [me]);
  const change = useCallback(
    (next: boolean) => {
      setHide(next);
      try {
        if (next) localStorage.setItem(hideKey(me), '1');
        else localStorage.removeItem(hideKey(me));
      } catch {
        // Not remembered: it still works for this visit.
      }
    },
    [me],
  );
  return [hide, change];
}

/** The signed-in teacher's own choice, for any teacher page (nothing is hidden where nobody is signed in, as in a test). */
export function useMyHideRealNames(): [boolean, (hide: boolean) => void] {
  return useHideRealNames(useContext(AuthContext)?.profile?.id ?? '');
}

/** Roster figures worth a look: skipping more than 15% of at least 20 questions, or nothing for over a week. */
export const skipsALot = (skipped: number, shown: number) => shown >= 20 && skipped / shown > 0.15;
export const quietWeek = (lastActive: string | null | undefined, now = Date.now()) =>
  !!lastActive && now - new Date(lastActive).getTime() > 7 * 24 * 60 * 60 * 1000;

/** The same "Hide real names" tick box on every teacher page that shows real names (for a projector). */
export function HideRealNamesBox({ hide, onChange }: { hide: boolean; onChange: (hide: boolean) => void }) {
  return (
    <label className="students-hide">
      <input type="checkbox" checked={hide} onChange={(e) => onChange(e.target.checked)} />
      Hide real names
    </label>
  );
}

// ---------------------------------------------------------------- the tab

export function TeacherStudents() {
  const { profile } = useAuth();
  const { classId, current } = useTeacherClass();
  const [params, setParams] = useSearchParams();
  const [hideReal, setHideReal] = useHideRealNames(profile?.id ?? '');
  // Set by the student page after a delete, which comes back here.
  const notice = (useLocation().state as { notice?: string } | null)?.notice ?? null;
  if (!profile || !classId || !current) return null;
  const isAdmin = profile.school_admin === true;
  const showAll = params.get('show') === 'all';
  const show = (all: boolean) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (all) next.set('show', 'all');
        else next.delete('show');
        return next;
      },
      { replace: true },
    );

  return (
    <>
      <div className="students-bar">
        <div className="students-show" role="group" aria-label="Show">
          <button type="button" className="students-show__choice" aria-pressed={!showAll} onClick={() => show(false)}>
            {current.name}
          </button>
          <button type="button" className="students-show__choice" aria-pressed={showAll} onClick={() => show(true)}>
            {isAdmin ? 'Whole school' : 'All my students'}
          </button>
        </div>
        <Link className="button button--light" to={`/teacher/${classId}/badges`}>
          📷 Sign-in badges
        </Link>
        <Link className="button button--light" to={`/teacher/${classId}/add-pupils`}>
          ➕ Add new pupils
        </Link>
        <Link className="button button--light" to={`/teacher/${classId}/report`}>
          🖨 Reports for parents
        </Link>
        <HideRealNamesBox hide={hideReal} onChange={setHideReal} />
      </div>
      {notice && (
        <p role="status" className="panel students__notice">
          {notice}
        </p>
      )}
      {showAll ? (
        <AllStudents key="all" classId={classId} me={profile.id} isAdmin={isAdmin} hideReal={hideReal} />
      ) : (
        <ClassRoster key={classId} classId={classId} name={current.name} hideReal={hideReal} />
      )}
      <Seasons isAdmin={isAdmin} />
    </>
  );
}

// ---------------------------------------------------------------- the class roster

type SortKey = 'name' | 'real' | 'year' | 'active' | 'today' | 'shown' | 'skipped' | 'ladder' | 'focus';
const SORT_KEYS: readonly SortKey[] = ['name', 'real', 'year', 'active', 'today', 'shown', 'skipped', 'ladder', 'focus'];
type Years = Record<string, StudentYear>;
/** Each student's literacy, while the class screens are on Literacy. */
type Literacy = Map<string, LiteracyStudent>;

/** Questions shown today, across every game. */
export const todayTotal = (s: RosterStudent) => s.today.reduce((sum, g) => sum + g.shown, 0);
const skipShare = (s: RosterStudent) => (s.shown > 0 ? s.skipped / s.shown : -1);
const byText = (a: string, b: string) => a.localeCompare(b, 'en-NZ', { sensitivity: 'base', numeric: true });

function compare(key: SortKey, a: RosterStudent, b: RosterStudent, years: Years, literacy: Literacy | null): number {
  switch (key) {
    case 'year':
      // Not set sorts first, so the gaps are easy to fill.
      return (years[a.id]?.year ?? -1) - (years[b.id]?.year ?? -1);
    case 'name':
      return byText(a.name, b.name);
    case 'real':
      return byText(a.realName ?? '', b.realName ?? '');
    case 'active':
      // Never played sorts as the oldest.
      return Date.parse(a.lastActive ?? '1970-01-01') - Date.parse(b.lastActive ?? '1970-01-01');
    case 'today':
      return todayTotal(a) - todayTotal(b);
    case 'shown':
      return a.shown - b.shown;
    case 'skipped':
      return skipShare(a) - skipShare(b);
    case 'ladder':
      if (literacy) return literacyTicked(literacy.get(a.id)) - literacyTicked(literacy.get(b.id));
      return byText(ladderText(a.focus), ladderText(b.focus));
    case 'focus':
      if (literacy) return byText(literacyFocusText(literacy.get(a.id)), literacyFocusText(literacy.get(b.id)));
      return byText(focusText(a.focus), focusText(b.focus));
  }
}

/** Numbers and dates start with the biggest (newest) first; words start at A. */
const firstWay = (key: SortKey): 'ascending' | 'descending' => (['active', 'today', 'shown', 'skipped'].includes(key) ? 'descending' : 'ascending');

/** The same table for both subjects: the switch in the class header changes its ladder and focus columns. */
function ClassRoster(props: { classId: string; name: string; hideReal: boolean }) {
  return useTeacherSubject()[0] === 'literacy' ? <LiteracyRoster {...props} /> : <Roster {...props} literacy={null} />;
}

function LiteracyRoster(props: { classId: string; name: string; hideReal: boolean }) {
  const { data, failed } = useClassLiteracy(props.classId);
  const literacy = useMemo(() => new Map((data?.students ?? []).map((s) => [s.id, s])), [data]);
  if (!data) return <p className="panel__empty" role="status">{failed ?? 'Loading…'}</p>;
  return <Roster {...props} literacy={literacy} />;
}

function Roster({ classId, name, hideReal, literacy }: { classId: string; name: string; hideReal: boolean; literacy: Literacy | null }) {
  const [students, setStudents] = useState<RosterStudent[] | null>(null);
  const [years, setYears] = useState<Years>({});
  const [yearNote, setYearNote] = useState<string | null>(null);
  const [caps, setCaps] = useState<Set<string>>(new Set());
  const [excused, setExcused] = useState<Set<string>>(new Set());
  const [failed, setFailed] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [params, setParams] = useSearchParams();
  const asked = params.get('sort');
  // ?sort=quiet (from Today's "haven't played"): the students who were last active longest ago come first.
  const key: SortKey = asked === 'quiet' ? 'active' : SORT_KEYS.find((k) => k === asked) ?? 'name';
  const way = asked === 'quiet' ? 'ascending' : params.get('way') === 'down' ? 'descending' : params.get('way') === 'up' ? 'ascending' : firstWay(key);

  useEffect(() => {
    let current = true;
    fetchClassOverview(classId).then(
      (list) => current && setStudents(list),
      (error) => current && setFailed(errorText(error)),
    );
    // The years load on their own: if they fail, the roster still shows (with a note).
    fetchStudentYears(classId).then(
      (list) => current && setYears(list),
      (error) => current && setYearNote(errorText(error)),
    );
    fetchLadderCaps(classId).then(
      (list) => current && setCaps(list),
      () => {},
    );
    fetchTrainingExcused(classId).then(
      (list) => current && setExcused(list),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [classId]);

  async function changeYear(student: RosterStudent, value: string) {
    const level = value === '' ? null : Number(value);
    const before = years;
    setYears((y) => {
      const next = { ...y };
      if (level === null) delete next[student.id];
      else next[student.id] = { year: level, by: 'teacher' };
      return next;
    });
    try {
      await setStudentYear(student.id, level);
      setYearNote(level === null ? `${student.name} will be asked their year next time they sign in.` : `${student.name} is now in ${yearName(level)}.`);
    } catch (error) {
      setYears(before);
      setYearNote(errorText(error));
    }
  }

  async function changeCap(student: RosterStudent, capped: boolean) {
    const before = caps;
    setCaps((c) => {
      const next = new Set(c);
      if (capped) next.add(student.id);
      else next.delete(student.id);
      return next;
    });
    try {
      await setLadderCap(student.id, capped);
      setYearNote(capped ? `${student.name} stops at Year 6: no Year 7 or 8 maths on their path.` : `${student.name} can go on to Year 7 and 8 maths.`);
    } catch (error) {
      setCaps(before);
      setYearNote(errorText(error));
    }
  }

  async function changeExcused(student: RosterStudent, on: boolean) {
    const before = excused;
    setExcused((c) => {
      const next = new Set(c);
      if (on) next.add(student.id);
      else next.delete(student.id);
      return next;
    });
    try {
      await setTrainingExcused(student.id, on);
      setYearNote(on ? `${student.name} doesn’t have to do Training before the games.` : `${student.name} does Training before the games when the class does.`);
    } catch (error) {
      setExcused(before);
      setYearNote(errorText(error));
    }
  }

  function sortBy(next: SortKey) {
    const nextWay = next === key ? (way === 'ascending' ? 'descending' : 'ascending') : firstWay(next);
    setParams(
      (p) => {
        const out = new URLSearchParams(p);
        out.set('sort', next);
        out.set('way', nextWay === 'ascending' ? 'up' : 'down');
        return out;
      },
      { replace: true },
    );
  }

  const wanted = filter.trim().toLowerCase();
  const shown = useMemo(() => {
    const list = (students ?? []).filter(
      (s) => s.name.toLowerCase().includes(wanted) || (!hideReal && (s.realName ?? '').toLowerCase().includes(wanted)),
    );
    const sign = way === 'ascending' ? 1 : -1;
    return list.sort((a, b) => sign * compare(key, a, b, years, literacy) || byText(a.name, b.name));
  }, [students, wanted, hideReal, key, way, years, literacy]);

  const head = (k: SortKey, label: string) => (
    <th scope="col" aria-sort={k === key ? way : undefined}>
      <button type="button" className="roster__sort" onClick={() => sortBy(k)}>
        {label}
        <span aria-hidden="true">{k === key ? (way === 'ascending' ? ' ▲' : ' ▼') : ''}</span>
        {k !== key && <span aria-hidden="true" className="roster__sortable"> ↕</span>}
      </button>
    </th>
  );

  return (
    <section className="panel" aria-labelledby="roster-title">
      <h2 id="roster-title" className="panel__title">
        Students in {name}
        {students && <span className="panel__count">{students.length}</span>}
      </h2>
      <label className="teacher__filter">
        <span>Find a student</span>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={hideReal ? 'Player name' : 'Player name or real name'}
        />
      </label>
      {failed ? (
        <p className="panel__empty">{failed}</p>
      ) : !students ? (
        <p className="panel__empty">Loading…</p>
      ) : students.length === 0 ? (
        <p className="panel__empty">No students have joined {name} yet. Share the class code from Class set-up.</p>
      ) : shown.length === 0 ? (
        <p className="panel__empty">No students match.</p>
      ) : (
        <>
          <p className="roster__year-hint" role="status">
            {yearNote ?? 'Each student picks their year the first time they sign in. Change it here if it’s wrong. It moves up by itself each new school year. Tick “Stop at Y6” to keep Year 7 and 8 maths off a pupil’s path, or “No Training” so a pupil never has to do Training before the games.'}
          </p>
          <div className="roster__scroll">
          <table className="stats-table roster">
            <caption className="sr-only">Students in {name}. Today shows each game they played today and its questions. Questions and skips are for the last 7 days.</caption>
            <thead>
              <tr>
                {head('name', 'Student')}
                {!hideReal && head('real', 'Real name')}
                {head('active', 'Last active')}
                {head('today', 'Today: games (questions)')}
                {head('shown', 'Questions (7 days)')}
                {head('skipped', 'Skipped')}
                {head('ladder', literacy ? 'Literacy skills ticked' : 'Maths ladder')}
                {head('focus', literacy ? 'Literacy focus' : 'Maths focus')}
                {head('year', 'Year')}
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id} className={s.hidden ? 'is-hidden' : undefined}>
                  <th scope="row">
                    <Link to={s.id} className="roster__student">
                      <AvatarImage avatar={s.avatar} size={26} />
                      <span>{s.name}</span>
                    </Link>
                    {s.hidden && <span className="tag tag--hidden">Hidden</span>}
                  </th>
                  {!hideReal && <td>{s.realName ?? '–'}</td>}
                  <td className={`roster__nowrap${quietWeek(s.lastActive) ? ' roster__look' : ''}`} title={quietWeek(s.lastActive) ? 'Not active for more than a week' : undefined}>
                    {s.lastActive ? whenPlayed(s.lastActive) : 'Not yet'}
                  </td>
                  <td className="roster__today">
                    {s.today.length === 0 ? (
                      <span className="roster__none">–</span>
                    ) : (
                      <ul aria-label={`${todayTotal(s)} questions today`}>
                        {s.today.map((g) => (
                          <li key={g.game}>
                            {gameName(g.game)} <b>{g.shown}</b>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td>{s.shown}</td>
                  <td className={skipsALot(s.skipped, s.shown) ? 'roster__look' : undefined} title={skipsALot(s.skipped, s.shown) ? 'Skips more than 15% of questions' : undefined}>
                    {share(s.skipped, s.shown)}
                  </td>
                  <td>
                    {literacy ? (
                      <Link to={`/teacher/${classId}/maths/skills?pupil=${s.id}`} title="See on the Skill map">
                        {literacyTicked(literacy.get(s.id))}
                      </Link>
                    ) : s.focus.ladder?.furthest ? (
                      <Link to={`/teacher/${classId}/maths/skills?pupil=${s.id}`} title="See on the Skill map">
                        {ladderText(s.focus)}
                      </Link>
                    ) : (
                      ladderText(s.focus)
                    )}
                  </td>
                  <td className="roster__focus">{literacy ? literacyFocusText(literacy.get(s.id)) : focusText(s.focus)}</td>
                  <td>
                    <select
                      className="roster__year"
                      aria-label={`Year for ${s.name}`}
                      value={years[s.id] ? String(years[s.id].year) : ''}
                      onChange={(e) => void changeYear(s, e.target.value)}
                    >
                      <option value="">Not set</option>
                      {TEACHER_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {yearName(y)}
                        </option>
                      ))}
                      {years[s.id] && !(TEACHER_YEARS as readonly number[]).includes(years[s.id].year) && (
                        <option value={years[s.id].year}>{yearName(years[s.id].year)}</option>
                      )}
                    </select>
                    <label className="roster__cap" title="Year 7 and 8 maths stays off this pupil's path">
                      <input type="checkbox" aria-label={`Stop ${s.name} at Year 6`} checked={caps.has(s.id)} onChange={(e) => void changeCap(s, e.target.checked)} />
                      Stop at Y6
                    </label>
                    {trainingOn() && (
                      <label className="roster__cap" title="The games open without a Training session first, even when the class has Training before games on">
                        <input type="checkbox" aria-label={`Excuse ${s.name} from Training`} checked={excused.has(s.id)} onChange={(e) => void changeExcused(s, e.target.checked)} />
                        No Training
                      </label>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- everyone the teacher may see

function AllStudents({ classId, me, isAdmin, hideReal }: { classId: string; me: string; isAdmin: boolean; hideReal: boolean }) {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    let current = true;
    fetchPeople().then(
      (list) => current && setPeople(list),
      (error) => current && setFailed(errorText(error)),
    );
    return () => {
      current = false;
    };
  }, []);

  const wanted = filter.trim().toLowerCase();
  const shown = (people ?? []).filter(
    (p) => p.display_name.toLowerCase().includes(wanted) || (!hideReal && (p.real_name ?? '').toLowerCase().includes(wanted)),
  );
  const title = isAdmin ? 'Whole school' : 'All my students';

  return (
    <section className="panel" aria-labelledby="people-title">
      <h2 id="people-title" className="panel__title">
        {title}
        {people && <span className="panel__count">{people.length}</span>}
      </h2>
      <p className="students__note">
        {isAdmin ? 'Every student and teacher in the school.' : 'The students in every class you teach, and the school’s teachers.'}
      </p>
      <label className="teacher__filter">
        <span>Find a player</span>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={hideReal ? 'Player name' : 'Player name or real name'}
        />
      </label>
      {failed ? (
        <p className="panel__empty">{failed}</p>
      ) : !people ? (
        <p className="panel__empty">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="panel__empty">No players match.</p>
      ) : (
        <ul className="people-list">
          {shown.map((person) => {
            const games = person.bot_games + person.friend_games;
            return (
              <li key={person.id} className={person.hidden ? 'is-hidden' : undefined}>
                <Link to={`/teacher/${classId}/students/${person.id}`} className="people-list__row">
                  <AvatarImage avatar={person.avatar} size={40} />
                  <span className="people-list__name">
                    {person.display_name}
                    {person.id === me && <span className="tag">You</span>}
                    {person.role === 'teacher' && <span className="tag tag--teacher">Teacher</span>}
                    {person.hidden && <span className="tag tag--hidden">Hidden</span>}
                    {!hideReal && person.real_name && <span className="people-list__real">{person.real_name}</span>}
                  </span>
                  <span className="people-list__games">
                    {games} game{games === 1 ? '' : 's'}
                  </span>
                  <span className="people-list__when">
                    {person.last_played ? `Last played ${whenPlayed(person.last_played).toLowerCase()}` : 'Not played yet'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- seasons and end of year

function Seasons({ isAdmin }: { isAdmin: boolean }) {
  if (!isAdmin && !ALL_GAMES.some((game) => game.SeasonPanels)) return null;
  return (
    <>
      <h2 className="teacher__group-title">Seasons and end of year</h2>
      <p className="teacher__group-note">Resets that can’t be undone. Most are for the start of a new year.</p>
      <Suspense fallback={null}>{ALL_GAMES.map((game) => game.SeasonPanels && <game.SeasonPanels key={game.id} />)}</Suspense>
      {isAdmin && (
        <p className="teacher__group-note">
          The new points season is now on <Link to="/teacher/admin/year">Admin → End of year</Link>.
        </p>
      )}
    </>
  );
}
