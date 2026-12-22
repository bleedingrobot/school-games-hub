/**
 * Toybox Crew's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/toybox/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222194552_toybox.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🧱', name: 'First Day', how: 'Finish your first go.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Bricks', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '☕', name: 'Tea Maker', how: 'Win power tea 5 times.', measure: 'boost', goal: 5 },
  { emoji: '🛟', name: 'Never Give Up', how: 'Win another chance with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎩', name: 'Smart Crew', how: 'Win 3 new looks.', measure: 'look', goal: 3 },
  { emoji: '🏗️', name: 'Busy Builder', how: 'Finish 25 goes.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'On Site Again', how: 'Finish a go on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Master Builder', how: 'Win all 24 gold stars.', measure: 'star', goal: 24 },
  { emoji: '👑', name: 'Best Dressed Crew', how: 'Win all 24 looks.', measure: 'look', goal: 24 },
  { emoji: '🏆', name: 'Golden Hard Hat Trophy', how: 'Finish a go on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="tbx-cover tbx-cover--soft" onClick={onClose}>
      <div className="tbx-card tbx-goals" role="dialog" aria-modal="true" aria-labelledby="tbx-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="tbx-goals-title">Goals</h2>
        <p className="tbx-goals__sub">Things to do in Toybox Crew. Power tea, another chance, a gold star, a new look and double bolts each need one maths answer.</p>
        <ul className="tbx-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`tbx-goal${done ? ' tbx-goal--done' : ''}${g.trophy ? ' tbx-goal--trophy' : ''}`}>
                <span className="tbx-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="tbx-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tbx-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tbx-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="tbx-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="tbx-card__btns">
          <button type="button" className="tbx-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tbx-hbtn tbx-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
