/**
 * Maths > Facts check (James, 1 Dec 2026): the teacher starts the basic facts check for the class (any time, and the Today
 * reminder brings them here in week 5 and week 10), puts the code on the projector, and sees the class's past checks.
 * ?run=<sitting> is the projector screen.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useTeacherClass } from '../teacher/TeacherClass';
import { fetchClassCheckSittings, openFactsCheck, type CheckSitting } from './data';
import { FactsCheckRun } from './FactsCheckRun';
import hall from './art/focus-hall.webp';
import './factscheck.css';

const day = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short' });

/** Starts (or reopens) the class's check and goes to its projector screen. */
export function useStartCheck(classId: string | null) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const start = async () => {
    if (!classId) return;
    setBusy(true);
    setProblem('');
    try {
      const { id } = await openFactsCheck(classId);
      navigate(`/teacher/${classId}/maths/facts-check?run=${id}`);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'We couldn’t start the check. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return { start, busy, problem };
}

export function FactsCheckPage() {
  const { classId, current } = useTeacherClass();
  const [search, setSearch] = useSearchParams();
  const run = Number(search.get('run')) || null;
  const [list, setList] = useState<CheckSitting[] | null>(null);
  const [failed, setFailed] = useState('');
  const { start, busy, problem } = useStartCheck(classId);

  const load = useCallback(async () => {
    if (!classId) return;
    try {
      setList(await fetchClassCheckSittings(classId));
    } catch (e) {
      setFailed(e instanceof Error ? e.message : 'We couldn’t load the checks.');
    }
  }, [classId]);
  useEffect(() => {
    if (!run) void load();
  }, [load, run]);

  if (!classId || !current) return null;
  if (run) {
    return <FactsCheckRun key={run} sitting={run} onBack={() => setSearch({})} resultsTo={`/teacher/${classId}/progress`} />;
  }

  const open = list?.find((s) => s.open);
  return (
    <>
      <section className="fc-start" aria-labelledby="fc-start-title">
        <img src={hall} alt="" aria-hidden />
        <h2 id="fc-start-title">Basic facts check</h2>
        <p>
          The same 24 times-table and division facts each time, so you can see whose facts are really growing. Run it in week 5
          and week 10 of each term, or any time you like. Get the class settled first: the screen shows what to say. Pupils type
          the code in the Lobby, and it keeps working for a week so anyone away can catch up.
        </p>
        {open ? (
          <button type="button" className="button button--primary" onClick={() => setSearch({ run: String(open.id) })}>
            Open the running check (code {open.code})
          </button>
        ) : (
          <button type="button" className="button button--primary" disabled={busy} onClick={() => void start()}>
            {busy ? 'Starting…' : `Start a check for ${current.name}`}
          </button>
        )}
        {problem && (
          <p role="alert" className="fc-run__problem">
            {problem}
          </p>
        )}
      </section>

      <section className="panel" aria-labelledby="fc-list-title">
        <h2 id="fc-list-title" className="panel__title">
          This class’s checks
        </h2>
        {failed ? (
          <p role="alert">{failed}</p>
        ) : !list ? (
          <p role="status">Loading…</p>
        ) : list.length === 0 ? (
          <p className="panel__empty">No checks yet.</p>
        ) : (
          <table className="stats-table fc-list">
            <thead>
              <tr>
                <th>Started</th>
                <th>Code</th>
                <th>Finished</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>{day(s.openedAt)}</td>
                  <td>
                    {s.code} <span className={`fc-pill fc-pill--${s.open ? 'open' : 'over'}`}>{s.open ? 'Open' : 'Ended'}</span>
                  </td>
                  <td>{s.done}</td>
                  <td>
                    <button type="button" className="button button--light" onClick={() => setSearch({ run: String(s.id) })}>
                      {s.open ? 'Projector screen' : 'Who did it'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p>
          Scores for each pupil are on the <Link to={`/teacher/${classId}/progress`}>Progress</Link> tab.
        </p>
      </section>
    </>
  );
}
