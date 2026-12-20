/**
 * Musical Match Saga's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/match/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221062245_match.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🎵', name: 'First Note', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🎹', name: 'Keep Playing', how: 'Answer right for 5 more moves.', measure: 'rescue', goal: 1 },
  { emoji: '🎸', name: 'Power Chord', how: 'Win 5 power notes.', measure: 'lucky', goal: 5 },
  { emoji: '👏', name: 'Encore!', how: 'Win the encore bonus 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '⏱️', name: 'Beat the Clock', how: 'Win more time 5 times.', measure: 'clock', goal: 5 },
  { emoji: '🥁', name: 'Never Miss a Beat', how: 'Win 5 more moves 10 times.', measure: 'rescue', goal: 10 },
  { emoji: '🎶', name: 'Combo Crescendo', how: 'Win the combo bonus 10 times.', measure: 'combo', goal: 10 },
  { emoji: '🎼', name: 'Maestro', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🎺', name: 'On Tour', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Treble Clef', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mm-cover mm-cover--soft" onClick={onClose}>
      <div className="mm-card mm-goals" role="dialog" aria-modal="true" aria-labelledby="mm-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mm-goals-title">Goals</h2>
        <p className="mm-goals__sub">Things to do in Musical Match Saga. More moves, more time, power notes, combo bonuses and encore bonuses each need one maths answer.</p>
        <ul className="mm-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mm-goal${done ? ' mm-goal--done' : ''}${g.trophy ? ' mm-goal--trophy' : ''}`}>
                <span className="mm-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mm-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mm-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mm-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mm-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="mm-card__btns">
          <button type="button" className="mm-hbtn mm-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
