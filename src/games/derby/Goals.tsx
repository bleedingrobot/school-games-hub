/**
 * Demolition Derby's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/derby/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222062413_derby.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚗', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🔧', name: 'Pit Stop Pro', how: 'Win the pit crew 5 times.', measure: 'repair', goal: 5 },
  { emoji: '💪', name: 'Back in the Bowl', how: 'Win a second chance.', measure: 'revive', goal: 1 },
  { emoji: '🎨', name: 'New Wheels', how: 'Unlock 3 cars or paints.', measure: 'unlock', goal: 3 },
  { emoji: '💥', name: 'Double Trouble', how: 'Double your Derby points 10 times.', measure: 'doubled', goal: 10 },
  { emoji: '🏁', name: 'Derby Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏎️', name: 'Full Garage', how: 'Unlock all 3 cars and 5 paints.', measure: 'unlock', goal: 8 },
  { emoji: '🛠️', name: 'Chief Mechanic', how: 'Win the pit crew 25 times.', measure: 'repair', goal: 25 },
  { emoji: '🏆', name: 'Derby Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Derby Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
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
        <p className="dd-goals__sub">Things to do in Demolition Derby. The pit crew, a second chance, double points and each new car or paint need one maths answer.</p>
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
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="dd-card__btns">
          <button type="button" className="dd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="dd-hbtn dd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
