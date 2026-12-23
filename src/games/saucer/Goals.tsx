/**
 * Saucer Snatch's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/saucer/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222203858_saucer.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🛸', name: 'First Catch', how: 'Finish your first flight.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Beam', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🔦', name: 'Mega Beamer', how: 'Win the Mega Beam 5 times.', measure: 'power', goal: 5 },
  { emoji: '⏱️', name: 'Just in Time', how: 'Win extra time with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎩', name: 'Showing Off', how: 'Win 3 new saucers, beams or hats.', measure: 'unlock', goal: 3 },
  { emoji: '🐄', name: 'Frequent Flyer', how: 'Finish 25 flights.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Space Days', how: 'Finish a flight on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Galaxy Captain', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '👑', name: 'Full Hangar', how: 'Win all 14 new saucers, beams and hats.', measure: 'unlock', goal: 14 },
  { emoji: '🏆', name: 'Golden Saucer Trophy', how: 'Finish a flight on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ssn-cover ssn-cover--soft" onClick={onClose}>
      <div className="ssn-card ssn-goals" role="dialog" aria-modal="true" aria-labelledby="ssn-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ssn-goals-title">Goals</h2>
        <p className="ssn-goals__sub">Things to do in Saucer Snatch. The Mega Beam, extra time, a gold star, each upgrade and each new look need one maths answer.</p>
        <ul className="ssn-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ssn-goal${done ? ' ssn-goal--done' : ''}${g.trophy ? ' ssn-goal--trophy' : ''}`}>
                <span className="ssn-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ssn-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ssn-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ssn-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ssn-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="ssn-card__btns">
          <button type="button" className="ssn-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ssn-hbtn ssn-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
