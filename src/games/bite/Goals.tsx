/**
 * Bite's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/bite/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222184811_bite.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🍬', name: 'First Bite', how: 'Finish your first go.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Sweets', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Sugar Rush', how: 'Win the sugar rush 5 times.', measure: 'boost', goal: 5 },
  { emoji: '🛟', name: 'Not Over Yet', how: 'Come back with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎩', name: 'Dressed Up', how: 'Win 3 new looks.', measure: 'look', goal: 3 },
  { emoji: '🍩', name: 'Snack Regular', how: 'Finish 25 goes.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Sweet Days', how: 'Finish a go on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Star Sweet', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '👑', name: 'Full Wardrobe', how: 'Win 20 new looks.', measure: 'look', goal: 20 },
  { emoji: '🏆', name: 'Golden Tooth Trophy', how: 'Finish a go on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="bit-cover bit-cover--soft" onClick={onClose}>
      <div className="bit-card bit-goals" role="dialog" aria-modal="true" aria-labelledby="bit-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="bit-goals-title">Goals</h2>
        <p className="bit-goals__sub">Things to do in Bite. A sugar rush, coming back, a gold star, a new look and double sugar each need one maths answer.</p>
        <ul className="bit-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`bit-goal${done ? ' bit-goal--done' : ''}${g.trophy ? ' bit-goal--trophy' : ''}`}>
                <span className="bit-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="bit-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bit-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bit-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bit-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="bit-card__btns">
          <button type="button" className="bit-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="bit-hbtn bit-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
