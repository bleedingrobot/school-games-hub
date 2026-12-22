/**
 * Barrelwing's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/barrelwing/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222211707_barrelwing.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '📦', name: 'First Parcel', how: 'Finish your first run.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Gold Seal', how: 'Win the gold offer after a run 3 times.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Super Courier', how: 'Win a gold boost while you play 5 times.', measure: 'power', goal: 5 },
  { emoji: '🍃', name: 'Second Wind', how: 'Win a second wind with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🐿️', name: 'Good Company', how: 'Win 3 friends, trails or upgrades.', measure: 'unlock', goal: 3 },
  { emoji: '🐾', name: 'Busy Paws', how: 'Finish 25 runs.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Sky Post', how: 'Finish a run on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Bursting Post Bag', how: 'Win the gold offer after a run 25 times.', measure: 'star', goal: 25 },
  { emoji: '👑', name: 'Full Nest', how: 'Win all 25 friends, trails and upgrades.', measure: 'unlock', goal: 25 },
  { emoji: '🏆', name: 'Golden Barrel Trophy', how: 'Finish a run on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="bwg-cover bwg-cover--soft" onClick={onClose}>
      <div className="bwg-card bwg-goals" role="dialog" aria-modal="true" aria-labelledby="bwg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="bwg-goals-title">Goals</h2>
        <p className="bwg-goals__sub">Things to do in Barrelwing. The gold buttons and each new prize need one maths answer.</p>
        <ul className="bwg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`bwg-goal${done ? ' bwg-goal--done' : ''}${g.trophy ? ' bwg-goal--trophy' : ''}`}>
                <span className="bwg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="bwg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bwg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bwg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bwg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="bwg-card__btns">
          <button type="button" className="bwg-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="bwg-hbtn bwg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
