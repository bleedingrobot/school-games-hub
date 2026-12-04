/**
 * The Admin pages (/teacher/admin; docs/TEACHER-VIEW-PLAN.md, section 4.7, stage 6): the school at a glance, every class, every
 * student, and the teachers. For school admins only. The database checks every call and only reads the admin's own school.
 */
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { AvatarImage } from '../avatar/AvatarImage';
import { whenPlayed } from '../components/MyGames';
import {
  copyDefaultsToClasses,
  createClassFor,
  fetchAdminClasses,
  fetchAdminOverview,
  fetchAdminStudents,
  fetchAdminTeachers,
  setSchoolAdmin,
  type AdminClass,
  type AdminOverview as Overview,
  type AdminStudent,
  type AdminTeacher,
} from '../data/admin';
import { addCoTeacher, archiveClass, removeCoTeacher } from '../data/classes';
import { fetchLegacyRequests } from '../data/legacy';
import { FriendlyError } from '../data/profile';
import { fetchClassYears, yearsText, type ClassYears } from '../data/years';
import { setRole } from '../data/teacher';
import { share } from '../pages/TeacherQuestionSkips';
import { ALL_SWITCH_COLUMNS } from '../data/games';
import { trainingOn } from '../training/switch';
import { classliveOn } from '../games/classlive/switch';
import { GamesTable } from './Games';
import { useHideRealNames } from './Students';
import { LessonControls } from './Today';
import { TrophySeasonPanel } from '../trophies/TeacherTrophies';
import { useTeacherClass } from './TeacherClass';
import '../pages/teacher-page.css';
import '../pages/classes.css';
import './students.css';
import './admin.css';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Loads once on arrival. */
function useLoaded<T>(load: () => Promise<T>): { data: T | null; failed: string | null; reload: () => Promise<void> } {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setData(await load());
      setFailed(null);
    } catch (error) {
      setFailed(errorText(error));
    }
  }, [load]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, failed, reload };
}

// ---------------------------------------------------------------- Overview

export function AdminOverview() {
  const { data, failed } = useLoaded(fetchAdminOverview);
  const leavers = useLoaded(fetchLegacyRequests);
  if (failed) return <p className="panel panel__empty">{failed}</p>;
  if (!data) return <p className="panel panel__empty">Loading…</p>;
  return (
    <>
      <NeedsAdmin o={data} leaversWaiting={leavers.data?.filter((r) => r.status === 'pending').length ?? 0} />
      <TheSchool o={data} />
      <TrophySeasonPanel />
      <QuickActions />
    </>
  );
}

/** One to-do card: a big count, what it is, and a link to sort it. A zero shows as a calm green "All good" card. */
function Todo({ n, text, to, action }: { n: number; text: ReactNode; to?: string; action: string }) {
  return (
    <li className={`admin__todo${n === 0 ? ' admin__todo--ok' : ''}`}>
      <span className="admin__todo-n">{n}</span>
      <span className="admin__todo-text">{text}</span>
      {n === 0 ? <span className="admin__todo-ok">All good</span> : to ? <Link to={to}>{action} →</Link> : null}
    </li>
  );
}

function NeedsAdmin({ o, leaversWaiting = 0 }: { o: Overview; leaversWaiting?: number }) {
  const noTeacher = o.classesNoTeacher;
  return (
    <section className="panel" aria-labelledby="needs-title">
      <h2 id="needs-title" className="panel__title">
        Needs an admin
      </h2>
      <ul className="admin__todos">
        <Todo
          n={o.noClass}
          text={o.noClass === 1 ? 'student isn’t in a class' : 'students aren’t in a class'}
          to="/teacher/admin/students?show=noclass"
          action="Sort them"
        />
        <Todo
          n={leaversWaiting}
          text={leaversWaiting === 1 ? 'leaving pupil wants to keep their account' : 'leaving pupils want to keep their account'}
          to="/teacher/admin/leavers"
          action="Review"
        />
        <Todo
          n={noTeacher.length}
          text={
            noTeacher.length === 0
              ? 'classes without a teacher'
              : `${noTeacher.length === 1 ? 'class has' : 'classes have'} no teacher: ${noTeacher.map((c) => c.name).join(', ')}`
          }
          to="/teacher/admin/classes?show=noteacher"
          action="Add a teacher"
        />
        {o.oldWarp > 0 && (
          <Todo
            n={o.oldWarp}
            text={o.oldWarp === 1 ? 'student has waited more than a day to join a class' : 'students have waited more than a day to join a class'}
            action=""
          />
        )}
      </ul>
    </section>
  );
}

