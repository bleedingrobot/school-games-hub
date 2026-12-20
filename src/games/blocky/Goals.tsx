/**
 * Blocky Survivors's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/blocky/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220202447_blocky.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🟦', name: 'First Power Set', how: 'Finish your first power set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⚡', name: 'Power Up', how: 'Answer right at a level up.', measure: 'crate', goal: 1 },
  { emoji: '💨', name: 'Second Wind', how: 'When your robot falls, answer right to jump back up.', measure: 'revive', goal: 1 },
  { emoji: '🎁', name: 'Double Chest', how: 'After a boss chest, answer right to open it again.', measure: 'chest', goal: 1 },
  { emoji: '🔋', name: 'Power Surge', how: 'Answer right at 10 level ups.', measure: 'crate', goal: 10 },
  { emoji: '💪', name: 'Never Give Up', how: 'Win 10 Second winds.', measure: 'revive', goal: 10 },
  { emoji: '🧱', name: 'Block Buster', how: 'Finish 25 power sets.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Daily Survivor', how: 'Finish a power set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Block Trophy', how: 'Finish a power set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="bk-cover bk-cover--soft" onClick={onClose}>
      <div className="bk-card bk-goals" role="dialog" aria-modal="true" aria-labelledby="bk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="bk-goals-title">Goals</h2>
        <p className="bk-goals__sub">Things to do in Blocky Survivors. Every third level up, a Second wind and Double chest! each need one maths answer.</p>
        <ul className="bk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`bk-goal${done ? ' bk-goal--done' : ''}${g.trophy ? ' bk-goal--trophy' : ''}`}>
                <span className="bk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="bk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="bk-card__btns">
          <button type="button" className="bk-hbtn bk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
