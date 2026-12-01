/**
 * Admin > Term dates (James, 1 Dec 2026): the school's four terms for a year. Teachers are reminded to run the basic facts
 * check in week 5 and week 10 of each term (Today), counted from these dates.
 */
import { useEffect, useState } from 'react';
import { fetchAdminTerms, saveAdminTerms } from './data';
import { CHECK_WEEKS, type Term } from './terms';
import './factscheck.css';

type Row = { starts: string; ends: string };
const EMPTY: Row[] = [0, 1, 2, 3].map(() => ({ starts: '', ends: '' }));

const DAY = 86_400_000;
/** Monday of week `n` of a term, as a short date. */
function weekMonday(term: Row, n: number): string | null {
  if (!term.starts || !term.ends) return null;
  const s = Date.parse(`${term.starts}T00:00:00Z`);
  const monday = s - (((new Date(s).getUTCDay() + 6) % 7) * DAY) + (n - 1) * 7 * DAY;
  const day = new Date(monday).toISOString().slice(0, 10);
  if (day > term.ends) return null;
  return new Date(monday).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function AdminTerms() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(new Date().getMonth() >= 9 ? thisYear + 1 : thisYear);
  const [all, setAll] = useState<Term[] | null>(null);
  const [rows, setRows] = useState<Row[]>(EMPTY);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchAdminTerms().then(setAll, (e: unknown) => setStatus(e instanceof Error ? e.message : 'We couldn’t load the term dates.'));
  }, []);
  useEffect(() => {
    if (!all) return;
    const mine = all.filter((t) => t.starts.startsWith(String(year)));
    setRows(EMPTY.map((empty, i) => mine[i] ?? empty));
  }, [all, year]);

  const set = (i: number, key: keyof Row, value: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [key]: value } : row)));

  const save = async () => {
    const filled = rows.filter((r) => r.starts || r.ends);
    if (filled.some((r) => !r.starts || !r.ends)) {
      setStatus('Each term needs a first and a last day.');
      return;
    }
    setBusy(true);
    setStatus('');
    try {
      await saveAdminTerms(year, filled);
      const fresh = await fetchAdminTerms();
      setAll(fresh);
      setStatus(`Saved ${year}’s term dates.`);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'We couldn’t save the term dates.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel" aria-labelledby="terms-title">
      <h2 id="terms-title" className="panel__title">
        Term dates
      </h2>
      <p className="this-week__line">
        Teachers are reminded on their Today page to run the basic facts check in week {CHECK_WEEKS.join(' and week ')} of each
        term. Week 1 is the week the term starts in.
      </p>
      <div className="fc-terms__year">
        <button type="button" className="button button--light" onClick={() => setYear(year - 1)} aria-label="Year before">
          ←
        </button>
        <strong>{year}</strong>
        <button type="button" className="button button--light" onClick={() => setYear(year + 1)} aria-label="Year after">
          →
        </button>
      </div>
      {!all ? (
        <p role="status">{status || 'Loading…'}</p>
      ) : (
        <div className="fc-terms">
          <div className="fc-terms__row">
            <span />
            <strong>First day</strong>
            <strong>Last day</strong>
          </div>
          {rows.map((r, i) => {
            const w5 = weekMonday(r, 5);
            const w10 = weekMonday(r, 10);
            return (
              <div key={i}>
                <div className="fc-terms__row">
                  <label htmlFor={`term-${i}-starts`}>Term {i + 1}</label>
                  <input id={`term-${i}-starts`} type="date" value={r.starts} onChange={(e) => set(i, 'starts', e.target.value)} aria-label={`Term ${i + 1} first day`} />
                  <input type="date" value={r.ends} onChange={(e) => set(i, 'ends', e.target.value)} aria-label={`Term ${i + 1} last day`} />
                </div>
                {(w5 || w10) && (
                  <small>
                    Checks: {[w5 && `week 5 from ${w5}`, w10 && `week 10 from ${w10}`].filter(Boolean).join(', ')}
                  </small>
                )}
              </div>
            );
          })}
          <div>
            <button type="button" className="button button--primary" disabled={busy} onClick={() => void save()}>
              {busy ? 'Saving…' : `Save ${year}`}
            </button>{' '}
            <span role="status" className="teacher__status">
              {status}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
