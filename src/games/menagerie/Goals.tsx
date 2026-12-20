/**
 * Menagerie's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/menagerie/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220211754_menagerie.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '📦', name: 'First Zoo Crate', how: 'Finish your first zoo crate (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🛟', name: 'Saved!', how: 'Rescue a falling tower with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🍯', name: 'Sticky Tower', how: 'Glue your tower with a glue pot.', measure: 'glue', goal: 1 },
  { emoji: '🔄', name: 'Picky Keeper', how: 'Swap 10 animals.', measure: 'swap', goal: 10 },
  { emoji: '🐢', name: 'Tower of Ten', how: 'Stack a tower of 10 animals.', measure: 'best', goal: 10 },
  { emoji: '🦒', name: 'Sky Zoo', how: 'Stack a tower of 20 animals.', measure: 'best', goal: 20 },
  { emoji: '☁️', name: 'Cloud Scraper', how: 'Stack a tower of 30 animals.', measure: 'best', goal: 30 },
  { emoji: '🧺', name: 'Busy Keeper', how: 'Finish 25 zoo crates.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Daily Keeper', how: 'Finish a zoo crate on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Menagerie Cup (trophy)', how: 'Finish a zoo crate on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mng-cover mng-cover--soft" onClick={onClose}>
      <div className="mng-card mng-goals" role="dialog" aria-modal="true" aria-labelledby="mng-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mng-goals-title">Goals</h2>
        <p className="mng-goals__sub">Things to do in Menagerie. Rescues, glue pots and swaps each need one maths answer.</p>
        <ul className="mng-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure] ?? 0) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mng-goal${done ? ' mng-goal--done' : ''}${g.trophy ? ' mng-goal--trophy' : ''}`}>
                <span className="mng-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mng-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mng-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mng-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mng-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="mng-card__btns">
          <button type="button" className="mng-hbtn mng-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
