/**
 * A holiday quest on the teacher's Quests tab: each Years 4 to 6 pupil's challenges (✓ done, or how far along), most done
 * first, and the school meter. Shown while a quest is on, or for 3 weeks after one with wins. docs/plans/holiday-quests/PLAN.md.
 */
import { useEffect, useState } from 'react';
import { holidayQuest } from '../../shared/holidays/quests';
import type { Person } from '../data/teacher';
import { fetchTeacherHoliday, type TeacherHoliday as Data } from '../data/holidays';
import './holidays.css';

export function TeacherHoliday({ classId, people }: { classId: string; people: Map<string, Person> }) {
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => {
    let live = true;
    fetchTeacherHoliday(classId)
      .then((d) => live && setData(d))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [classId]);

  const quest = data && holidayQuest(data.quest);
  if (!data || !quest) return null;
  const all = quest.challenges.length;
  const rows = data.pupils
    .map((p) => ({ ...p, won: p.challenges.filter((c) => c.done).length }))
    .sort((a, b) => b.won - a.won);
  const legends = rows.filter((r) => r.won >= all).length;
  const started = rows.filter((r) => r.won > 0).length;

  return (
    <section className="panel hol-teacher" aria-labelledby="hol-teacher-title">
      <h2 id="hol-teacher-title" className="panel__title">
        {quest.emoji} {quest.name} {data.running ? '' : '(finished or switched off)'}
      </h2>
      <p>
        Whole school: <strong>{data.school}</strong> {quest.token.many}. This class: {started} of {rows.length} Years 4–6 pupils have
        started, {legends} {quest.legendName}
        {legends === 1 ? '' : 's'}. A school admin switches holiday quests on or off on Admin → School quests.
      </p>
      {rows.length === 0 ? (
        <p className="panel__empty">No Years 4–6 pupils in this class.</p>
      ) : (
        <div className="hol-teacher__scroll">
          <table className="hol-teacher__table">
            <thead>
              <tr>
                <th scope="col">Pupil</th>
                {quest.challenges.map((c) => (
                  <th key={c.id} scope="col" title={`${c.name ? `${c.name}: ` : ''}${c.game}: ${c.goal}`}>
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
                  {quest.challenges.map((c) => {
                    const p = r.challenges.find((x) => x.id === c.id);
                    return (
                      <td key={c.id} className={p?.done ? 'is-done' : undefined}>
                        {p?.done ? '✓' : p?.count ? `${p.count}/${c.amount}` : '·'}
                      </td>
                    );
                  })}
                  <td>
                    <strong>{r.won}</strong>/{all}
                    {r.won >= all && ` ${quest.emoji}`}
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
