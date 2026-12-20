/**
 * Snack Hole's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). The game's own Snack medals and
 * Gulpedia are in its own tabs.
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/snack/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migrations (20261218181002_snack.sql, 20261220120330_snack_singularity.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean; reward?: string }[] = [
  { emoji: '🕳️', name: 'First Snack Stack', how: 'Finish your first snack stack (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⏱️', name: 'Extra Time!', how: 'When the clock runs out, answer right for extra time.', measure: 'overtime', goal: 1 },
  { emoji: '💰', name: 'Bonus Muncher', how: 'Win 10 bonus bites after rounds.', measure: 'bonus', goal: 10 },
  { emoji: '🛒', name: 'Smart Shopper', how: 'Buy 10 things in the shop.', measure: 'shop', goal: 10 },
  { emoji: '⏰', name: 'Clock Stopper', how: 'Win extra time 25 times.', measure: 'overtime', goal: 25 },
  { emoji: '🍩', name: 'Hungry Hole', how: 'Finish 25 snack stacks.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Daily Snacker', how: 'Finish a snack stack on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🛍️', name: 'Big Spender', how: 'Buy 50 things in the shop.', measure: 'shop', goal: 50 },
  { emoji: '🌌', name: 'Singularity!', how: 'Collapse your run into a Singularity for Dark Matter.', measure: 'singularities', goal: 1 },
  { emoji: '☀️', name: 'Star Eater', how: 'Reach Singularity tier 5.', measure: 'tier', goal: 5 },
  { emoji: '🕳️', name: 'End of Everything', how: 'Reach Singularity tier 10.', measure: 'tier', goal: 10, reward: 'Wins the gold title “The Destroyer”!' },
  { emoji: '🏆', name: 'Snack Hole Cup (trophy)', how: 'Finish a snack stack on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="snk-cover snk-cover--soft" onClick={onClose}>
      <div className="snk-card snk-goals" role="dialog" aria-modal="true" aria-labelledby="snk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="snk-goals-title">Goals</h2>
        <p className="snk-goals__sub">Things to do in Snack Hole. Extra time, bonus bites and shop buys each need one maths answer.</p>
        <ul className="snk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure] ?? 0) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`snk-goal${done ? ' snk-goal--done' : ''}${g.trophy ? ' snk-goal--trophy' : ''}`}>
                <span className="snk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="snk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  {g.reward && <span className="snk-goal__reward">🏅 {g.reward}</span>}
                  <span className="snk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="snk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="snk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="snk-card__btns">
          <button type="button" className="snk-hbtn snk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
