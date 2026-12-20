/**
 * Deep Salvage's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/salvage/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220161837_salvage.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🤿', name: 'First Salvage', how: 'Finish your first trip (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🔧', name: 'Mechanic', how: 'Fit 5 upgrades in the workshop.', measure: 'upgrade', goal: 5 },
  { emoji: '🔍', name: 'Sharp Eye', how: 'Win 10 appraisals.', measure: 'appraise', goal: 10 },
  { emoji: '⚓', name: 'Saved by the Winch', how: 'Winch your finds up safely 3 times.', measure: 'winch', goal: 3 },
  { emoji: '🔋', name: 'Full Charge', how: 'Recharge the battery 10 times.', measure: 'recharge', goal: 10 },
  { emoji: '🌊', name: 'Sea Days', how: 'Dive on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🛠️', name: 'Master Mechanic', how: 'Fit 18 upgrades.', measure: 'upgrade', goal: 18 },
  { emoji: '🐙', name: 'Deep Diver', how: 'Finish 25 trips.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Helmet Trophy', how: 'Take a trip on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="sv-cover sv-cover--soft" onClick={onClose}>
      <div className="sv-card sv-goals" role="dialog" aria-modal="true" aria-labelledby="sv-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="sv-goals-title">Goals</h2>
        <p className="sv-goals__sub">Things to do in Deep Salvage. Upgrades, appraisals, the emergency winch and recharging each need one maths answer.</p>
        <ul className="sv-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`sv-goal${done ? ' sv-goal--done' : ''}${g.trophy ? ' sv-goal--trophy' : ''}`}>
                <span className="sv-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="sv-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="sv-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="sv-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="sv-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="sv-card__btns">
          <button type="button" className="sv-hbtn sv-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
