/**
 * Rocket Cars's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/rocketcars/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222210605_rocketcars.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Lap', how: 'Finish your first race.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Pilot', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🚀', name: 'Boost Buddy', how: 'Win Rocket Boost 5 times.', measure: 'power', goal: 5 },
  { emoji: '🔗', name: 'Back in the Race', how: 'Win a tow with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎨', name: 'Showing Off', how: 'Win 3 new cars, flames or smokes.', measure: 'unlock', goal: 3 },
  { emoji: '🏎️', name: 'Frequent Flyer', how: 'Finish 25 races.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Race Days', how: 'Finish a race on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Galaxy Pilot', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '👑', name: 'Full Garage', how: 'Win all 14 new cars, flames and smokes.', measure: 'unlock', goal: 14 },
  { emoji: '🏆', name: 'Golden Rocket Trophy', how: 'Finish a race on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

/** Puts the keyboard on Close without scrolling the list to the bottom. */
const focusQuietly = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="rkc-cover rkc-cover--soft" onClick={onClose}>
      <div className="rkc-card rkc-goals" role="dialog" aria-modal="true" aria-labelledby="rkc-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="rkc-goals-title">Goals</h2>
        <p className="rkc-goals__sub">Things to do in Rocket Cars. Rocket Boost, a tow, a gold star and each new look need one maths answer.</p>
        <ul className="rkc-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`rkc-goal${done ? ' rkc-goal--done' : ''}${g.trophy ? ' rkc-goal--trophy' : ''}`}>
                <span className="rkc-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="rkc-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="rkc-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="rkc-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="rkc-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="rkc-card__btns">
          <button type="button" className="rkc-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="rkc-hbtn rkc-hbtn--main" onClick={onClose} ref={focusQuietly}>Close</button>
        </div>
      </div>
    </div>
  );
}
