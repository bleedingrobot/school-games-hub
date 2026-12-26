/** A student's daily plan for one week: the five days, and the one to do now. A missed day waits and is done first. */
import { ACTIVITIES, dayAndMonth, DAYS } from '../../shared/spelling/days';
import type { MyDay, MyWeek } from './data';

/** The first day that is open and not done. The test isn't one of them: it opens when the teacher opens it. */
export const dayToDo = (days: MyDay[]) => days.find((d) => d.open && !d.done && d.activity !== 'test');

interface Props {
  week: MyWeek & { days: MyDay[] };
  /** A teacher trying the week out: any day, in any order. */
  free: boolean;
  busy: boolean;
  /** Today in New Zealand, as 2026-12-28. */
  today: string;
  onDay: (d: MyDay) => void;
}
export function DayPlan({ week: w, free, busy, today, onDay }: Props) {
  const going = w.stage === 'practice';
  const now = going && !free ? dayToDo(w.days) : undefined;
  const next = w.days.find((d) => !d.done && !d.open && d.activity !== 'test');
  const test = w.days.find((d) => d.activity === 'test');
  const late = now && now.opens < today;
  return (
    <>
      <ol className="sp-days" aria-label="This week, day by day">
        {w.days.map((d) => {
          const inside = (
            <>
              <span className="sp-day__when">{DAYS[d.day]}</span>
              <span className="sp-day__what">{ACTIVITIES[d.activity].name}</span>
              <span className="sp-day__mark">{d.done ? '✓ Done' : d === now ? 'Do this now' : ''}</span>
            </>
          );
          return (
            <li key={d.day} className={`sp-day${d.done ? ' sp-day--done' : ''}${d === now ? ' sp-day--now' : ''}`}>
              {free && going && d.activity !== 'test' ? <button type="button" className="sp-day__in" disabled={busy} onClick={() => onDay(d)}>{inside}</button> : <div className="sp-day__in">{inside}</div>}
            </li>
          );
        })}
      </ol>
      {free && going && <p className="sp-card__say">Tap a day to try it. Students get one day at a time.</p>}
      {now && (
        <div className="sp-now">
          <p>{late && <strong>Catching up on {DAYS[now.day]}. </strong>}{ACTIVITIES[now.activity].does}</p>
          <button type="button" className="sp-go" disabled={busy} onClick={() => onDay(now)}>{now.activity === 'first' && w.first ? 'Carry on with my first try' : `Start ${late ? DAYS[now.day] : 'today'}’s activity`}</button>
        </div>
      )}
      {going && !free && !now && (
        <p className="sp-card__say">
          {w.days.some((d) => d.done) && 'You’re up to date. '}
          {next ? `The next one opens on ${DAYS[next.day]} ${dayAndMonth(next.opens)}: ${ACTIVITIES[next.activity].name}.` : test && test.opens > today ? `The test is on ${DAYS[test.day]} ${dayAndMonth(test.opens)}.` : test ? 'Your teacher will open the test soon.' : ''}
        </p>
      )}
    </>
  );
}
