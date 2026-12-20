/**
 * CatDuck Pinball's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/catduck/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220180725_catduck.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐱', name: 'First Flip', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🦆', name: 'Saved by the Duck', how: 'Answer right for a rescue ball.', measure: 'rescue', goal: 1 },
  { emoji: '🍀', name: 'Lucky Cat', how: 'Win 5 lucky starts.', measure: 'lucky', goal: 5 },
  { emoji: '🐟', name: 'Pond Bonus', how: 'Win the pond bonus 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🔮', name: 'Ball Collector', how: 'Play with 5 new balls.', measure: 'wear', goal: 5 },
  { emoji: '🛟', name: 'Never Give Up', how: 'Win 10 rescue balls.', measure: 'rescue', goal: 10 },
  { emoji: '🎓', name: 'Pond Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Pond Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Lily Pad Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="cd-cover cd-cover--soft" onClick={onClose}>
      <div className="cd-card cd-goals" role="dialog" aria-modal="true" aria-labelledby="cd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="cd-goals-title">Goals</h2>
        <p className="cd-goals__sub">Things to do in CatDuck Pinball. Rescue balls, lucky starts, pond bonuses and new balls each need one maths answer.</p>
        <ul className="cd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`cd-goal${done ? ' cd-goal--done' : ''}${g.trophy ? ' cd-goal--trophy' : ''}`}>
                <span className="cd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="cd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="cd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="cd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="cd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="cd-card__btns">
          <button type="button" className="cd-hbtn cd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
