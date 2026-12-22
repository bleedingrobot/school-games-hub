/**
 * Marble Mist's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/mist/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (_mist.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Roll', how: 'Finish your first marble race.', measure: 'finishes', goal: 1 },
  { emoji: '🫧', name: 'Bubble Up', how: 'Win bubbles 3 times.', measure: 'bubble', goal: 3 },
  { emoji: '⚡', name: 'Turbo Marble', how: 'Win a turbo roll 5 times.', measure: 'turbo', goal: 5 },
  { emoji: '🔮', name: 'Marble Bag', how: 'Unlock 3 new marbles.', measure: 'marble', goal: 3 },
  { emoji: '🪙', name: 'Coin Collector', how: 'Win bonus coins 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🌫️', name: 'Mist Racer', how: 'Finish 25 marble races.', measure: 'finishes', goal: 25 },
  { emoji: '☀️', name: 'Rolling Days', how: 'Finish a race on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🎓', name: 'Marble Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '💎', name: 'Full Marble Bag', how: 'Unlock all 16 new marbles.', measure: 'marble', goal: 16 },
  { emoji: '🏆', name: 'Golden Marble Trophy', how: 'Finish a race on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mst-cover mst-cover--soft" onClick={onClose}>
      <div className="mst-card mst-goals" role="dialog" aria-modal="true" aria-labelledby="mst-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mst-goals-title">Goals</h2>
        <p className="mst-goals__sub">Things to do in Marble Mist. A turbo roll, bubbles, bonus coins and new marbles each need one maths answer.</p>
        <ul className="mst-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mst-goal${done ? ' mst-goal--done' : ''}${g.trophy ? ' mst-goal--trophy' : ''}`}>
                <span className="mst-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mst-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mst-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mst-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mst-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="mst-card__btns">
          <button type="button" className="mst-hbtn mst-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
