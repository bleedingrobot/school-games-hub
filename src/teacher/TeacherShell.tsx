/**
 * The teacher area (docs/TEACHER-VIEW-PLAN.md, section 4.1, stage 1): one header and one class for every teacher page, with the
 * class in the address so links and the back button keep it.
 *
 *   /teacher/:classId            Today
 *   /teacher/:classId/progress   Progress (every pupil's step in every Foundational game)
 *   /teacher/:classId/students   Students (the class roster; /students/:studentId is one student's page)
 *   /teacher/:classId/maths      Maths: Focus, Skill map, Skipped questions; or Literacy: Focus, Skill map (the header's subject switch)
 *   /teacher/:classId/quests     Quests (weekly class quests: start one, every pupil's days)
 *   /teacher/:classId/games      Games (the Games table; /games/:gameId is a game's settings on a narrow screen)
 *   /teacher/:classId/pulse      Pulse (the whole school's use of the hub, live: every game, counts only); an admin's is under Admin
 *   /teacher/:classId/setup      Class set-up (the class's My classes panel)
 *   /teacher/admin               Admin (school admins only: Overview, Classes, Students, Teachers, New class settings, Class Live times, School quests, End of year)
 *
 * The old addresses (/teacher, /classes, /focus?class=, /skills?class=) land on the remembered class through TeacherEntry.
 * The pages hide themselves from students, but that's only for tidiness: the database checks every action.
 */
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { fetchClasses, type ClassSummary } from '../data/classes';
import { MyClasses } from '../pages/MyClasses';
import { prettyCode } from '../../shared/multiplayer';
import { showdownOn } from '../games/showdown/switch';
import { classliveOn } from '../games/classlive/switch';
import { mineFirst, rememberedClass, TeacherClassPicker, TeacherClassProvider, useTeacherClass } from './TeacherClass';
import { useOnlineNow } from '../data/onlineNow';
import { AdminNav } from './AdminNav';
import { LiteracyOpen } from './literacy/LiteracyOpen';
import { useTeacherSubject, type Subject } from './teacherSubject';
import './teacher-shell.css';
import './teacher-kit.css';

function TeachersOnly() {
  return (
    <section className="coming-soon">
      <div className="coming-soon__emoji" aria-hidden="true">
        🔒
      </div>
      <h1>Teachers only</h1>
      <p className="coming-soon__text">This page is for teachers.</p>
    </section>
  );
}

/**
 * The part of the address after the class ("", "maths/skills", "setup"…), so switching class keeps the tab. A student's page
 * goes back to the Students list: the student is in the class being left.
 */
function sectionOf(pathname: string): string {
  const parts = pathname.replace(/\/+$/, '').split('/').slice(3);
  if (parts[0] === 'students') return 'students';
  return parts.join('/');
}

const pathFor = (classId: string, section = '') => `/teacher/${classId}${section ? `/${section}` : ''}`;

