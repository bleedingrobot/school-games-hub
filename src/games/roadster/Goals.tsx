/**
 * Roadster Flip's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/roadster/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221205355_roadster.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏎️', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⛽', name: 'Super Tank', how: 'Win a super tank 3 times.', measure: 'tank', goal: 3 },
  { emoji: '🤸', name: 'Stunt Bonus', how: 'Win 5 landing bonuses.', measure: 'bonus', goal: 5 },
  { emoji: '🎨', name: 'Fresh Paint', how: 'Unlock 3 paints.', measure: 'paint', goal: 3 },
  { emoji: '🛹', name: 'Ramp Master', how: 'Unlock Mega Ramp and Long Jump.', measure: 'ramp', goal: 2 },
  { emoji: '☀️', name: 'Stunt Days', how: 'Do stunts on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌙', name: 'Space Driver', how: 'Unlock the Moon, Mars and Arcade worlds.', measure: 'world', goal: 3 },
  { emoji: '🌈', name: 'Paint Shop', how: 'Unlock all 6 paints.', measure: 'paint', goal: 6 },
  { emoji: '🥇', name: 'Stunt Legend', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Roadster Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="rf-cover rf-cover--soft" onClick={onClose}>
      <div className="rf-card rf-goals" role="dialog" aria-modal="true" aria-labelledby="rf-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="rf-goals-title">Goals</h2>
        <p className="rf-goals__sub">Things to do in Roadster Flip. A super tank, a landing bonus and each new challenge, world and paint need one maths answer.</p>
        <ul className="rf-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`rf-goal${done ? ' rf-goal--done' : ''}${g.trophy ? ' rf-goal--trophy' : ''}`}>
                <span className="rf-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="rf-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="rf-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="rf-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="rf-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="rf-card__btns">
          <button type="button" className="rf-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="rf-hbtn rf-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
