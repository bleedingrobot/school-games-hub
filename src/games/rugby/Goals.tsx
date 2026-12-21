/**
 * Rugby Goal Kick's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/rugby/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221053429_rugby.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏉', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '📋', name: 'Coach’s Pet', how: 'Win a coach’s tip 5 times.', measure: 'tip', goal: 5 },
  { emoji: '🔁', name: 'Second Chance', how: 'Win a second chance at a missed kick.', measure: 'retry', goal: 1 },
  { emoji: '🎒', name: 'Ball Bag', how: 'Unlock 3 new balls.', measure: 'ball', goal: 3 },
  { emoji: '🎯', name: 'Coach’s Star', how: 'Win a coach’s tip 25 times.', measure: 'tip', goal: 25 },
  { emoji: '☀️', name: 'Park Days', how: 'Kick on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌈', name: 'Full Kit Bag', how: 'Unlock all 6 new balls.', measure: 'ball', goal: 6 },
  { emoji: '👟', name: 'Bonus Boot', how: 'Win 10 goal bonuses.', measure: 'bonus', goal: 10 },
  { emoji: '🥇', name: 'Kicking Captain', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Boot Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
]

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="rk-cover rk-cover--soft" onClick={onClose}>
      <div className="rk-card rk-goals" role="dialog" aria-modal="true" aria-labelledby="rk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="rk-goals-title">Goals</h2>
        <p className="rk-goals__sub">Things to do in Rugby Goal Kick. A coach’s tip, a second chance, a goal bonus and a new ball each need one maths answer.</p>
        <ul className="rk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`rk-goal${done ? ' rk-goal--done' : ''}${g.trophy ? ' rk-goal--trophy' : ''}`}>
                <span className="rk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="rk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="rk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="rk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="rk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="rk-card__btns">
          <button type="button" className="rk-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="rk-hbtn rk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
