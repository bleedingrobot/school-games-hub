/**
 * Hyperforge's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/hyperforge/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** Close takes the focus, without scrolling the list down to it. */
const focusQuietly = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

/** The same goals as the migration (20261222191504_hyperforge.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Flight', how: 'Finish your first race.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Star Catcher', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Hyper Pilot', how: 'Win a Hyper boost 5 times.', measure: 'power', goal: 5 },
  { emoji: '🛡️', name: 'Shields Up', how: 'Win your shields back with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🚀', name: 'New Wings', how: 'Win 3 new craft or paints.', measure: 'unlock', goal: 3 },
  { emoji: '🛸', name: 'Sky Regular', how: 'Finish 25 races.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Ten Day Pilot', how: 'Finish a race on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Shining Star', how: 'Win 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '🔑', name: 'Full Hangar', how: 'Win all 16 new craft and paints.', measure: 'unlock', goal: 16 },
  { emoji: '🏆', name: 'Star Forge Trophy', how: 'Finish a race on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="hfg-cover hfg-cover--soft" onClick={onClose}>
      <div className="hfg-card hfg-goals" role="dialog" aria-modal="true" aria-labelledby="hfg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="hfg-goals-title">Goals</h2>
        <p className="hfg-goals__sub">Things to do in Hyperforge. A Hyper boost, your shields back, a gold star, each upgrade and each new craft or paint need one maths answer.</p>
        <ul className="hfg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`hfg-goal${done ? ' hfg-goal--done' : ''}${g.trophy ? ' hfg-goal--trophy' : ''}`}>
                <span className="hfg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="hfg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="hfg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="hfg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="hfg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="hfg-card__btns">
          <button type="button" className="hfg-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="hfg-hbtn hfg-hbtn--main" onClick={onClose} ref={focusQuietly}>Close</button>
        </div>
      </div>
    </div>
  );
}
