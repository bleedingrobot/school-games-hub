/**
 * Skateboard Halfpipe's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/halfpipe/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220180725_halfpipe.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🛹', name: 'Drop In', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⏱️', name: 'One More Run', how: 'Answer right for extra time.', measure: 'rescue', goal: 1 },
  { emoji: '🍀', name: 'Lucky Wheels', how: 'Win 5 lucky starts.', measure: 'lucky', goal: 5 },
  { emoji: '📣', name: 'Crowd Pleaser', how: 'Win the session bonus 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🛴', name: 'Park Explorer', how: 'Try 3 new rides or parks.', measure: 'wear', goal: 3 },
  { emoji: '🔁', name: 'Never Stop Rolling', how: 'Win extra time 10 times.', measure: 'rescue', goal: 10 },
  { emoji: '🎓', name: 'Park Legend', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Skate Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Skateboard Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="hp-cover hp-cover--soft" onClick={onClose}>
      <div className="hp-card hp-goals" role="dialog" aria-modal="true" aria-labelledby="hp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="hp-goals-title">Goals</h2>
        <p className="hp-goals__sub">Things to do in Skateboard Halfpipe. Extra time, lucky starts, session bonuses and new rides each need one maths answer.</p>
        <ul className="hp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`hp-goal${done ? ' hp-goal--done' : ''}${g.trophy ? ' hp-goal--trophy' : ''}`}>
                <span className="hp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="hp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="hp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="hp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="hp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="hp-card__btns">
          <button type="button" className="hp-hbtn hp-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
