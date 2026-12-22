/**
 * Hyper Ping Pong's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/pingpong/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222150504_pingpong.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏓', name: 'First Rally', how: 'Finish your first match.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Gold Serve', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🔥', name: 'Powered Paddle', how: 'Win the Power bat 5 times.', measure: 'power', goal: 5 },
  { emoji: '🛟', name: 'Saved It!', how: 'Save a point with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎨', name: 'Paddle Rack', how: 'Win 3 new bats.', measure: 'bat', goal: 3 },
  { emoji: '🎽', name: 'Table Regular', how: 'Finish 25 matches.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Champion Days', how: 'Finish a match on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Star Player', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '🎒', name: 'Full Paddle Bag', how: 'Win all 11 new bats.', measure: 'bat', goal: 11 },
  { emoji: '🏆', name: 'Golden Paddle Trophy', how: 'Finish a match on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="hpp-cover hpp-cover--soft" onClick={onClose}>
      <div className="hpp-card hpp-goals" role="dialog" aria-modal="true" aria-labelledby="hpp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="hpp-goals-title">Goals</h2>
        <p className="hpp-goals__sub">Things to do in Hyper Ping Pong. The Power bat, a saved point, a gold star and each new bat need one maths answer.</p>
        <ul className="hpp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`hpp-goal${done ? ' hpp-goal--done' : ''}${g.trophy ? ' hpp-goal--trophy' : ''}`}>
                <span className="hpp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="hpp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="hpp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="hpp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="hpp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="hpp-card__btns">
          <button type="button" className="hpp-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="hpp-hbtn hpp-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
