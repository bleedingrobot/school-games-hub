/**
 * Before and after school play (admin Pulse only, James 4 Dec 2026 NZ): for each school day in the last two weeks, the
 * pupils who played before 8:15 am or from 3 pm, and on Sundays everyone who played, with real names and what they played
 * when. School days come from Admin -> Term dates (Monday to Friday in a term). Server: admin_pulse_edges().
 */
import { useCallback, useEffect, useState } from 'react';
import { fetchPulseEdges, type EdgeDay, type EdgePupil, type PulseEdges } from '../../data/pulse';
import { ALL_GAMES } from '../../games/registry';
import { LIVE_GAMES } from '../../games/classlive/gameList';

const EXTRA_NAMES: Record<string, string> = {
  'quick-looks': 'Quick looks',
  training: 'Basic facts training',
  century: 'Century Club',
  classlive: 'Class Live',
  showdown: 'Class Showdown',
  placement: 'Maths ladder',
  'clan-quest': 'Clan Quest',
  other: 'Other maths',
};

export function edgeGameName(id: string): string {
  return (
    ALL_GAMES.find((g) => g.id === id)?.name ??
    EXTRA_NAMES[id] ??
    LIVE_GAMES.find((g) => g.id === id)?.name ??
    id.charAt(0).toUpperCase() + id.slice(1).replace(/-/g, ' ')
  );
}

/** "3:22 pm" in NZ time. */
export const nzTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-NZ', { timeZone: 'Pacific/Auckland', hour: 'numeric', minute: '2-digit' });

const span = (from: string, to: string) => {
  const a = nzTime(from);
  const b = nzTime(to);
  if (a === b) return a;
  const am = (t: string) => t.slice(-2);
  // "7:35–7:40 am", but "11:50 am–12:10 pm".
  return am(a) === am(b) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
};

const dayLabel = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'short' });

const PART: Record<EdgePupil['part'], string> = { before: 'Before 8:15', after: 'After 3', sunday: 'Sunday' };

function countOf(day: EdgeDay, part: EdgePupil['part']) {
  return new Set(day.pupils.filter((p) => p.part === part).map((p) => p.id)).size;
}

export function daySummary(day: EdgeDay): string {
  if (day.kind === 'sunday') {
    const n = countOf(day, 'sunday');
    return n === 1 ? '1 pupil played' : `${n} pupils played`;
  }
  return `${countOf(day, 'before')} before 8:15 · ${countOf(day, 'after')} after 3 pm`;
}

function DayTable({ day }: { day: EdgeDay }) {
  if (day.pupils.length === 0) return <p className="pulse-note">Nobody played {day.kind === 'sunday' ? 'this Sunday' : 'before or after school'}.</p>;
  return (
    <div className="pulse-scroll">
      <table className="pulse-table pulse-edges__table">
        <thead>
          <tr>
            <th>Pupil</th>
            <th>Class</th>
            {day.kind === 'school' && <th>When</th>}
            <th>Played</th>
          </tr>
        </thead>
        <tbody>
          {day.pupils.map((p) => (
            <tr key={`${p.id}-${p.part}`}>
              <td>
                <div className="pulse-game__name">{p.realName || p.name}</div>
                {p.realName && <div className="pulse-sub">{p.name}</div>}
              </td>
              <td>
                {p.classes ?? '–'}
                {p.year != null && <div className="pulse-sub">Year {p.year}</div>}
              </td>
              {day.kind === 'school' && <td className="pulse-edges__part">{PART[p.part]}</td>}
              <td>
                <ul className="pulse-edges__games">
                  {p.games.map((g) => (
                    <li key={g.game}>
                      <strong>{edgeGameName(g.game)}</strong> <span className="pulse-sub">{span(g.from, g.to)}</span>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EdgesPanel() {
  const [edges, setEdges] = useState<PulseEdges | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setEdges(await fetchPulseEdges(14));
      setFailed(null);
    } catch (e) {
      setFailed(e instanceof Error ? e.message : 'We couldn’t load before and after school play.');
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const school = edges?.days.filter((d) => d.kind === 'school') ?? [];
  const sundays = edges?.days.filter((d) => d.kind === 'sunday') ?? [];
  const pupilsIn = (days: EdgeDay[], part: EdgePupil['part']) =>
    new Set(days.flatMap((d) => d.pupils.filter((p) => p.part === part).map((p) => p.id))).size;

  return (
    <details className="panel pulse-panel pulse-fold" open data-pulse-edges>
      <summary className="pulse-fold__summary">
        <h2 id="pulse-edges" className="panel__title">Before and after school, and Sundays</h2>
      </summary>
      <p className="pulse-note">
        Admins only: shows real names. School days: who played before 8:15 am or from 3 pm. Sundays: who played at all.
        Last two weeks, NZ time. {edges && !edges.hasTerms && 'No term dates are set, so every Monday to Friday counts as a school day.'}
      </p>
      {failed && <p className="pulse-note" role="alert">{failed}</p>}
      {!edges && !failed && <p className="panel__empty" role="status">Loading…</p>}
      {edges && (
        <>
          <p className="pulse-edges__totals">
            <strong>{pupilsIn(school, 'before')}</strong> pupils before school ·{' '}
            <strong>{pupilsIn(school, 'after')}</strong> after school ·{' '}
            <strong>{pupilsIn(sundays, 'sunday')}</strong> on Sundays
          </p>
          {edges.days.map((d, i) => (
            <details key={d.d} className="pulse-edges__day" open={i === 0}>
              <summary>
                <strong>{dayLabel(d.d)}</strong> <span className="pulse-sub">{daySummary(d)}</span>
              </summary>
              <DayTable day={d} />
            </details>
          ))}
        </>
      )}
    </details>
  );
}
