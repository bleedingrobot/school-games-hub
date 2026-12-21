/**
 * Hivebound's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/hivebound/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222112544_hivebound.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🍯', name: 'First Delivery', how: 'Fly a pouch home to the hive.', measure: 'finishes', goal: 1 },
  { emoji: '⚡', name: 'Busy Buzz', how: 'Win a Busy Buzz with a right answer.', measure: 'buzz', goal: 1 },
  { emoji: '🐝', name: 'Bee Whisperer', how: 'Coax 3 shy bees back.', measure: 'shy', goal: 3 },
  { emoji: '✨', name: 'Golden Finder', how: 'Find more golden pollen 4 times.', measure: 'golden', goal: 4 },
  { emoji: '🏡', name: 'Honey Runner', how: 'Fly pouches home 50 times.', measure: 'finishes', goal: 50 },
  { emoji: '🚀', name: 'Buzz Champion', how: 'Win 25 Busy Buzzes.', measure: 'buzz', goal: 25 },
  { emoji: '🎓', name: 'Hive Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Hive Days', how: 'Fly a pouch home on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏆', name: 'Golden Honeycomb Trophy', how: 'Fly a pouch home on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="hb-cover hb-cover--soft" onClick={onClose}>
      <div className="hb-card hb-goals" role="dialog" aria-modal="true" aria-labelledby="hb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="hb-goals-title">Goals</h2>
        <p className="hb-goals__sub">Things to do in Hivebound. A Busy Buzz, a shy bee and more golden pollen need one maths answer.</p>
        <ul className="hb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`hb-goal${done ? ' hb-goal--done' : ''}${g.trophy ? ' hb-goal--trophy' : ''}`}>
                <span className="hb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="hb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="hb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="hb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="hb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="hb-card__btns">
          <button type="button" className="hb-hbtn hb-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