/** Layout route for /teacher/:classId/* and /teacher/admin. */
export function TeacherShell() {
  const { profile } = useAuth();
  const { classId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onPick = useCallback(
    (id: string) => navigate(pathFor(id, classId ? sectionOf(pathname) : '')),
    [navigate, classId, pathname],
  );
  if (profile?.role !== 'teacher') return <TeachersOnly />;
  return (
    <TeacherClassProvider chosen={classId ?? null} onPick={onPick}>
      <ShellBody inAddress={classId ?? null} mode={classId ? 'class' : 'admin'} isAdmin={profile.school_admin === true} />
    </TeacherClassProvider>
  );
}

/** 'class': /teacher/:classId; 'admin': /teacher/admin; 'entry': /teacher with no class yet (opens the first one made). */
type ShellMode = 'class' | 'admin' | 'entry';

function ShellBody({ inAddress, mode, isAdmin }: { inAddress: string | null; mode: ShellMode; isAdmin: boolean }) {
  const { ready, classes, classId, failed } = useTeacherClass();
  const { pathname, search } = useLocation();
  if (!ready) {
    return (
      <p className="teacher__classes-link" role="status">
        Loading…
      </p>
    );
  }
  if (classes.length === 0) return <NoClass failed={failed} />;
  // A class that isn't in the list (archived, someone else's, a typo) opens the remembered one instead, on the same tab.
  if (mode === 'entry') return <Navigate to={pathFor(classId!)} replace />;
  if (inAddress && inAddress !== classId) return <Navigate to={`${pathFor(classId!, sectionOf(pathname))}${search}`} replace />;
  return (
    <div className="teacher teacher-shell">
      <TeacherUiScale />
      {mode === 'admin' ? <AdminHeader /> : <TeacherHeader isAdmin={isAdmin} />}
      <Suspense fallback={<div className="loading" role="status" data-page-loading>Loading…</div>}>
        <Outlet />
      </Suspense>
    </div>
  );
}

/**
 * Teacher pages use a smaller type scale than the pupils' hub (teacher-shell.css: html.teacher-ui), so more fits on a laptop.
 * Class Live is left out: it is the projector's big-screen page.
 */
function TeacherUiScale() {
  const { pathname } = useLocation();
  // Only a class's Class Live page (the projector); Admin's Class Live times is an ordinary teacher page.
  const on = !/^\/teacher\/(?!admin\/)[^/]+\/classlive\/?$/.test(pathname);
  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add('teacher-ui');
    return () => document.documentElement.classList.remove('teacher-ui');
  }, [on]);
  return null;
}

/** On a phone the tabs are one row that slides sideways: the open one is brought into sight. */
function useOpenTabInSight() {
  const { pathname } = useLocation();
  const row = useRef<HTMLElement>(null);
  useEffect(() => {
    const open = row.current?.querySelector<HTMLElement>('.active');
    if (row.current && open) row.current.scrollLeft = open.offsetLeft - (row.current.clientWidth - open.offsetWidth) / 2;
  }, [pathname]);
  return row;
}

/** /teacher/admin is about the whole school, so it has its own header (not a class's), with a way back to the class. */
function AdminHeader() {
  const { current, classId } = useTeacherClass();
  return (
    <header className="teacher-head teacher-head--admin">
      <div className="teacher-head__top">
        <h1 className="teacher-head__name">School admin</h1>
        {current && classId && (
          <NavLink to={pathFor(classId)} className="teacher-head__back">
            ← Back to {current.name}
          </NavLink>
        )}
      </div>
    </header>
  );
}

/** How many of the class (and the school) have the hub open right now. Counts only, so it is safe on a projector. */
function OnlineNowFact({ classId, members }: { classId: string; members: number }) {
  const online = useOnlineNow(classId);
  if (!online) return null;
  const inClass = online.class ?? 0;
  return (
    <span className="teacher-head__online" data-online-now>
      <span className={`online-dot${inClass > 0 ? ' online-dot--on' : ''}`} aria-hidden="true" />
      <strong>{inClass}</strong>&nbsp;of {members} online now · {online.school} in the school
    </span>
  );
}

/** Maths tab pages that literacy has too; the others are about maths only. */
const BOTH_SUBJECTS = ['maths', 'maths/skills', 'maths/markers'];

/** One switch for the whole teacher area: the same class screens, showing maths or literacy. */
function SubjectSwitch({ classId }: { classId: string }) {
  const [subject, setSubject] = useTeacherSubject();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const section = sectionOf(pathname);
  // Progress is only about maths: a link to it turns the switch, as on the Maths tab's own pages (TeacherMaths).
  useEffect(() => {
    if (section === 'progress') setSubject('maths');
  }, [section, setSubject]);
  const show = (next: Subject) => {
    // A page only maths has makes way for one that both have.
    if (next === 'literacy' && section === 'progress') navigate(pathFor(classId, 'maths/skills'));
    else if (next === 'literacy' && section.startsWith('maths/') && !BOTH_SUBJECTS.includes(section)) navigate(pathFor(classId, 'maths'));
    setSubject(next);
  };
  return (
    <div className="teacher-subject" role="group" aria-label="Subject">
      {(['maths', 'literacy'] as const).map((s) => (
        <button key={s} type="button" aria-pressed={s === subject} onClick={() => show(s)}>
          {s === 'maths' ? 'Maths' : 'Literacy'}
        </button>
      ))}
    </div>
  );
}

