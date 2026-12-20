/**
 * Cranky Coop's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/cranky/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220180725_cranky.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐔', name: 'First Fling', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🪺', name: 'Spare Hen', how: 'Answer right for a spare hen.', measure: 'rescue', goal: 1 },
  { emoji: '🐣', name: 'Bonus Flock', how: 'Win 5 bonus hens.', measure: 'lucky', goal: 5 },
  { emoji: '🥚', name: 'Egg Bonus', how: 'Win the egg bonus 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🎩', name: 'Hat Collector', how: 'Try 5 new hats on your hens.', measure: 'wear', goal: 5 },
  { emoji: '🪶', name: 'Never Give Up', how: 'Win 10 spare hens.', measure: 'rescue', goal: 10 },
  { emoji: '🎓', name: 'Coop Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Farm Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Egg Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ck-cover ck-cover--soft" onClick={onClose}>
      <div className="ck-card ck-goals" role="dialog" aria-modal="true" aria-labelledby="ck-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ck-goals-title">Goals</h2>
        <p className="ck-goals__sub">Things to do in Cranky Coop. Spare hens, bonus hens, egg bonuses and new hats each need one maths answer.</p>
        <ul className="ck-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ck-goal${done ? ' ck-goal--done' : ''}${g.trophy ? ' ck-goal--trophy' : ''}`}>
                <span className="ck-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ck-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ck-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ck-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ck-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="ck-card__btns">
          <button type="button" className="ck-hbtn ck-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
