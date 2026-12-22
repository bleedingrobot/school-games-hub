/**
 * Snowball Siege's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/siege/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222194552_siege.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '⚪', name: 'First Snowball', how: 'Finish your first go.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Starry Snow', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '❄️', name: 'Super Snow Star', how: 'Win super snow 5 times.', measure: 'boost', goal: 5 },
  { emoji: '🛟', name: 'Never Give Up', how: 'Win another chance with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎩', name: 'Snappy Dresser', how: 'Win 3 new looks.', measure: 'look', goal: 3 },
  { emoji: '🐧', name: 'Busy Flippers', how: 'Finish 25 goes.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Back to the Fort', how: 'Finish a go on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Siege Master', how: 'Win all 24 gold stars.', measure: 'star', goal: 24 },
  { emoji: '👑', name: 'Best Dressed Penguin', how: 'Win all 24 looks.', measure: 'look', goal: 24 },
  { emoji: '🏆', name: 'Golden Snowball Trophy', how: 'Finish a go on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="sge-cover sge-cover--soft" onClick={onClose}>
      <div className="sge-card sge-goals" role="dialog" aria-modal="true" aria-labelledby="sge-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="sge-goals-title">Goals</h2>
        <p className="sge-goals__sub">Things to do in Snowball Siege. Super snow, another chance, a gold star, a new look and double fish each need one maths answer.</p>
        <ul className="sge-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`sge-goal${done ? ' sge-goal--done' : ''}${g.trophy ? ' sge-goal--trophy' : ''}`}>
                <span className="sge-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="sge-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="sge-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="sge-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="sge-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="sge-card__btns">
          <button type="button" className="sge-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="sge-hbtn sge-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
