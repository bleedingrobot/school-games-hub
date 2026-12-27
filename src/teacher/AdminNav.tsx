/**
 * The School admin side menu (/teacher/admin): every admin page in five groups, with a red count beside a page that has something
 * waiting (students in no class, leaving pupils to decide). On a laptop it sits down the left; on a phone or an upright iPad it
 * folds into one "Menu" button under the title. Mock-ups: https://claude.ai/artifact/5zWonv2vyrCzF5vvQueX7R (option A, 3 Dec 2026).
 */
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { fetchAdminOverview } from '../data/admin';
import { fetchLegacyRequests } from '../data/legacy';
import { classliveOn } from '../games/classlive/switch';
import './admin.css';

export interface AdminPage {
  to: string;
  label: string;
  /** Which waiting count (if any) shows beside it. */
  count?: 'noClass' | 'leavers' | 'overview';
  /** Only shown when this says so (Class Live times needs Class Live on). */
  when?: () => boolean;
}

export const ADMIN_GROUPS: { title: string | null; pages: AdminPage[] }[] = [
  { title: null, pages: [{ to: '/teacher/admin', label: 'Overview', count: 'overview' }] },
  {
    title: 'People',
    pages: [
      { to: '/teacher/admin/classes', label: 'Classes' },
      { to: '/teacher/admin/students', label: 'Students', count: 'noClass' },
      { to: '/teacher/admin/teachers', label: 'Teachers' },
      { to: '/teacher/admin/leavers', label: 'Leaving pupils', count: 'leavers' },
    ],
  },
  {
    title: 'Games and events',
    pages: [
      { to: '/teacher/admin/releases', label: 'Game releases' },
      { to: '/teacher/admin/quests', label: 'School quests' },
      { to: '/teacher/admin/classlive', label: 'Class Live times', when: classliveOn },
      { to: '/teacher/admin/defaults', label: 'New class settings' },
    ],
  },
  {
    title: 'Calendar',
    pages: [
      { to: '/teacher/admin/terms', label: 'Term dates' },
      { to: '/teacher/admin/year', label: 'End of year' },
    ],
  },
  {
    title: 'Maths and insights',
    pages: [
      { to: '/teacher/admin/pulse', label: 'Pulse' },
      { to: '/teacher/admin/feedback', label: 'Question feedback' },
      { to: '/teacher/admin/timing', label: 'Ladder timing' },
      { to: '/teacher/admin/health', label: 'Site health' },
    ],
  },
];

interface Waiting {
  noClass: number;
  leavers: number;
  overview: number;
}

/** The waiting counts, read again whenever the admin moves to another page (so a sorted list clears its count). */
function useWaiting(pathname: string): Waiting | null {
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([fetchAdminOverview(), fetchLegacyRequests().catch(() => [])])
      .then(([o, leavers]) => {
        if (!live) return;
        const pending = (leavers ?? []).filter((r) => r.status === 'pending').length;
        const items = [o.noClass > 0, pending > 0, o.classesNoTeacher.length > 0, o.oldWarp > 0].filter(Boolean).length;
        setWaiting({ noClass: o.noClass, leavers: pending, overview: items });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pathname]);
  return waiting;
}

function Count({ n }: { n: number | undefined }) {
  if (!n) return null;
  return (
    <span className="admin-nav__count" aria-hidden="true" data-admin-count>
      {n}
    </span>
  );
}

export function AdminNav() {
  const { pathname } = useLocation();
  const waiting = useWaiting(pathname);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const groups = ADMIN_GROUPS.map((g) => ({ ...g, pages: g.pages.filter((p) => !p.when || p.when()) }));
  const all = groups.flatMap((g) => g.pages);
  const here =
    all.filter((p) => p.to !== '/teacher/admin' && (pathname === p.to || pathname.startsWith(`${p.to}/`)))[0] ?? all[0];
  const total = (waiting?.noClass ?? 0) + (waiting?.leavers ?? 0);
  return (
    <nav className={`admin-nav${open ? ' admin-nav--open' : ''}`} aria-label="Admin">
      <button
        type="button"
        className="admin-nav__toggle"
        aria-expanded={open}
        aria-controls="admin-nav-list"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">☰</span> Menu: {here.label}
        {/* All the pages' waiting counts together, so it says so (the open menu shows each page's own). */}
        {total > 0 && (
          <span className="admin-nav__count" aria-hidden="true" data-admin-count>
            {total} waiting
          </span>
        )}
        <span className="admin-nav__caret" aria-hidden="true">
          {open ? '▴' : '▾'}
        </span>
      </button>
      <div className="admin-nav__list" id="admin-nav-list">
        {groups.map((g) =>
          g.pages.length === 0 ? null : (
            <div className="admin-nav__group" key={g.title ?? 'top'}>
              {g.title && <p className="admin-nav__title">{g.title}</p>}
              {g.pages.map((p) => (
                <NavLink key={p.to} to={p.to} end={p.to === '/teacher/admin'} className="admin-nav__link">
                  <span>{p.label}</span>
                  <Count n={p.count ? waiting?.[p.count] : undefined} />
                </NavLink>
              ))}
            </div>
          ),
        )}
      </div>
    </nav>
  );
}
