/**
 * The projector screen while a basic facts check runs (Maths > Facts check ?run=<sitting>, James 1 Dec 2026): a painted
 * hall, the code huge, what to say to the class first, and a tick for each pupil as they finish. Ticks only, never scores:
 * this is on the big screen. Results are on the Progress tab.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { pollEvery } from '../lib/calls';
import { endFactsCheck, fetchCheckView, type CheckPupilRow, type CheckView } from './data';
import hall from './art/focus-hall.webp';
import doneArt from './art/focus-done.webp';
import './factscheck.css';

const REFRESH_MS = 4000;

/** What the teacher says before anyone types the code (James: prepare the class so nobody mucks around). */
export const SAY_THIS = [
  'This is our facts check. It shows how your facts are growing, so it only works if it’s really you.',
  'It’s not a race and nobody else sees your score. Just do your best.',
  'If you don’t know one, tap “Not sure yet”. That’s fine, and it helps me know what to teach.',
  'No guessing and no mashing keys. Quiet voices until everyone is finished.',
];

const nameOf = (p: CheckPupilRow) => p.realName || p.name;

export function FactsCheckRun({ sitting, onBack, resultsTo }: { sitting: number; onBack: () => void; resultsTo: string }) {
  const [view, setView] = useState<CheckView | null>(null);
  const [problem, setProblem] = useState('');
  const [sure, setSure] = useState(false);
  const [ending, setEnding] = useState(false);
  const [script, setScript] = useState(true);
  const stage = useRef<HTMLElement>(null);

  const refresh = useCallback(async () => {
    try {
      setView(await fetchCheckView(sitting));
      setProblem('');
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'We couldn’t load the check.');
    }
  }, [sitting]);
  useEffect(() => pollEvery(REFRESH_MS, refresh), [refresh]);

  // A tick that has just appeared gets a little burst.
  const seen = useRef(new Set<string>());
  const fresh = new Set<string>();
  for (const p of view?.pupils ?? []) if (p.doneAt && !seen.current.has(p.id)) fresh.add(p.id);
  useEffect(() => {
    for (const p of view?.pupils ?? []) if (p.doneAt) seen.current.add(p.id);
  }, [view]);

  const end = async () => {
    setEnding(true);
    try {
      await endFactsCheck(sitting);
      setSure(false);
      await refresh();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'We couldn’t end it. Try again.');
    } finally {
      setEnding(false);
    }
  };

  const bigScreen = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => undefined);
  };

  if (!view) {
    return (
      <section className="panel">
        <button type="button" className="button button--light" onClick={onBack}>
          ← Back
        </button>
        <p role={problem ? 'alert' : 'status'}>{problem || 'Loading…'}</p>
      </section>
    );
  }

  const done = view.pupils.filter((p) => p.doneAt).length;
  const working = view.pupils.filter((p) => p.joinedAt && !p.doneAt).length;
  const total = view.pupils.length;
  const allDone = total > 0 && done === total;
  const closes = new Date(Date.parse(view.openedAt) + 7 * 86_400_000);

  return (
    <section className={`fc-run${allDone ? ' fc-run--all' : ''}`} ref={stage} aria-labelledby="fc-run-title">
      <img className="fc-run__art" src={allDone ? doneArt : hall} alt="" aria-hidden />
      <div className="fc-run__shade" aria-hidden />
      {allDone && (
        <div className="fc-run__stars" aria-hidden>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.35}s` }} />
          ))}
        </div>
      )}

      <div className="fc-run__top">
        <button type="button" className="fc-run__btn" onClick={onBack}>
          ← Back
        </button>
        <h2 id="fc-run-title" className="fc-run__title">
          Basic facts check · {view.className}
        </h2>
        <button type="button" className="fc-run__btn" onClick={bigScreen}>
          Full screen
        </button>
      </div>

      <div className="fc-run__middle">
        {view.open ? (
          <div className="fc-run__code" aria-label={`Join code ${view.code}`}>
            <span className="fc-run__how">Go to the Lobby and type</span>
            <span className="fc-run__digits">
              {view.code.split('').map((d, i) => (
                <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
                  {d}
                </span>
              ))}
            </span>
          </div>
        ) : (
          <p className="fc-run__ended">This check has ended.</p>
        )}

        <div className="fc-run__count" role="status">
          <Ring done={done} total={total} />
          <span>
            <strong>{allDone ? 'Everyone’s done!' : `${done} of ${total} finished`}</strong>
            {!allDone && working > 0 && <small>{working} working on it now</small>}
          </span>
        </div>

        {script && view.open && !allDone && (
          <aside className="fc-run__say" aria-labelledby="fc-say-title">
            <h3 id="fc-say-title">Before you start, say:</h3>
            <ol>
              {SAY_THIS.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <button type="button" className="fc-run__btn fc-run__btn--small" onClick={() => setScript(false)}>
              Hide this
            </button>
          </aside>
        )}
      </div>

      <ul className="fc-run__pupils" aria-label="Who has finished">
        {view.pupils.map((p) => (
          <li
            key={p.id}
            className={`fc-chip${p.doneAt ? ' fc-chip--done' : p.joinedAt ? ' fc-chip--on' : ''}${fresh.has(p.id) ? ' fc-chip--fresh' : ''}`}
            title={p.doneAt ? 'Finished' : p.joinedAt ? 'Working on it' : 'Not started'}
          >
            <span className="fc-chip__mark" aria-hidden>
              {p.doneAt ? '✓' : p.joinedAt ? '…' : ''}
            </span>
            {nameOf(p)}
            <span className="sr-only">{p.doneAt ? ' finished' : p.joinedAt ? ' working on it' : ' not started'}</span>
          </li>
        ))}
      </ul>

      <div className="fc-run__bottom">
        {view.open && (
          <span className="fc-run__note">
            The code works until {closes.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })}, so anyone away can do it later.
          </span>
        )}
        <Link className="fc-run__btn" to={resultsTo}>
          See results
        </Link>
        {view.open &&
          (sure ? (
            <span className="fc-run__sure">
              End it? The code stops working.{' '}
              <button type="button" className="fc-run__btn fc-run__btn--danger" disabled={ending} onClick={() => void end()}>
                {ending ? 'Ending…' : 'Yes, end it'}
              </button>{' '}
              <button type="button" className="fc-run__btn" onClick={() => setSure(false)}>
                No
              </button>
            </span>
          ) : (
            <button type="button" className="fc-run__btn" onClick={() => setSure(true)}>
              End check
            </button>
          ))}
      </div>
      {problem && (
        <p className="fc-run__problem" role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}

function Ring({ done, total }: { done: number; total: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const share = total ? done / total : 0;
  return (
    <svg className="fc-ring" viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r={r} className="fc-ring__track" />
      <circle cx="32" cy="32" r={r} className="fc-ring__fill" strokeDasharray={c} strokeDashoffset={c * (1 - share)} />
    </svg>
  );
}
