/**
 * Magic Attic's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/attic/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220191951_attic.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🔍', name: 'First Find', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '💡', name: 'Bright Idea', how: 'Answer right for more boosters.', measure: 'boost', goal: 1 },
  { emoji: '⏰', name: 'Just in Time', how: 'Answer right for more time when the clock runs out.', measure: 'rescue', goal: 1 },
  { emoji: '🪙', name: 'Coin Collector', how: 'Win the room bonus 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '🎁', name: 'Booster Box', how: 'Win more boosters 10 times.', measure: 'boost', goal: 10 },
  { emoji: '💰', name: 'Treasure Chest', how: 'Win the room bonus 20 times.', measure: 'bonus', goal: 20 },
  { emoji: '🗝️', name: 'Attic Explorer', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🕯️', name: 'Attic Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Mouse Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ma-cover ma-cover--soft" onClick={onClose}>
      <div className="ma-card ma-goals" role="dialog" aria-modal="true" aria-labelledby="ma-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ma-goals-title">Goals</h2>
        <p className="ma-goals__sub">Things to do in Magic Attic. More boosters, more time and the room bonus each need one maths answer.</p>
        <ul className="ma-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ma-goal${done ? ' ma-goal--done' : ''}${g.trophy ? ' ma-goal--trophy' : ''}`}>
                <span className="ma-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ma-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ma-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ma-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ma-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="ma-card__btns">
          <button type="button" className="ma-hbtn ma-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
