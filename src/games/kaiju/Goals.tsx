/**
 * Kaiju Dokan's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/kaiju/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221214519_kaiju.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🦖', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⚡', name: 'Powered Up', how: 'Win a power up 5 times.', measure: 'power', goal: 5 },
  { emoji: '💚', name: 'Second Wind', how: 'Win a second wind.', measure: 'heal', goal: 1 },
  { emoji: '🎨', name: 'New Scales', how: 'Unlock 3 kaiju colours.', measure: 'colour', goal: 3 },
  { emoji: '💥', name: 'Bonus Smasher', how: 'Win 10 rampage bonuses.', measure: 'bonus', goal: 10 },
  { emoji: '🌇', name: 'Stomp Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌈', name: 'Rainbow Kaiju', how: 'Unlock all 6 kaiju colours.', measure: 'colour', goal: 6 },
  { emoji: '🔥', name: 'Magma Master', how: 'Win a power up 25 times.', measure: 'power', goal: 25 },
  { emoji: '👑', name: 'King of the City', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Kaiju Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="kd-cover kd-cover--soft" onClick={onClose}>
      <div className="kd-card kd-goals" role="dialog" aria-modal="true" aria-labelledby="kd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="kd-goals-title">Goals</h2>
        <p className="kd-goals__sub">Things to do in Kaiju Dokan. A power up, a second wind, a rampage bonus and a new colour each need one maths answer.</p>
        <ul className="kd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`kd-goal${done ? ' kd-goal--done' : ''}${g.trophy ? ' kd-goal--trophy' : ''}`}>
                <span className="kd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="kd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="kd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="kd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="kd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="kd-card__btns">
          <button type="button" className="kd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="kd-hbtn kd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