function TeacherHeader({ isAdmin }: { isAdmin: boolean }) {
  const { current, classId } = useTeacherClass();
  const [subject] = useTeacherSubject();
  const row = useOpenTabInSight();
  if (!current || !classId) return null;
  const tabs = [
    { to: pathFor(classId), label: 'Today', end: true },
    { to: pathFor(classId, 'week'), label: 'This week' },
    // The steps of the Foundational maths games; literacy's progress is its Skill map.
    ...(subject === 'maths' ? [{ to: pathFor(classId, 'progress'), label: 'Progress' }] : []),
    { to: pathFor(classId, 'students'), label: 'Students' },
    { to: pathFor(classId, 'maths'), label: subject === 'maths' ? 'Maths' : 'Literacy' },
    { to: pathFor(classId, 'spelling'), label: 'Spelling' },
    { to: pathFor(classId, 'games'), label: 'Games' },
    { to: pathFor(classId, 'quests'), label: 'Quests' },
    // Class Showdown is part of the Class Live page when that is on (James, 24 Nov 2026).
    ...(showdownOn() && !classliveOn() ? [{ to: pathFor(classId, 'showdown'), label: 'Class Showdown' }] : []),
    ...(classliveOn() ? [{ to: pathFor(classId, 'classlive'), label: 'Class Live' }] : []),
    // A school admin finds Pulse under Admin (it is about the whole school); other teachers keep it here.
    ...(isAdmin ? [] : [{ to: pathFor(classId, 'pulse'), label: 'Pulse' }]),
    { to: pathFor(classId, 'setup'), label: 'Class set-up' },
  ];
  return (
    <header className="teacher-head">
      <div className="teacher-head__top">
        <h1 className="teacher-head__name">
          {current.name}
          {!current.teaching && (
            <>
              {' '}
              <span className="teacher-head__not-mine">(not mine)</span>
            </>
          )}
        </h1>
        {/* One row: the class, its facts, then the class picker on the right (the review asked for a slimmer header). */}
        <p className="teacher-head__facts">
          <span>
            {current.members} student{current.members === 1 ? '' : 's'}
          </span>
          <span>
            Code {prettyCode(current.warp_code)}
            {current.warp_mode === 'off' ? ' (off)' : current.warp_mode === 'ask' ? ' (asks you first)' : ''}
          </span>
          <OnlineNowFact classId={classId} members={current.members} />
        </p>
        <SubjectSwitch classId={classId} />
        <TeacherClassPicker />
      </div>
      <nav ref={row} className="teacher-tabs" aria-label="Teacher pages">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="teacher-tabs__tab">
            {t.label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink to="/teacher/admin" className="teacher-tabs__tab teacher-tabs__tab--admin">
            Admin
          </NavLink>
        )}
      </nav>
    </header>
  );
}

/** A teacher with no class yet: make one (today's My classes page). */
function NoClass({ failed }: { failed: string | null }) {
  const { reload } = useTeacherClass();
  return (
    <div className="teacher teacher-shell">
      <p className="teacher__classes-link teacher-shell__no-class" role="status">
        {failed ?? 'You don’t teach a class yet.'} Make one below, then share its code with your students.
      </p>
      <MyClasses onChanged={() => void reload()} noWayBack />
    </div>
  );
}

/**
 * /teacher, and the old /classes, /focus and /skills: open the class named in the address (?class=), else the one this visit
 * last used, else the first class I teach, on the right tab. Anything else in the address (a skill map's ?student= and
 * ?skill=) comes along.
 */
