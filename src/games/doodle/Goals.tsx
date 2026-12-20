/**
 * Doodle Drive's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/doodle/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220215045_doodle.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'It Works!', how: 'Drive a doodle to the flag.', measure: 'finishes', goal: 1 },
  { emoji: '🔥', name: 'Turbo Time', how: 'Win a turbo with a right answer.', measure: 'turbo', goal: 1 },
  { emoji: '🛻', name: 'Tow Truck Friend', how: 'Get towed out of trouble 3 times.', measure: 'tow', goal: 3 },
  { emoji: '🎨', name: 'Paint Box', how: 'Win 4 magic paints.', measure: 'paint', goal: 4 },
  { emoji: '🚩', name: 'Flag Chaser', how: 'Reach the flag 25 times.', measure: 'finishes', goal: 25 },
  { emoji: '🚀', name: 'Full Throttle', how: 'Win 25 turbos.', measure: 'turbo', goal: 25 },
  { emoji: '🎓', name: 'Doodle Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Doodle Days', how: 'Reach the flag on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏆', name: 'Golden Crayon Trophy', how: 'Reach the flag on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="dd-cover dd-cover--soft" onClick={onClose}>
      <div className="dd-card dd-goals" role="dialog" aria-modal="true" aria-labelledby="dd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dd-goals-title">Goals</h2>
        <p className="dd-goals__sub">Things to do in Doodle Drive. A turbo, the tow truck and each new magic paint need one maths answer.</p>
        <ul className="dd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`dd-goal${done ? ' dd-goal--done' : ''}${g.trophy ? ' dd-goal--trophy' : ''}`}>
                <span className="dd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="dd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="dd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="dd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="dd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="dd-card__btns">
          <button type="button" className="dd-hbtn dd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
