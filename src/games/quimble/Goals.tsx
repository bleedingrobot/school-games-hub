/**
 * Quimbleshaw's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/quimble/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220190613_quimble.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🎩', name: 'Hat Trick', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🪶', name: 'Feather Saver', how: 'Answer right to keep your feathers after a bad round.', measure: 'rescue', goal: 1 },
  { emoji: '🍀', name: 'Head Start', how: 'Win 5 lucky starts.', measure: 'lucky', goal: 5 },
  { emoji: '🦚', name: 'Fine Feathered', how: 'Win 10 bonus feathers.', measure: 'bonus', goal: 10 },
  { emoji: '👔', name: 'Best Dressed', how: 'Wear 5 new outfits.', measure: 'wear', goal: 5 },
  { emoji: '🛡️', name: 'Unshakeable', how: 'Keep your feathers 10 times.', measure: 'rescue', goal: 10 },
  { emoji: '🎓', name: 'Lord of the Ballroom', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Ballroom Regular', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Hat Stand Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="qs-cover qs-cover--soft" onClick={onClose}>
      <div className="qs-card qs-goals" role="dialog" aria-modal="true" aria-labelledby="qs-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="qs-goals-title">Goals</h2>
        <p className="qs-goals__sub">Things to do in Quimbleshaw. Lucky starts, kept feathers, bonus feathers and new outfits each need one maths answer.</p>
        <ul className="qs-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`qs-goal${done ? ' qs-goal--done' : ''}${g.trophy ? ' qs-goal--trophy' : ''}`}>
                <span className="qs-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="qs-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="qs-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="qs-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="qs-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="qs-card__btns">
          <button type="button" className="qs-hbtn qs-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
