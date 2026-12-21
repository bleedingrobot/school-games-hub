/**
 * Monster Skyway's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/skyway/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222062257_skyway.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🛻', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🔥', name: 'Mega Turbo', how: 'Win a mega turbo 5 times.', measure: 'turbo', goal: 5 },
  { emoji: '⭐', name: 'Star Bonus', how: 'Win 3 star bonuses.', measure: 'bonus', goal: 3 },
  { emoji: '🛞', name: 'New Wheels', how: 'Unlock 3 monster trucks.', measure: 'truck', goal: 3 },
  { emoji: '🌟', name: 'Bonus Champion', how: 'Win 15 star bonuses.', measure: 'bonus', goal: 15 },
  { emoji: '🌤️', name: 'Skyway Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏁', name: 'Full Garage', how: 'Unlock all 7 monster trucks.', measure: 'truck', goal: 7 },
  { emoji: '🚀', name: 'Turbo Master', how: 'Win a mega turbo 25 times.', measure: 'turbo', goal: 25 },
  { emoji: '👑', name: 'Monster Legend', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Monster Truck Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="msw-cover msw-cover--soft" onClick={onClose}>
      <div className="msw-card msw-goals" role="dialog" aria-modal="true" aria-labelledby="msw-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="msw-goals-title">Goals</h2>
        <p className="msw-goals__sub">Things to do in Monster Skyway. A mega turbo, a star bonus and a new truck each need one maths answer.</p>
        <ul className="msw-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`msw-goal${done ? ' msw-goal--done' : ''}${g.trophy ? ' msw-goal--trophy' : ''}`}>
                <span className="msw-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="msw-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="msw-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="msw-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="msw-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="msw-card__btns">
          <button type="button" className="msw-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="msw-hbtn msw-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
