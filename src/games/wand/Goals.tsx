/**
 * Wand Duel's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/wand/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222062324_wand.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🪄', name: 'First Spell Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⭐', name: 'Star Power', how: 'Win a Star boost 5 times.', measure: 'boost', goal: 5 },
  { emoji: '🛡️', name: 'Lucky Shield', how: 'Win a lucky shield.', measure: 'charm', goal: 1 },
  { emoji: '🧙', name: 'New Friends', how: 'Unlock 2 wizards.', measure: 'wizard', goal: 2 },
  { emoji: '🍀', name: 'Charm Keeper', how: 'Win a lucky shield 10 times.', measure: 'charm', goal: 10 },
  { emoji: '📅', name: 'Duel Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🔮', name: 'Full Circle', how: 'Unlock all 4 locked wizards.', measure: 'wizard', goal: 4 },
  { emoji: '🌠', name: 'Starfall Master', how: 'Win a Star boost 25 times.', measure: 'boost', goal: 25 },
  { emoji: '🥇', name: 'Grand Wizard', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Wand Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="wd-cover wd-cover--soft" onClick={onClose}>
      <div className="wd-card wd-goals" role="dialog" aria-modal="true" aria-labelledby="wd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="wd-goals-title">Goals</h2>
        <p className="wd-goals__sub">Things to do in Wand Duel. A Star boost, a lucky shield and a new wizard each need one maths answer.</p>
        <ul className="wd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`wd-goal${done ? ' wd-goal--done' : ''}${g.trophy ? ' wd-goal--trophy' : ''}`}>
                <span className="wd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="wd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="wd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="wd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="wd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="wd-card__btns">
          <button type="button" className="wd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="wd-hbtn wd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
