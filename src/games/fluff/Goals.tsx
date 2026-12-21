/**
 * Fists of Fluff's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/fluff/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the toys rescued (the highest level finished). */
export type GoalTallies = Tallies & { rescued: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222100421_fluff.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🧸', name: 'First Rescue', how: 'Rescue your first lost toy.', measure: 'rescued', goal: 1 },
  { emoji: '💪', name: 'Super Fluff', how: 'Win Super Fluff 5 times.', measure: 'power', goal: 5 },
  { emoji: '🐾', name: 'Back on Your Paws', how: 'Stand up again after being knocked down.', measure: 'revive', goal: 1 },
  { emoji: '🎀', name: 'Ribbon Starter', how: 'Win 5 gold ribbons.', measure: 'bonus', goal: 5 },
  { emoji: '🏘️', name: 'Toy Town Hero', how: 'Rescue 6 lost toys.', measure: 'rescued', goal: 6 },
  { emoji: '🏡', name: 'Halfway Home', how: 'Rescue 18 lost toys.', measure: 'rescued', goal: 18 },
  { emoji: '🤝', name: 'The Fluff Squad', how: 'Unlock 3 heroes.', measure: 'hero', goal: 3 },
  { emoji: '📅', name: 'Rescue Days', how: 'Finish a level on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏅', name: 'Ribbon Champion', how: 'Win 30 gold ribbons.', measure: 'bonus', goal: 30 },
  { emoji: '🎉', name: 'Everyone Home', how: 'Rescue all 36 lost toys.', measure: 'rescued', goal: 36 },
  { emoji: '🏆', name: 'Golden Button Trophy', how: 'Rescue all 36 lost toys in Fists of Fluff.', measure: 'rescued', goal: 36, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<GoalTallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<GoalTallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ffl-cover ffl-cover--soft" onClick={onClose}>
      <div className="ffl-card ffl-goals" role="dialog" aria-modal="true" aria-labelledby="ffl-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ffl-goals-title">Goals</h2>
        <p className="ffl-goals__sub">Things to do in Fists of Fluff. Super Fluff, patching up, getting back up, gold ribbons and new heroes each need one maths answer.</p>
        <ul className="ffl-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ffl-goal${done ? ' ffl-goal--done' : ''}${g.trophy ? ' ffl-goal--trophy' : ''}`}>
                <span className="ffl-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ffl-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ffl-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ffl-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ffl-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="ffl-card__btns">
          <button type="button" className="ffl-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ffl-hbtn ffl-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