function TheSchool({ o }: { o: Overview }) {
  const c = o.counts;
  const n = (v: number) => v.toLocaleString('en-NZ');
  const rows: [string, string][] = [
    ['Classes', n(c.classes)],
    ['Students', n(c.students)],
    ['Teachers', `${n(c.teachers)} (${plural(c.admins, 'admin', 'admins')})`],
    ['Students active this week', n(c.activeWeek)],
    ['Questions this week', n(c.shownWeek)],
    ['Skipped', share(c.skippedWeek, c.shownWeek)],
  ];
  return (
    <section className="panel" aria-labelledby="school-title">
      <h2 id="school-title" className="panel__title">
        The school
      </h2>
      <dl className="admin__facts">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Shortcuts to the jobs an admin does most, so they don't have to hunt in the menu. */
function QuickActions() {
  const links: [string, string][] = [
    ['/teacher/admin/classes', 'Make a class'],
    ['/teacher/admin/quests', 'Start a school quest'],
    ...(classliveOn() ? ([['/teacher/admin/classlive', 'Set Class Live times']] as [string, string][]) : []),
    ['/teacher/admin/terms', 'Term dates'],
    ['/teacher/admin/pulse', 'Open Pulse'],
  ];
  return (
    <section className="panel" aria-labelledby="quick-title">
      <h2 id="quick-title" className="panel__title">
        Quick actions
      </h2>
      <div className="admin__quick">
        {links.map(([to, label]) => (
          <Link key={to} to={to} className="admin__quick-link">
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Classes

type ClassShow = 'current' | 'noteacher' | 'archived';
const CLASS_SHOWS: { id: ClassShow; label: string }[] = [
  { id: 'current', label: 'Current' },
  { id: 'noteacher', label: 'No teacher' },
  { id: 'archived', label: 'Archived' },
];
const CLASS_FILTERS: Record<ClassShow, (c: AdminClass) => boolean> = {
  current: (c) => !c.archived,
  noteacher: (c) => !c.archived && c.teachers.length === 0,
  archived: (c) => c.archived,
};
const CODE_MODES = { on: '(on)', ask: '(asks first)', off: '(off)' };

export function AdminClasses() {
  const { data, failed, reload } = useLoaded(fetchAdminClasses);
  // The years of each class's pupils (they pick their own; data/years.ts). Just a label: missing is fine.
  const [years, setYears] = useState<Record<string, ClassYears>>({});
  useEffect(() => {
    if (data) fetchClassYears().then(setYears, () => undefined);
  }, [data]);
  const people = useLoaded(fetchAdminTeachers);
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const asked = params.get('show');
  const show: ClassShow = CLASS_SHOWS.find((s) => s.id === asked)?.id ?? 'current';
  const teachers = people.data ?? [];

  const choose = (next: ClassShow) =>
    setParams(
      (p) => {
        const out = new URLSearchParams(p);
        if (next === 'current') out.delete('show');
        else out.set('show', next);
        return out;
      },
      { replace: true },
    );

  async function act(task: () => Promise<void>, done: string) {
    setBusy(true);
    setStatus(null);
    try {
      await task();
      setStatus(done);
      await reload();
    } catch (error) {
      setStatus(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  const shown = (data ?? []).filter(CLASS_FILTERS[show]);
  return (
    <>
      <div className="students-bar">
        <div className="students-show" role="group" aria-label="Show">
          {CLASS_SHOWS.map((s) => (
            <button key={s.id} type="button" className="students-show__choice" aria-pressed={show === s.id} onClick={() => choose(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <section className="panel" aria-labelledby="admin-classes-title">
        <h2 id="admin-classes-title" className="panel__title">
          Classes
          {data && <span className="panel__count">{shown.length}</span>}
        </h2>
        {failed ? (
          <p className="panel__empty">{failed}</p>
        ) : !data ? (
          <p className="panel__empty">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="panel__empty">{data.length === 0 ? 'There are no classes yet.' : 'No classes match.'}</p>
        ) : (
          <div className="roster__scroll">
            <table className="stats-table roster admin__table admin__table--wide">
              <caption className="sr-only">Every class in the school.</caption>
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Year</th>
                  <th scope="col">Teachers</th>
                  <th scope="col">Students</th>
                  <th scope="col">Code</th>
                  <th scope="col">Last active</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <tr key={c.id} className={c.archived ? 'is-hidden' : undefined}>
                    <th scope="row">{c.archived ? <span>{c.name} (archived)</span> : <Link to={`/teacher/${c.id}`}>{c.name}</Link>}</th>
                    <td>{[c.schoolYear || '', yearsText(years[c.id])].filter(Boolean).join(' · ') || '–'}</td>
                    <td>
                      <ClassTeachers
                        c={c}
                        options={teachers}
                        busy={busy}
                        onAdd={(t) => act(() => addCoTeacher(c.id, t.id), `${t.name} teaches ${c.name} now.`)}
                        onRemove={(t) => act(() => removeCoTeacher(c.id, t.id), `${t.name} no longer teaches ${c.name}.`)}
                      />
                    </td>
                    <td>{c.students}</td>
                    <td>{c.warpCode ? `${c.warpCode} ${CODE_MODES[c.warpMode]}` : '–'}</td>
                    <td>{c.lastActive ? whenPlayed(c.lastActive) : 'Not yet'}</td>
                    <td>
                      <button
                        type="button"
                        className="button button--light-outline"
                        disabled={busy}
                        onClick={() => act(() => archiveClass(c.id, !c.archived), c.archived ? `${c.name} is back.` : `${c.name} is archived.`)}
                      >
                        {c.archived ? 'Unarchive' : 'Archive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p role="status" className="teacher__status">
          {status}
        </p>
      </section>
      <MakeClassFor teachers={teachers} onMade={reload} />
    </>
  );
}

function ClassTeachers({
  c,
  options,
  busy,
  onAdd,
  onRemove,
}: {
  c: AdminClass;
  options: AdminTeacher[];
  busy: boolean;
  onAdd: (t: { id: string; name: string }) => void;
  onRemove: (t: { id: string; name: string }) => void;
}) {
  const free = options.filter((t) => !c.teachers.some((x) => x.id === t.id));
  return (
    <div className="admin__teachers">
      {c.teachers.length === 0 && <span>No teacher</span>}
      {c.teachers.map((t) => (
        <span key={t.id} className="admin__teacher">
          {t.name}
          {!c.archived && (
            <button type="button" className="button button--light-outline admin__small" disabled={busy} aria-label={`Take ${t.name} off ${c.name}`} onClick={() => onRemove(t)}>
              Remove
            </button>
          )}
        </span>
      ))}
      {!c.archived && free.length > 0 && (
        <select
          className="admin__add"
          aria-label={`Add a teacher to ${c.name}`}
          disabled={busy}
          value=""
          onChange={(e) => {
            const t = free.find((x) => x.id === e.target.value);
            if (t) onAdd(t);
          }}
        >
          <option value="">Add a teacher</option>
          {free.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function MakeClassFor({ teachers, onMade }: { teachers: AdminTeacher[]; onMade: () => Promise<void> }) {
  const { profile } = useAuth();
  const thisYear = new Date().getFullYear();
  const me = profile?.id ?? '';
  const [name, setName] = useState('');
  const [year, setYear] = useState(String(thisYear));
  const [teacher, setTeacher] = useState(me);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const inYear = Number(year);
    if (!Number.isInteger(inYear)) {
      setStatus('Enter the school year, like ' + thisYear + '.');
      return;
    }
    setBusy(true);
    setStatus('Saving…');
    try {
      await createClassFor(name.trim(), inYear, null, teacher || me);
      setName('');
      setStatus('Class made.');
      await onMade();
    } catch (error) {
      setStatus(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="admin-make-class-title">
      <h2 id="admin-make-class-title" className="panel__title">
        Make a class
      </h2>
      <form className="classes__form" onSubmit={(e) => void submit(e)}>
        <label className="teacher__type">
          <span>Class name (optional)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Room 12" />
        </label>
        <label className="teacher__type">
          <span>School year</span>
          <input type="number" value={year} onChange={(e) => setYear(e.target.value)} min={2000} max={2100} />
        </label>
        <label className="teacher__type">
          <span>Teacher</span>
          <select value={teacher} onChange={(e) => setTeacher(e.target.value)}>
            <option value={me}>Me</option>
            {teachers
              .filter((t) => t.id !== me)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </label>
        <button type="submit" className="button button--primary" disabled={busy}>
          Make the class
        </button>
      </form>
      <p className="class-panel__hint">Leave the name blank and the class is named after the teacher’s email (the part before the @).</p>
      <p role="status" className="teacher__status">
        {status}
      </p>
    </section>
  );
}

// ---------------------------------------------------------------- Students

type Show = 'all' | 'noclass' | 'hidden' | 'quiet';
const SHOWS: { id: Show; label: string }[] = [
  { id: 'all', label: 'Everyone' },
  { id: 'noclass', label: 'Not in a class' },
  { id: 'hidden', label: 'Hidden' },
  { id: 'quiet', label: 'Not played for 30 days' },
];

const QUIET_DAYS = 30;
const noClass = (s: AdminStudent) => !s.classId || s.classArchived;
const quiet = (s: AdminStudent) => !s.lastPlayed || Date.now() - Date.parse(s.lastPlayed) > QUIET_DAYS * 86_400_000;
const FILTERS: Record<Show, (s: AdminStudent) => boolean> = {
  all: () => true,
  noclass: noClass,
  hidden: (s) => s.hidden,
  quiet,
};

export function AdminStudents() {
  const { profile } = useAuth();
  const { classId } = useTeacherClass();
  const { data, failed } = useLoaded(fetchAdminStudents);
  const [params, setParams] = useSearchParams();
  const [hideReal, setHideReal] = useHideRealNames(profile?.id ?? '');
  const [find, setFind] = useState('');
  const asked = params.get('show');
  const show: Show = SHOWS.find((s) => s.id === asked)?.id ?? 'all';

  const choose = (next: Show) =>
    setParams(
      (p) => {
        const out = new URLSearchParams(p);
        if (next === 'all') out.delete('show');
        else out.set('show', next);
        return out;
      },
      { replace: true },
    );

  const wanted = find.trim().toLowerCase();
  const shown = useMemo(
    () =>
      (data ?? []).filter(
        (s) =>
          FILTERS[show](s) && (s.name.toLowerCase().includes(wanted) || (!hideReal && (s.realName ?? '').toLowerCase().includes(wanted))),
      ),
    [data, show, wanted, hideReal],
  );

  return (
    <>
      <div className="students-bar">
        <div className="students-show" role="group" aria-label="Show">
          {SHOWS.map((s) => (
            <button key={s.id} type="button" className="students-show__choice" aria-pressed={show === s.id} onClick={() => choose(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        <label className="students-hide">
          <input type="checkbox" checked={hideReal} onChange={(e) => setHideReal(e.target.checked)} />
          Hide real names
        </label>
      </div>
      <section className="panel" aria-labelledby="admin-students-title">
        <h2 id="admin-students-title" className="panel__title">
          Students
          {data && <span className="panel__count">{shown.length}</span>}
        </h2>
        <label className="teacher__filter">
          <span>Find a student</span>
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder={hideReal ? 'Player name' : 'Player name or real name'}
          />
        </label>
        {failed ? (
          <p className="panel__empty">{failed}</p>
        ) : !data ? (
          <p className="panel__empty">Loading…</p>
        ) : shown.length === 0 ? (
          <p className="panel__empty">{data.length === 0 ? 'There are no students yet.' : 'No students match.'}</p>
        ) : (
          <>
            <p className="students__note">{plural(shown.length, 'student', 'students')}</p>
            <div className="roster__scroll">
              <table className="stats-table roster admin__table">
                <caption className="sr-only">Every student in the school.</caption>
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    {!hideReal && <th scope="col">Real name</th>}
                    <th scope="col">Class</th>
                    <th scope="col">Last played</th>
                    <th scope="col">Hidden</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((s) => (
                    <tr key={s.id} className={s.hidden ? 'is-hidden' : undefined}>
                      <th scope="row">
                        {/* Their own class's page when they have one, so "‹ Students" goes back to their class. */}
                        {(s.classId && !s.classArchived) || classId ? (
                          <Link to={`/teacher/${s.classId && !s.classArchived ? s.classId : classId}/students/${s.id}`} className="roster__student">
                            <AvatarImage avatar={s.avatar} size={32} />
                            <span>{s.name}</span>
                          </Link>
                        ) : (
                          <span className="roster__student">
                            <AvatarImage avatar={s.avatar} size={32} />
                            <span>{s.name}</span>
                          </span>
                        )}
                      </th>
                      {!hideReal && <td>{s.realName ?? '–'}</td>}
                      <td>{s.className ? `${s.className}${s.classArchived ? ' (archived)' : ''}` : '–'}</td>
                      <td>{s.lastPlayed ? whenPlayed(s.lastPlayed) : 'Not yet'}</td>
                      <td>{s.hidden ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}

// ---------------------------------------------------------------- Teachers

export function AdminTeachers() {
  const { profile } = useAuth();
  const [hideReal, setHideReal] = useHideRealNames(profile?.id ?? '');
  const { data, failed, reload } = useLoaded(fetchAdminTeachers);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function act(task: () => Promise<void>, done: string) {
    setBusy(true);
    setStatus(null);
    try {
      await task();
      setConfirming(null);
      setStatus(done);
      await reload();
    } catch (error) {
      setStatus(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="panel" aria-labelledby="admin-teachers-title">
        {/* The checkbox sits on the heading's row, not in a panel of its own (UI review). */}
        <div className="admin__title-row">
          <h2 id="admin-teachers-title" className="panel__title">
            Teachers
            {data && <span className="panel__count">{data.length}</span>}
          </h2>
          <label className="students-hide">
            <input type="checkbox" checked={hideReal} onChange={(e) => setHideReal(e.target.checked)} />
            Hide real names
          </label>
        </div>
        {failed ? (
          <p className="panel__empty">{failed}</p>
        ) : !data ? (
          <p className="panel__empty">Loading…</p>
        ) : data.length === 0 ? (
          <p className="panel__empty">There are no teachers yet.</p>
        ) : (
          <div className="roster__scroll">
            <table className="stats-table roster admin__table">
              <caption className="sr-only">Every teacher in the school.</caption>
              <thead>
                <tr>
                  <th scope="col">Teacher</th>
                  {!hideReal && <th scope="col">Real name</th>}
                  <th scope="col">Classes</th>
                  <th scope="col">School admin</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {data.map((t) => (
                  <TeacherRow
                    key={t.id}
                    t={t}
                    hideReal={hideReal}
                    busy={busy}
                    confirming={confirming === t.id}
                    onConfirm={(on) => setConfirming(on ? t.id : null)}
                    onAdmin={() => act(() => setSchoolAdmin(t.id, !t.admin), t.admin ? `${t.name} is no longer a school admin.` : `${t.name} is now a school admin.`)}
                    onRemove={() => act(() => setRole(t.id, 'student'), `${t.name} is now a student.`)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p role="status" className="teacher__status">
          {status}
        </p>
      </section>
    </>
  );
}

function TeacherRow({
  t,
  hideReal,
  busy,
  confirming,
  onConfirm,
  onAdmin,
  onRemove,
}: {
  t: AdminTeacher;
  hideReal: boolean;
  busy: boolean;
  confirming: boolean;
  onConfirm: (on: boolean) => void;
  onAdmin: () => void;
  onRemove: () => void;
}) {
  return (
    <tr>
      <th scope="row">
        <span className="roster__student">
          <AvatarImage avatar={t.avatar} size={32} />
          <span>{t.name}</span>
        </span>
      </th>
      {!hideReal && <td>{t.realName ?? '–'}</td>}
      <td>{t.classes.length > 0 ? t.classes.map((c) => c.name).join(', ') : '–'}</td>
      <td>{t.admin ? 'Yes' : 'No'}</td>
      <td>
        {t.me ? (
          'That’s you'
        ) : confirming ? (
          <div className="admin__confirm">
            <p>Remove teacher: they become a student and stop teaching their classes.</p>
            <button type="button" className="button button--primary" disabled={busy} onClick={onRemove}>
              Remove
            </button>{' '}
            <button type="button" className="button button--light-outline" disabled={busy} onClick={() => onConfirm(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="admin__actions">
            <button type="button" className="button button--light-outline" disabled={busy} onClick={onAdmin}>
              {t.admin ? 'Remove school admin' : 'Make school admin'}
            </button>
            <button type="button" className="button button--light-outline" disabled={busy} onClick={() => onConfirm(true)}>
              Remove teacher
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------- New class settings

/** Every column the defaults tab shows, so "Copy to every class" copies exactly what is on the page. */
const defaultColumns = () => [...ALL_SWITCH_COLUMNS, 'multiplayer_enabled', 'play_other_classes', 'space_reactions_enabled', 'question_skips', ...(trainingOn() ? ['training_first'] : [])];
const NO_LINKS = new Map<string, HTMLAnchorElement>();

/** The school's defaults row: the same Games table and Lesson controls, for the row a new class copies. */
export function AdminDefaults() {
  const classes = useLoaded(fetchAdminClasses);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const open = classes.data ? classes.data.filter((c) => !c.archived).length : null;

  async function copy() {
    setBusy(true);
    setAsking(false);
    try {
      const n = await copyDefaultsToClasses(defaultColumns());
      setMessage(`Copied to ${plural(n, 'class', 'classes')}.`);
    } catch (error) {
      setMessage(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="panel" aria-labelledby="defaults-title">
        <h2 id="defaults-title" className="panel__title">
          New class settings
        </h2>
        <p className="this-week__line">New classes start like this. Existing classes don’t change.</p>
        <div className="admin-defaults__copy">
          {asking ? (
            <span role="alertdialog" aria-label="Copy to every class">
              Copy these settings to {open === null ? 'every class' : plural(open, 'class', 'classes')}? Each class’s own games and lesson
              controls are replaced.{' '}
              <button type="button" className="button button--primary" autoFocus onClick={() => void copy()}>
                Copy to {open === null ? 'every class' : plural(open, 'class', 'classes')}
              </button>{' '}
              <button type="button" className="button button--light-outline" onClick={() => setAsking(false)}>
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" className="button button--light-outline" disabled={busy || open === null} onClick={() => setAsking(true)}>
              Copy to every class
            </button>
          )}
          <span role="status" className="teacher__status">
            {busy ? 'Copying…' : message}
          </span>
        </div>
      </section>
      <LessonControls target={{ kind: 'school' }} />
      <GamesTable target={{ kind: 'school' }} links={NO_LINKS} />
    </>
  );
}
