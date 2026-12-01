/**
 * The Today reminder (James, 1 Dec 2026): in week 5 and week 10 of each term (the admin's term dates), until the class has
 * had a check started that week. Nothing shows without term dates, in the holidays, or when anything can't be read.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchClassCheckSittings, fetchSchoolTerms, type CheckSitting } from './data';
import { checkReminder, nzToday, type TermWeek } from './terms';
import { useStartCheck } from './FactsCheckPage';
import hall from './art/focus-hall.webp';
import './factscheck.css';

export function FactsCheckReminder({ classId }: { classId: string }) {
  const [due, setDue] = useState<TermWeek | null>(null);
  const [open, setOpen] = useState<CheckSitting | null>(null);
  const { start, busy, problem } = useStartCheck(classId);

  useEffect(() => {
    let live = true;
    Promise.all([fetchSchoolTerms(), fetchClassCheckSittings(classId)])
      .then(([terms, sittings]) => {
        if (!live) return;
        setDue(checkReminder(terms, nzToday(), sittings.map((s) => s.openedAt)));
        setOpen(sittings.find((s) => s.open) ?? null);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [classId]);

  if (!due) return null;
  return (
    <section className="fc-remind" aria-labelledby="fc-remind-title">
      <img src={hall} alt="" aria-hidden />
      <div className="fc-remind__text">
        <strong id="fc-remind-title">
          It’s week {due.week} of Term {due.term}: time for the basic facts check
        </strong>
        <span>Settle the class first. The screen tells you what to say, then pupils type the code in the Lobby.</span>
        {problem && <span role="alert"> {problem}</span>}
      </div>
      {open ? (
        <Link className="button button--primary" to={`/teacher/${classId}/maths/facts-check?run=${open.id}`}>
          Open the check
        </Link>
      ) : (
        <button type="button" className="button button--primary" disabled={busy} onClick={() => void start()}>
          {busy ? 'Starting…' : 'Start the check'}
        </button>
      )}
    </section>
  );
}
