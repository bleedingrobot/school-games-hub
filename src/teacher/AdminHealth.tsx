/**
 * Admin > Site health (/teacher/admin/health; James, 9 Dec 2026 NZ): what went wrong on pupils' and teachers' screens, one
 * line per different error, most recently seen first, with how many times, how many people and which page. The browser
 * side is src/lib/errorLog.ts; the list is site_errors_list() (migration 20261209162007). Kept 30 days.
 */
import { useEffect, useState } from 'react';
import { fetchSiteErrors, type SiteError } from '../data/siteHealth';
import { FriendlyError } from '../data/profile';
import { gameLabel } from '../games/registry';
import '../pages/teacher-page.css';
import './admin.css';

const RANGES = [
  { days: 1, label: 'Today' },
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
];

export const KIND_WORDS: Record<SiteError['kind'], string> = {
  crash: 'Page crashed',
  error: 'Error',
  promise: 'Error (in the background)',
  call: 'Server call failed',
};

const pageName = (page: string) => gameLabel(page) ?? (page === 'other' ? 'Home and other pages' : page);
const when = (iso: string) =>
  new Date(iso).toLocaleString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function AdminHealth() {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<SiteError[] | null>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let live = true;
    setRows(null);
    setStatus('');
    fetchSiteErrors(days).then(
      (r) => live && setRows(r),
      (e: unknown) => live && setStatus(e instanceof FriendlyError ? e.message : 'Something went wrong. Please try again.'),
    );
    return () => {
      live = false;
    };
  }, [days]);

  const times = (rows ?? []).reduce((n, r) => n + r.times, 0);
  const crashes = (rows ?? []).filter((r) => r.kind === 'crash').reduce((n, r) => n + r.times, 0);

  return (
    <section className="panel site-health">
      <h2 className="panel__title">Site health</h2>
      <p className="site-health__intro">
        Errors that happened on pupils’ and teachers’ screens, so a broken game shows up here before anyone tells you. The same
        error is one line, with how many times it happened and to how many people. Kept for 30 days.
      </p>
      <div className="ladder-timing__shows" role="group" aria-label="Show">
        {RANGES.map((r) => (
          <button key={r.days} type="button" className="ladder-timing__show" aria-pressed={days === r.days} onClick={() => setDays(r.days)}>
            {r.label}
          </button>
        ))}
      </div>
      {status && <p className="site-health__status" role="alert">{status}</p>}
      {!rows && !status && <p className="site-health__status">Loading…</p>}
      {rows && rows.length === 0 && <p className="site-health__ok" data-health-ok>No errors. All good.</p>}
      {rows && rows.length > 0 && (
        <>
          <p className="site-health__summary" data-health-summary>
            {rows.length} different {rows.length === 1 ? 'error' : 'errors'}, {times} {times === 1 ? 'time' : 'times'} in all
            {crashes > 0 && `, ${crashes} page ${crashes === 1 ? 'crash' : 'crashes'}`}.
          </p>
          <ul className="site-health__list">
            {rows.map((r) => (
              <li key={`${r.kind}|${r.page}|${r.message}|${r.source}`} className="site-health__row" data-kind={r.kind}>
                <div className="site-health__head">
                  <strong>{pageName(r.page)}</strong>
                  <span className="site-health__kind">{KIND_WORDS[r.kind]}</span>
                  <span className="site-health__count">
                    {r.times}× · {r.people} {r.people === 1 ? 'person' : 'people'}
                  </span>
                </div>
                <code className="site-health__message">{r.message}</code>
                <p className="site-health__meta">
                  Last {when(r.lastAt)}
                  {r.daysSeen > 1 && ` · on ${r.daysSeen} days since ${when(r.firstAt)}`}
                  {r.browsers.length > 0 && ` · ${r.browsers.join(', ')}`}
                  {r.names.length > 0 && ` · ${r.names.join(', ')}${r.people > r.names.length ? '…' : ''}`}
                </p>
                {r.source && <p className="site-health__source">{r.source}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
