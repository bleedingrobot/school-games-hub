/**
 * Squirm's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/squirm/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220162021_squirm.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐛', name: 'First Wiggle', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '💡', name: 'Bright Idea', how: 'Answer right to get a hint on a patch.', measure: 'hint', goal: 1 },
  { emoji: '🚪', name: 'Gatekeeper', how: 'Open 5 garden gates to new chapters.', measure: 'gate', goal: 5 },
  { emoji: '🌱', name: 'Seed Saver', how: 'Win bonus seeds 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🎩', name: 'Dress Up', how: 'Try on 5 wardrobe items.', measure: 'wear', goal: 5 },
  { emoji: '🌻', name: 'Seed Hoarder', how: 'Win bonus seeds 25 times.', measure: 'bonus', goal: 25 },
  { emoji: '🎓', name: 'Worm Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Garden Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Burrow Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="sq-cover sq-cover--soft" onClick={onClose}>
      <div className="sq-card sq-goals" role="dialog" aria-modal="true" aria-labelledby="sq-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="sq-goals-title">Goals</h2>
        <p className="sq-goals__sub">Things to do in Squirm. Hints, bonus seeds, garden gates and trying on wardrobe items each need one maths answer.</p>
        <ul className="sq-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`sq-goal${done ? ' sq-goal--done' : ''}${g.trophy ? ' sq-goal--trophy' : ''}`}>
                <span className="sq-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="sq-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="sq-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="sq-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="sq-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="sq-card__btns">
          <button type="button" className="sq-hbtn sq-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