export function TeacherEntry({ section = '' }: { section?: string }) {
  const { profile } = useAuth();
  const [params] = useSearchParams();
  const named = params.get('class');
  const [classes, setClasses] = useState<ClassSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const teacher = profile?.role === 'teacher';

  useEffect(() => {
    if (!teacher || named) return;
    let current = true;
    fetchClasses().then(
      (list) => current && setClasses(list),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [teacher, named]);

  if (!teacher) return <TeachersOnly />;
  const rest = new URLSearchParams(params);
  rest.delete('class');
  const search = rest.toString() ? `?${rest}` : '';
  if (named) return <Navigate to={`${pathFor(named, section)}${search}`} replace />;
  if (failed) return <TeacherShellWithoutClass />;
  if (!classes) {
    return (
      <p className="teacher__classes-link" role="status">
        Loading…
      </p>
    );
  }
  const sorted = mineFirst(classes);
  const target = sorted.find((c) => c.id === rememberedClass()) ?? sorted[0];
  if (!target) return <TeacherShellWithoutClass />;
  return <Navigate to={`${pathFor(target.id, section)}${search}`} replace />;
}

/** No class to open: the shell shows the no-class page (and says why, if the list couldn't load). */
function TeacherShellWithoutClass() {
  return (
    <TeacherClassProvider>
      <ShellBody inAddress={null} mode="entry" isAdmin={false} />
    </TeacherClassProvider>
  );
}

/** The Maths tab's own tabs (the Literacy tab's, when the teacher is looking at literacy). */
export function TeacherMaths() {
  const { classId } = useTeacherClass();
  const row = useOpenTabInSight();
  const [subject, setSubject] = useTeacherSubject();
  const section = sectionOf(useLocation().pathname);
  // A link from another page can open a page only maths has: the switch follows it.
  const mathsOnly = !BOTH_SUBJECTS.includes(section);
  useEffect(() => {
    if (mathsOnly) setSubject('maths');
  }, [mathsOnly, setSubject]);
  if (!classId) return null;
  if (subject === 'literacy' && !mathsOnly) {
    return (
      <>
        <nav ref={row} className="teacher-subtabs" aria-label="Literacy">
          <NavLink to={pathFor(classId, 'maths')} end className="teacher-subtabs__tab">
            Focus
          </NavLink>
          <NavLink to={pathFor(classId, 'maths/skills')} className="teacher-subtabs__tab">
            Skill map
          </NavLink>
          <NavLink to={pathFor(classId, 'maths/markers')} className="teacher-subtabs__tab">
            Progress markers
          </NavLink>
        </nav>
        <LiteracyOpen />
        <Suspense fallback={<div className="loading" role="status" data-page-loading>Loading…</div>}>
          <Outlet />
        </Suspense>
      </>
    );
  }
  return (
    <>
      <nav ref={row} className="teacher-subtabs" aria-label="Maths">
        <NavLink to={pathFor(classId, 'maths')} end className="teacher-subtabs__tab">
          Focus
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/skills')} className="teacher-subtabs__tab">
          Skill map
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/videos')} className="teacher-subtabs__tab">
          Videos
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/skips')} className="teacher-subtabs__tab">
          Skipped questions
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/hardest')} className="teacher-subtabs__tab">
          Hardest questions
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/foundational')} className="teacher-subtabs__tab">
          Foundational skills
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/year78')} className="teacher-subtabs__tab">
          Year 7–8
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/markers')} className="teacher-subtabs__tab">
          Progress markers
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/assessments')} className="teacher-subtabs__tab">
          Assessments
        </NavLink>
        <NavLink to={pathFor(classId, 'maths/facts-check')} className="teacher-subtabs__tab">
          Facts check
        </NavLink>
      </nav>
      <Suspense fallback={<div className="loading" role="status" data-page-loading>Loading…</div>}>
        <Outlet />
      </Suspense>
    </>
  );
}

/** /teacher/admin: school admins only (section 4.7). A grouped side menu (AdminNav: People, Games and events, Calendar, Maths and insights) beside the open page. */
export function TeacherAdmin() {
  const { profile } = useAuth();
  if (profile?.school_admin !== true) {
    return (
      <section className="panel">
        <h2 className="panel__title">Admin</h2>
        <p className="panel__empty">This page is for school admins.</p>
      </section>
    );
  }
  return (
    <div className="admin-layout">
      <AdminNav />
      <div className="admin-layout__main">
        <Suspense fallback={<div className="loading" role="status" data-page-loading>Loading…</div>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
