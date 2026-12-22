/**
 * Domino Topple's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/domino/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (the domino migration: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚩', name: 'First Topple', how: 'Finish your first go.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Touch', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🪄', name: 'Magic Builder', how: 'Call the Magic hand 3 times.', measure: 'hand', goal: 3 },
  { emoji: '📦', name: 'Bigger Box', how: 'Win more dominoes 3 times.', measure: 'extra', goal: 3 },
  { emoji: '🎨', name: 'Set Collector', how: 'Win 3 new domino sets.', measure: 'set', goal: 3 },
  { emoji: '🧱', name: 'Row Builder', how: 'Finish 25 goes.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Ten Day Builder', how: 'Finish a go on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'All That Gold', how: 'Win 40 gold stars.', measure: 'star', goal: 40 },
  { emoji: '🧰', name: 'Full Toy Box', how: 'Win all 12 new domino sets.', measure: 'set', goal: 12 },
  { emoji: '🏆', name: 'Golden Domino Trophy', how: 'Finish a go on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="dmt-cover dmt-cover--soft" onClick={onClose}>
      <div className="dmt-card dmt-goals" role="dialog" aria-modal="true" aria-labelledby="dmt-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dmt-goals-title">Goals</h2>
        <p className="dmt-goals__sub">Things to do in Domino Topple. The Magic hand, more dominoes, a gold star and each new domino set need one maths answer.</p>
        <ul className="dmt-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`dmt-goal${done ? ' dmt-goal--done' : ''}${g.trophy ? ' dmt-goal--trophy' : ''}`}>
                <span className="dmt-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="dmt-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="dmt-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="dmt-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="dmt-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="dmt-card__btns">
          <button type="button" className="dmt-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="dmt-hbtn dmt-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
