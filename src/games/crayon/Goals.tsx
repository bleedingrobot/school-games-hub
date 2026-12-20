/**
 * Crayon Contraptions's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/crayon/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221053102_crayon.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '⚙️', name: 'It Works!', how: 'Solve your first contraption.', measure: 'finishes', goal: 1 },
  { emoji: '💡', name: 'Peek-a-Boo', how: 'Win a hint with a right answer.', measure: 'hint', goal: 1 },
  { emoji: '⭐', name: 'Sticker Starter', how: 'Win 3 gold stickers.', measure: 'sticker', goal: 3 },
  { emoji: '🖍️', name: 'Crayon Collector', how: 'Win 3 extra boxes of crayon.', measure: 'ink', goal: 3 },
  { emoji: '🔗', name: 'Chain Reaction', how: 'Solve 25 contraptions.', measure: 'finishes', goal: 25 },
  { emoji: '📒', name: 'Sticker Book', how: 'Win 25 gold stickers.', measure: 'sticker', goal: 25 },
  { emoji: '🎓', name: 'Contraption Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Tinker Days', how: 'Solve a contraption on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏆', name: 'Golden Gizmo Trophy', how: 'Solve a contraption on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="cy-cover cy-cover--soft" onClick={onClose}>
      <div className="cy-card cy-goals" role="dialog" aria-modal="true" aria-labelledby="cy-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="cy-goals-title">Goals</h2>
        <p className="cy-goals__sub">Things to do in Crayon Contraptions. A hint, more crayon, a skip ticket and a gold sticker each need one maths answer.</p>
        <ul className="cy-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`cy-goal${done ? ' cy-goal--done' : ''}${g.trophy ? ' cy-goal--trophy' : ''}`}>
                <span className="cy-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="cy-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="cy-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="cy-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="cy-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="cy-card__btns">
          <button type="button" className="cy-hbtn cy-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
