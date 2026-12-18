/**
 * Paper Boat's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/boat/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261219063814_boat.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '⛵', name: 'First Voyage', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🪣', name: 'Bail Out', how: 'When your boat sinks, answer right to bail out.', measure: 'bail', goal: 1 },
  { emoji: '🚪', name: 'Lock Keeper', how: 'Win the lock keeper\'s lanterns 5 times.', measure: 'lock', goal: 5 },
  { emoji: '🏮', name: 'Lantern Bonus', how: 'Win 10 lantern bonuses after a sail.', measure: 'bonus', goal: 10 },
  { emoji: '🎨', name: 'Boat Builder', how: 'Buy 5 boats in the Boat Shed.', measure: 'shop', goal: 5 },
  { emoji: '🛟', name: 'Unsinkable', how: 'Bail out 25 times.', measure: 'bail', goal: 25 },
  { emoji: '⚓', name: 'Old Salt', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🌧️', name: 'Rainy Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Boat Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pb-cover pb-cover--soft" onClick={onClose}>
      <div className="pb-card pb-goals" role="dialog" aria-modal="true" aria-labelledby="pb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="pb-goals-title">Goals</h2>
        <p className="pb-goals__sub">Things to do in Paper Boat. Bailing out, lock gates, lantern bonuses and Boat Shed buys each need one maths answer.</p>
        <ul className="pb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`pb-goal${done ? ' pb-goal--done' : ''}${g.trophy ? ' pb-goal--trophy' : ''}`}>
                <span className="pb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="pb-card__btns">
          <button type="button" className="pb-hbtn pb-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
