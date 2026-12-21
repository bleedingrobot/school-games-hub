/**
 * Battle Tank Arena's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/tanks/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221205204_tanks.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🪖', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🎁', name: 'Power Up', how: 'Win a Power crate 5 times.', measure: 'crate', goal: 5 },
  { emoji: '🔧', name: 'Back in Action', how: 'Win a second chance.', measure: 'revive', goal: 1 },
  { emoji: '🎨', name: 'Fresh Paint', how: 'Unlock 3 tank paints.', measure: 'paint', goal: 3 },
  { emoji: '🪙', name: 'Coin Doubler', how: 'Double your coins after a boss 10 times.', measure: 'doubled', goal: 10 },
  { emoji: '📅', name: 'Tank Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌈', name: 'Full Colours', how: 'Unlock all 6 tank paints.', measure: 'paint', goal: 6 },
  { emoji: '⚡', name: 'Skill Master', how: 'Win a Power crate 25 times.', measure: 'crate', goal: 25 },
  { emoji: '🥇', name: 'Tank Commander', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Tank Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="tk-cover tk-cover--soft" onClick={onClose}>
      <div className="tk-card tk-goals" role="dialog" aria-modal="true" aria-labelledby="tk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="tk-goals-title">Goals</h2>
        <p className="tk-goals__sub">Things to do in Battle Tank Arena. A Power crate, a second chance, double coins and a new tank paint each need one maths answer.</p>
        <ul className="tk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`tk-goal${done ? ' tk-goal--done' : ''}${g.trophy ? ' tk-goal--trophy' : ''}`}>
                <span className="tk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="tk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="tk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="tk-card__btns">
          <button type="button" className="tk-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tk-hbtn tk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
