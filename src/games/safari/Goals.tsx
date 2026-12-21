/**
 * Snap Safari's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/safari/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221195127_safari.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🧩', name: 'First Safari', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⭐', name: 'Gold Star', how: 'Win a gold star.', measure: 'gold', goal: 1 },
  { emoji: '🥝', name: 'Kia Ora, Kiwi', how: 'Unlock a New Zealand animal.', measure: 'animal', goal: 1 },
  { emoji: '🖐️', name: 'Helping Hand', how: 'Win the Helper 5 times.', measure: 'peek', goal: 5 },
  { emoji: '🌟', name: 'Shining Stars', how: 'Win 10 gold stars.', measure: 'gold', goal: 10 },
  { emoji: '☀️', name: 'Safari Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌿', name: 'Bush Ranger', how: 'Unlock all 6 New Zealand animals.', measure: 'animal', goal: 6 },
  { emoji: '🧭', name: 'Safari Guide', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Paw Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="sf-cover sf-cover--soft" onClick={onClose}>
      <div className="sf-card sf-goals" role="dialog" aria-modal="true" aria-labelledby="sf-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="sf-goals-title">Goals</h2>
        <p className="sf-goals__sub">Things to do in Snap Safari. Spare hens, bonus hens, egg bonuses and new hats each need one maths answer.</p>
        <ul className="sf-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`sf-goal${done ? ' sf-goal--done' : ''}${g.trophy ? ' sf-goal--trophy' : ''}`}>
                <span className="sf-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="sf-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="sf-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="sf-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="sf-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="sf-card__btns">
          <button type="button" className="sf-hbtn sf-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
