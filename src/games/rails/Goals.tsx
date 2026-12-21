/**
 * Rail Builder' Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/rails/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (the rails migration: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚂', name: 'First Train', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🪙', name: 'Gold Getter', how: 'Answer right at a gold delivery.', measure: 'grant', goal: 1 },
  { emoji: '✂️', name: 'Ribbon Cutter', how: 'Cut the ribbon on 2 new kinds of train.', measure: 'ribbon', goal: 2 },
  { emoji: '🎉', name: 'Double Up', how: 'Double the gold of 2 goals.', measure: 'bonus', goal: 2 },
  { emoji: '💰', name: 'Gold Rush', how: 'Answer right at 10 gold deliveries.', measure: 'grant', goal: 10 },
  { emoji: '🚄', name: 'Full Fleet', how: 'Cut the ribbon on all 3 new kinds of train.', measure: 'ribbon', goal: 3 },
  { emoji: '🎓', name: 'Railway Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Timetable Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Locomotive Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="rl-cover rl-cover--soft" onClick={onClose}>
      <div className="rl-card rl-goals" role="dialog" aria-modal="true" aria-labelledby="rl-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="rl-goals-title">Goals</h2>
        <p className="rl-goals__sub">Things to do in Rail Builder. Gold deliveries, doubled goals and ribbons each need one maths answer.</p>
        <ul className="rl-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`rl-goal${done ? ' rl-goal--done' : ''}${g.trophy ? ' rl-goal--trophy' : ''}`}>
                <span className="rl-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="rl-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="rl-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="rl-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="rl-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="rl-card__btns">
          <button type="button" className="rl-hbtn rl-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
