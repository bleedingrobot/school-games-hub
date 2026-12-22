/**
 * Extreme Ski Jumping's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/skijump/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222161148_skijump.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '⛷️', name: 'First Flight', how: 'Finish your first go on a hill.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Landing', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🚀', name: 'Rocket Skis', how: 'Win the rocket wax 5 times.', measure: 'wax', goal: 5 },
  { emoji: '🛟', name: 'Soft Landing', how: 'Save a landing with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎿', name: 'Ski Collector', how: 'Win 3 new pairs of skis.', measure: 'skis', goal: 3 },
  { emoji: '❄️', name: 'Snow Regular', how: 'Finish 25 goes.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Winter Days', how: 'Finish a go on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Star Jumper', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '🎒', name: 'Full Ski Rack', how: 'Win all 11 new pairs of skis.', measure: 'skis', goal: 11 },
  { emoji: '🏆', name: 'Golden Skis Trophy', how: 'Finish a go on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="esj-cover esj-cover--soft" onClick={onClose}>
      <div className="esj-card esj-goals" role="dialog" aria-modal="true" aria-labelledby="esj-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="esj-goals-title">Goals</h2>
        <p className="esj-goals__sub">Things to do in Extreme Ski Jumping. Rocket wax, a saved landing, a gold star and each new pair of skis need one maths answer.</p>
        <ul className="esj-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`esj-goal${done ? ' esj-goal--done' : ''}${g.trophy ? ' esj-goal--trophy' : ''}`}>
                <span className="esj-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="esj-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="esj-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="esj-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="esj-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="esj-card__btns">
          <button type="button" className="esj-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="esj-hbtn esj-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
