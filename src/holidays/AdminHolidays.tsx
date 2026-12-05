/**
 * Admin → School quests (/teacher/admin/quests), under Christmas Spirit: a school admin switches each holiday quest on or off
 * for the whole school (James: only admins start whole-school quests). Switching on ahead of the window is fine: it starts
 * counting on the window's first day. docs/plans/holiday-quests/PLAN.md.
 */
import { useCallback, useEffect, useState } from 'react';
import { holidayQuest } from '../../shared/holidays/quests';
import { fetchAdminHolidays, setHolidayOn, type AdminHolidayRow } from '../data/holidays';
import { FriendlyError } from '../data/profile';
import './holidays.css';

const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export function AdminHolidays() {
  const [data, setData] = useState<{ today: string; quests: AdminHolidayRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchAdminHolidays()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => setError(e instanceof FriendlyError ? e.message : 'Something went wrong.'));
  }, []);
  useEffect(load, [load]);

  async function turn(rows: AdminHolidayRow[], on: boolean) {
    if (!on && !window.confirm('Switch this holiday quest off for the whole school? Challenges stop counting. Wins and rewards are kept.')) return;
    setBusy(true);
    try {
      for (const r of rows) await setHolidayOn(r.quest, r.year, on);
      load();
    } catch (e) {
      setError(e instanceof FriendlyError ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  const upcoming = data?.quests.filter((r) => r.ends >= data.today) ?? [];
  const off = upcoming.filter((r) => !r.on);
  return (
    <section className="panel hol-admin" aria-labelledby="hol-admin-title">
      <h2 id="hol-admin-title" className="panel__title">🗓️ Holiday quests: one for each public holiday</h2>
      <p>
        For Years 4 to 6 (teachers can play along), like Christmas Spirit: a short whole-school quest around each New Zealand public
        holiday, with easy challenges in the games, a school meter and holiday rewards. Switch one on any time before it ends; it only
        counts (and pupils only see it) during its dates.
      </p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {data && off.length > 1 && (
        <p>
          <button type="button" className="button button--primary" disabled={busy} onClick={() => void turn(off, true)}>
            Switch on all {off.length} coming holiday quests
          </button>
        </p>
      )}
      {data && (
        <div className="hol-teacher__scroll">
          <table className="hol-teacher__table hol-admin__table">
            <thead>
              <tr>
                <th scope="col">Quest</th>
                <th scope="col">Dates</th>
                <th scope="col">School</th>
                <th scope="col">On?</th>
              </tr>
            </thead>
            <tbody>
              {data.quests.map((r) => {
                const q = holidayQuest(r.quest);
                const now = data.today >= r.starts && data.today <= r.ends;
                const over = data.today > r.ends;
                return (
                  <tr key={`${r.quest}-${r.year}`}>
                    <th scope="row">
                      {q?.emoji} {q?.name ?? r.quest}
                      <br />
                      <small>{q?.windows[r.year]?.days}</small>
                    </th>
                    <td>
                      {day(r.starts)} – {day(r.ends)} {r.year}
                      {now && ' · on now'}
                    </td>
                    <td>
                      {r.school} done by {r.players}
                    </td>
                    <td>
                      {over ? (
                        'Finished'
                      ) : r.on ? (
                        <button type="button" className="button" disabled={busy} onClick={() => void turn([r], false)}>
                          ✅ On · switch off
                        </button>
                      ) : (
                        <button type="button" className="button button--primary" disabled={busy} onClick={() => void turn([r], true)}>
                          Switch on
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <details>
        <summary>The challenges and rewards</summary>
        {data?.quests.map((r) => {
          const q = holidayQuest(r.quest);
          if (!q) return null;
          return (
            <div key={`${r.quest}-${r.year}-more`}>
              <h3>
                {q.emoji} {q.name}
              </h3>
              <p>{q.fact}</p>
              <ul className="hol-admin__list">
                {q.challenges.map((c) => (
                  <li key={c.id}>
                    {c.emoji} {c.name && <em>{c.name}: </em>}
                    <strong>{c.game}</strong>: {c.goal}
                  </li>
                ))}
                {q.rewards.map((x) => (
                  <li key={`r${x.at}`}>
                    {x.emoji} <strong>{x.at}</strong> done: {x.text}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </details>
    </section>
  );
}
