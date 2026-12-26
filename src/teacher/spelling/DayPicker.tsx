/** Choosing what is on each day of a spelling week: swap an activity, or turn a day off. */
import { ACTIVITIES, dayAndMonth, DAYS, mondays, planProblem, USUAL_PLAN, type Activity, type DayPlan } from '../../../shared/spelling/days';
import { nzToday } from '../../../shared/unlimited';

interface Props {
  days: DayPlan;
  /** The Monday it starts on. */
  starts: string;
  onChange: (days: DayPlan, starts: string) => void;
}
export function DayPicker({ days, starts, onChange }: Props) {
  const { all } = mondays(nzToday());
  const problem = planProblem(days);
  const usual = days.every((a, i) => a === USUAL_PLAN[i]);
  const put = (day: number, activity: Activity | null) => onChange(days.map((a, i) => (i === day ? activity : a)), starts);
  return (
    <fieldset className="tsp-plan">
      <legend>The daily plan</legend>
      <label className="tsp-field">
        Starts on
        <select value={starts} onChange={(e) => onChange(days, e.target.value)}>
          {[...new Set([starts, ...all])].sort().map((m) => <option key={m} value={m}>Monday {dayAndMonth(m)}{m === all[0] ? ' (this week)' : m === all[1] ? ' (next week)' : ''}</option>)}
        </select>
      </label>
      <div className="tsp-days">
        {DAYS.map((name, i) => (
          <label key={name} className={`tsp-field${days[i] ? '' : ' is-off'}`}>
            {name}
            <select value={days[i] ?? ''} onChange={(e) => put(i, (e.target.value || null) as Activity | null)}>
              {(Object.keys(ACTIVITIES) as Activity[]).map((a) => <option key={a} value={a}>{ACTIVITIES[a].name}</option>)}
              <option value="">Nothing this day</option>
            </select>
          </label>
        ))}
      </div>
      {problem && <p className="tsp-bad" role="alert">{problem}</p>}
      <p className="tsp-soft">Each day opens on its own date. A student who misses one does it next, before the later days. The words they missed in the first try come first. The test still waits for you to open it.</p>
      {!usual && <p><button type="button" className="button" onClick={() => onChange(USUAL_PLAN, starts)}>Put back the usual plan</button></p>}
    </fieldset>
  );
}
