/**
 * Block City Pizza Dash's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/pizza/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222160454_pizza.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🍕', name: 'First Delivery', how: 'Finish your first drive.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Toppings', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🚀', name: 'Turbo Time', how: 'Win turbos 5 times.', measure: 'turbo', goal: 5 },
  { emoji: '⏱️', name: 'Second Helping', how: 'Win a second chance with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🏎️', name: 'New Wheels', how: 'Win 3 new karts.', measure: 'kart', goal: 3 },
  { emoji: '🛵', name: 'Pizza Regular', how: 'Finish 25 drives.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Delivery Days', how: 'Finish a drive on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Five Star Driver', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '🧰', name: 'Full Garage', how: 'Win all 10 new karts.', measure: 'kart', goal: 10 },
  { emoji: '🏆', name: 'Golden Slice Trophy', how: 'Finish a drive on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="bcp-cover bcp-cover--soft" onClick={onClose}>
      <div className="bcp-card bcp-goals" role="dialog" aria-modal="true" aria-labelledby="bcp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="bcp-goals-title">Goals</h2>
        <p className="bcp-goals__sub">Things to do in Block City Pizza Dash. A drive is a shift or a Pizza Rush. Turbos, second chances, gold stars and new karts each need one maths answer.</p>
        <ul className="bcp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`bcp-goal${done ? ' bcp-goal--done' : ''}${g.trophy ? ' bcp-goal--trophy' : ''}`}>
                <span className="bcp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="bcp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bcp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bcp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bcp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="bcp-card__btns">
          <button type="button" className="bcp-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="bcp-hbtn bcp-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
