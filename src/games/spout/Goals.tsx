/**
 * Spout Town's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). The game's own Builder medals and
 * Town Book are in its own tabs.
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/spout/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migrations (the spout migration: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean; reward?: string }[] = [
  { emoji: '🧱', name: 'First Brick Cart', how: 'Finish your first brick cart (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⏱️', name: 'Beat the Clock', how: 'When the clock runs out, answer right for extra time.', measure: 'overtime', goal: 1 },
  { emoji: '💰', name: 'Rent Collector', how: 'Win 10 rent days after rounds.', measure: 'bonus', goal: 10 },
  { emoji: '🛒', name: 'Smart Builder', how: 'Buy 10 things in the shop.', measure: 'shop', goal: 10 },
  { emoji: '⏰', name: 'Time Keeper', how: 'Win extra time 25 times.', measure: 'overtime', goal: 25 },
  { emoji: '🏗️', name: 'Busy Builder', how: 'Finish 25 brick carts.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Daily Builder', how: 'Finish a brick cart on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏙️', name: 'Master Builder', how: 'Buy 50 things in the shop.', measure: 'shop', goal: 50 },
  { emoji: '💥', name: 'Big Bang!', how: 'Start your town again with a Big Bang for Stardust.', measure: 'singularities', goal: 1 },
  { emoji: '⭐', name: 'Star Maker', how: 'Reach Big Bang tier 5.', measure: 'tier', goal: 5 },
  { emoji: '🌌', name: 'Whole New Universe', how: 'Reach Big Bang tier 10.', measure: 'tier', goal: 10, reward: 'Wins the gold title “The Creator”!' },
  { emoji: '🏆', name: 'Spout Town Cup (trophy)', how: 'Finish a brick cart on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="spg-cover spg-cover--soft" onClick={onClose}>
      <div className="spg-card spg-goals" role="dialog" aria-modal="true" aria-labelledby="spg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="spg-goals-title">Goals</h2>
        <p className="spg-goals__sub">Things to do in Spout Town. Extra time, rent days and shop buys each need one maths answer.</p>
        <ul className="spg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure] ?? 0) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`spg-goal${done ? ' spg-goal--done' : ''}${g.trophy ? ' spg-goal--trophy' : ''}`}>
                <span className="spg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="spg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  {g.reward && <span className="spg-goal__reward">🏅 {g.reward}</span>}
                  <span className="spg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="spg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="spg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="spg-card__btns">
          <button type="button" className="spg-hbtn spg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
