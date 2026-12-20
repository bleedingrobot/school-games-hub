/**
 * Pulse Grid's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/pulsegrid/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220180736_pulsegrid.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🥁', name: 'First Beat', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '💖', name: 'Second Wind', how: 'Answer right to keep a song going.', measure: 'revive', goal: 1 },
  { emoji: '🛍️', name: 'Window Shopper', how: 'Buy 3 things in the Star Shop.', measure: 'shop', goal: 3 },
  { emoji: '⭐', name: 'Star Catcher', how: 'Win bonus stars 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '💪', name: 'Never Give Up', how: 'Keep 10 songs going with a right answer.', measure: 'revive', goal: 10 },
  { emoji: '🌟', name: 'Star Shower', how: 'Win bonus stars 25 times.', measure: 'bonus', goal: 25 },
  { emoji: '🎓', name: 'Beat Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Daily Groove', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Beat Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pg-cover pg-cover--soft" onClick={onClose}>
      <div className="pg-card pg-goals" role="dialog" aria-modal="true" aria-labelledby="pg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="pg-goals-title">Goals</h2>
        <p className="pg-goals__sub">Things to do in Pulse Grid. Keeping a song going, bonus stars and Star Shop buys each need one maths answer.</p>
        <ul className="pg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`pg-goal${done ? ' pg-goal--done' : ''}${g.trophy ? ' pg-goal--trophy' : ''}`}>
                <span className="pg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="pg-card__btns">
          <button type="button" className="pg-hbtn pg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
