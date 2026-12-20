/**
 * Fruit Slice Party's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/fruit/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220215254_fruit.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🍉', name: 'First Slice', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '💣', name: 'Phew!', how: 'Answer right to keep going after slicing a bomb.', measure: 'bomb', goal: 1 },
  { emoji: '🧃', name: 'Juice Boost', how: 'Win 5 juice boosts.', measure: 'boost', goal: 5 },
  { emoji: '⏱️', name: 'Beat the Clock', how: 'Win extra time 3 times.', measure: 'extra', goal: 3 },
  { emoji: '🗡️', name: 'Blade Collector', how: 'Slice with 5 new blades.', measure: 'blade', goal: 5 },
  { emoji: '💥', name: 'Bomb Dodger', how: 'Keep going after 10 bombs.', measure: 'bomb', goal: 10 },
  { emoji: '🥝', name: 'Fruit Master', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Fruit Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Melon Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
]

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="fs-cover fs-cover--soft" onClick={onClose}>
      <div className="fs-card fs-goals" role="dialog" aria-modal="true" aria-labelledby="fs-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="fs-goals-title">Goals</h2>
        <p className="fs-goals__sub">Things to do in Fruit Slice Party. Keeping going after a bomb, extra time, juice boosts and new blades each need one maths answer.</p>
        <ul className="fs-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`fs-goal${done ? ' fs-goal--done' : ''}${g.trophy ? ' fs-goal--trophy' : ''}`}>
                <span className="fs-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="fs-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="fs-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="fs-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="fs-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="fs-card__btns">
          <button type="button" className="fs-hbtn fs-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
