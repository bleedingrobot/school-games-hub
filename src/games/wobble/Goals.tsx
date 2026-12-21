/**
 * Wobble Rush's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/wobble/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221195429_wobble.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🌬️', name: 'Rocket Start', how: 'Win a Turbo start 5 times.', measure: 'turbo', goal: 5 },
  { emoji: '⛽', name: 'Top Up', how: 'Win a Bounce shield.', measure: 'shield', goal: 1 },
  { emoji: '🎨', name: 'New Colours', how: 'Unlock 3 wobbler colours.', measure: 'colour', goal: 3 },
  { emoji: '🛬', name: 'Soft Landings', how: 'Win 10 Time bonuses.', measure: 'bonus', goal: 10 },
  { emoji: '☀️', name: 'Race Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌈', name: 'Rainbow Racers', how: 'Unlock all 6 locked colours.', measure: 'colour', goal: 6 },
  { emoji: '🧭', name: 'Wind Reader', how: 'Win a Turbo start 25 times.', measure: 'turbo', goal: 25 },
  { emoji: '🥇', name: 'Wobble Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Wobbler Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="wr-cover wr-cover--soft" onClick={onClose}>
      <div className="wr-card wr-goals" role="dialog" aria-modal="true" aria-labelledby="wr-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="wr-goals-title">Goals</h2>
        <p className="wr-goals__sub">Things to do in Wobble Rush. A Turbo start, a Bounce shield, a Time bonus and a new colour each need one maths answer.</p>
        <ul className="wr-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`wr-goal${done ? ' wr-goal--done' : ''}${g.trophy ? ' wr-goal--trophy' : ''}`}>
                <span className="wr-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="wr-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="wr-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="wr-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="wr-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="wr-card__btns">
          <button type="button" className="wr-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="wr-hbtn wr-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
