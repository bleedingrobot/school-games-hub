/**
 * Whisker Trap's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/whisker/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220180725_whisker.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐭', name: 'First Trap', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '❤️', name: 'Back for More', how: 'Answer right for an extra life.', measure: 'life', goal: 1 },
  { emoji: '😴', name: 'Sleepy Cats', how: 'Win 5 sleepy starts.', measure: 'nap', goal: 5 },
  { emoji: '🧀', name: 'Cheese Feast', how: 'Win the cheese bonus 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🎨', name: 'Fancy Fur', how: 'Try 5 new mouse colours.', measure: 'wear', goal: 5 },
  { emoji: '🪄', name: 'Say Cheese!', how: 'Turn trapped cats into cheese with the cheese spell 5 times.', measure: 'cheese', goal: 5 },
  { emoji: '🛟', name: 'Never Give Up', how: 'Win 10 extra lives.', measure: 'life', goal: 10 },
  { emoji: '🎓', name: 'Cheese Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Mouse Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Cheese Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="wt-cover wt-cover--soft" onClick={onClose}>
      <div className="wt-card wt-goals" role="dialog" aria-modal="true" aria-labelledby="wt-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="wt-goals-title">Goals</h2>
        <p className="wt-goals__sub">Things to do in Whisker Trap. Extra lives, sleepy starts, cheese spells, cheese bonuses and new mouse colours each need one maths answer.</p>
        <ul className="wt-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`wt-goal${done ? ' wt-goal--done' : ''}${g.trophy ? ' wt-goal--trophy' : ''}`}>
                <span className="wt-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="wt-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="wt-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="wt-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="wt-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="wt-card__btns">
          <button type="button" className="wt-hbtn wt-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
