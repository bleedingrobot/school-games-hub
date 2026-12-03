/**
 * Christmas Spirit on the teacher's Quests tab: each Years 4 to 6 pupil's 10 challenges (✓ done, or how far along), most done
 * first, and the school meter. Shown while a school admin has it running, or once anyone has a win. Names come from the
 * teacher's own pupil list.
 */
import { useEffect, useState } from 'react';
import { LEGEND_AT, XMAS_CHALLENGES } from '../../shared/xmas/challenges';
import type { Person } from '../data/teacher';
import { fetchTeacherXmas, type TeacherXmas as Data } from '../data/xmas';
import './xmas.css';

export function TeacherXmas({ classId, people }: { classId: string; people: Map<string, Person> }) {
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => {
    let live = true;
    fetchTeacherXmas(classId)
      .then((d) => live && setData(d))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [classId]);

  if (!data || (!data.running && data.school === 0)) return null;
  const rows = [...data.pupils].sort((a, b) => b.done.length - a.done.length);
  const legends = rows.filter((r) => r.done.length >= LEGEND_AT).length;
  const anyDone = rows.filter((r) => r.done.length > 0).length;

  return (
    <section className="panel xmas-teacher" aria-labelledby="xmas-teacher-title">
      <h2 id="xmas-teacher-title" className="panel__title">🎄 Christmas Spirit {data.running ? '' : '(stopped)'}</h2>
      <p>
        Whole school: <strong>{data.school}</strong> challenges finished. This class: {anyDone} of {rows.length} Years 4–6 pupils have
        started, {legends} Christmas Legend{legends === 1 ? '' : 's'}. A school admin starts or stops it on Admin → School quests.
      </p>
      {rows.length === 0 ? (
        <p className="panel__empty">No Years 4–6 pupils in this class.</p>
      ) : (
        <div className="xmas-teacher__scroll">
          <table className="xmas-teacher__table">
            <thead>
              <tr>
                <th scope="col">Pupil</th>
                {XMAS_CHALLENGES.map((c) => (
                  <th key={c.id} scope="col" title={`${c.game}: ${c.goal}`}>
                    <span aria-hidden="true">{c.emoji}</span>
                    <span className="sr-only">{c.game}</span>
                  </th>
                ))}
                <th scope="col">Done</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{people.get(r.id)?.real_name ?? people.get(r.id)?.display_name ?? 'A pupil'}</th>
                  {XMAS_CHALLENGES.map((c) => (
                    <td key={c.id} className={r.done.includes(c.id) ? 'is-done' : undefined}>
                      {r.done.includes(c.id) ? '✓' : r.counts[c.id] ? `${r.counts[c.id]}/${c.amount}` : '·'}
                    </td>
                  ))}
                  <td>
                    <strong>{r.done.length}</strong>/{LEGEND_AT}
                    {r.done.length >= LEGEND_AT && ' 🎅'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
