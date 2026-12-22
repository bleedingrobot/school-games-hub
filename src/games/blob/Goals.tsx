/**
 * Blob Knight's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/blob/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the floors finished (the highest one). */
export type GoalTallies = Tallies & { floors: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222190942_blob.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🪜', name: 'First Floor', how: 'Finish your first floor.', measure: 'floors', goal: 1 },
  { emoji: '💪', name: 'Mega Blob', how: 'Turn into Mega Blob 5 times.', measure: 'power', goal: 5 },
  { emoji: '🫧', name: 'Pop Back', how: 'Pop back up after you burst.', measure: 'revive', goal: 1 },
  { emoji: '🗝️', name: 'Chest Opener', how: 'Open 5 golden chests.', measure: 'bonus', goal: 5 },
  { emoji: '🐉', name: 'Dragon’s Friend', how: 'Finish 6 floors and cheer up Cinderpuff.', measure: 'floors', goal: 6 },
  { emoji: '⛰️', name: 'Halfway Down', how: 'Finish 16 floors.', measure: 'floors', goal: 16 },
  { emoji: '🤝', name: 'The Blob Squad', how: 'Unlock both new heroes.', measure: 'hero', goal: 2 },
  { emoji: '📅', name: 'Ten Days Deep', how: 'Finish a floor on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏅', name: 'Golden Blob', how: 'Open 30 golden chests.', measure: 'bonus', goal: 30 },
  { emoji: '🌞', name: 'All the Way Down', how: 'Finish all 32 floors.', measure: 'floors', goal: 32 },
  { emoji: '🏆', name: 'Gloom Breaker Trophy', how: 'Finish all 32 floors in Blob Knight.', measure: 'floors', goal: 32, trophy: true },
];

/** Focus the button without scrolling the card down to it. */
const focusStill = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ load, onClose, onGuide }: { load: () => Promise<GoalTallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<GoalTallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="blb-cover blb-cover--soft" onClick={onClose}>
      <div className="blb-card blb-goals" role="dialog" aria-modal="true" aria-labelledby="blb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="blb-goals-title">Goals</h2>
        <p className="blb-goals__sub">Things to do in Blob Knight. Mega Blob, bubbling up, popping back, golden chests and new heroes each need one maths answer.</p>
        <ul className="blb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`blb-goal${done ? ' blb-goal--done' : ''}${g.trophy ? ' blb-goal--trophy' : ''}`}>
                <span className="blb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="blb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="blb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="blb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="blb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="blb-card__btns">
          <button type="button" className="blb-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="blb-hbtn blb-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
