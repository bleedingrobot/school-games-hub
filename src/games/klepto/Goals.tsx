/**
 * KleptoKitty's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/klepto/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261218184704_klepto.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐈', name: 'First Heist', how: 'Finish your first heist (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '😺', name: 'Nine Lives', how: 'When you are caught, answer right for a second chance.', measure: 'life', goal: 1 },
  { emoji: '⏱️', name: 'Beat the Clock', how: 'Win extra time 5 times.', measure: 'clock', goal: 5 },
  { emoji: '🔐', name: 'Safecracker', how: 'Crack 10 safes after a mansion.', measure: 'safe', goal: 10 },
  { emoji: '🎩', name: 'Fancy Cat', how: 'Buy 5 looks in the Wardrobe.', measure: 'shop', goal: 5 },
  { emoji: '🐾', name: 'Slippery Cat', how: 'Win a second chance 25 times.', measure: 'life', goal: 25 },
  { emoji: '💎', name: 'Master Thief', how: 'Finish 25 heists.', measure: 'visits', goal: 25 },
  { emoji: '🌙', name: 'Night Prowler', how: 'Finish a heist on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Paw Trophy', how: 'Finish a heist on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="kk-cover kk-cover--soft" onClick={onClose}>
      <div className="kk-card kk-goals" role="dialog" aria-modal="true" aria-labelledby="kk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="kk-goals-title">Goals</h2>
        <p className="kk-goals__sub">Things to do in KleptoKitty. Second chances, extra time, safes and Wardrobe buys each need one maths answer.</p>
        <ul className="kk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`kk-goal${done ? ' kk-goal--done' : ''}${g.trophy ? ' kk-goal--trophy' : ''}`}>
                <span className="kk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="kk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="kk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="kk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="kk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="kk-card__btns">
          <button type="button" className="kk-hbtn kk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
