/**
 * Atelier Air Hockey's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/hockey/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220184040_hockey.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏒', name: 'First Face-off', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🛟', name: 'Second Chance', how: 'Answer right to stop the computer’s winning goal.', measure: 'saved', goal: 1 },
  { emoji: '⚡', name: 'Quick Start', how: 'Win 5 head starts.', measure: 'head', goal: 5 },
  { emoji: '🚪', name: 'Room Explorer', how: 'Open 3 tables with a maths answer.', measure: 'room', goal: 3 },
  { emoji: '🎨', name: 'Mallet Collector', how: 'Play with 5 new mallet colours.', measure: 'mallet', goal: 5 },
  { emoji: '💪', name: 'Never Give Up', how: 'Win 10 second chances.', measure: 'saved', goal: 10 },
  { emoji: '🎓', name: 'Table Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Hockey Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Puck Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ah-cover ah-cover--soft" onClick={onClose}>
      <div className="ah-card ah-goals" role="dialog" aria-modal="true" aria-labelledby="ah-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ah-goals-title">Goals</h2>
        <p className="ah-goals__sub">Things to do in Atelier Air Hockey. Second chances, head starts, opening tables and new mallet colours each need one maths answer.</p>
        <ul className="ah-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ah-goal${done ? ' ah-goal--done' : ''}${g.trophy ? ' ah-goal--trophy' : ''}`}>
                <span className="ah-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ah-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ah-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ah-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ah-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="ah-card__btns">
          <button type="button" className="ah-hbtn ah-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
