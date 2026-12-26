/** The weekly sheet both subjects share: the tools above it, its heading and its three big numbers. */
import type { ReactNode } from 'react';
import { HideRealNamesBox } from '../Students';
import './week.css';

const DAY_MS = 86_400_000;
export const WEEK_MS = 7 * DAY_MS;

export const shortDay = (at: number) => new Date(at).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', timeZone: 'Pacific/Auckland' });

export function WeekSheet({ title, now, hide, numbers, children }: {
  title: string;
  now: number;
  /** "Hide real names", when the class has any. */
  hide: { on: boolean; set: (hide: boolean) => void } | null;
  numbers: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="week-page">
      <div className="week-page__tools">
        {hide && <HideRealNamesBox hide={hide.on} onChange={hide.set} />}
        <button type="button" className="button button--primary" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <article className="panel week-sheet" aria-labelledby="week-sheet-title">
        <header>
          <h2 id="week-sheet-title">{title}</h2>
          <p className="week-sheet__when">
            {shortDay(now - WEEK_MS + DAY_MS)} to {shortDay(now)}
          </p>
          {numbers}
        </header>
        {children}
      </article>
    </div>
  );
}

/** Null where a number couldn't load. */
export function Numbers({ what, away, answers, total }: { what: string; away: string[] | null; answers: { all: number; right: number } | null; total: number }) {
  return (
    <dl className="week-sheet__numbers">
      <div>
        <dt>did {what}</dt>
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
