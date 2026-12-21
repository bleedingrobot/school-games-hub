/**
 * Parkour Universe's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/parkour/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221205222_parkour.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '👟', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🚀', name: 'Rocket Feet', how: 'Win rocket boots 5 times.', measure: 'boots', goal: 5 },
  { emoji: '🪐', name: 'New World', how: 'Unlock a new world.', measure: 'world', goal: 1 },
  { emoji: '🎨', name: 'New Look', how: 'Unlock 3 runners.', measure: 'skin', goal: 3 },
  { emoji: '⏱️', name: 'Speedy Runner', how: 'Win 10 time bonuses.', measure: 'bonus', goal: 10 },
  { emoji: '☀️', name: 'Parkour Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌌', name: 'Space Explorer', how: 'Unlock all 5 locked worlds.', measure: 'world', goal: 5 },
  { emoji: '🌈', name: 'Full Crew', how: 'Unlock all 6 locked runners.', measure: 'skin', goal: 6 },
  { emoji: '🦘', name: 'Sky Jumper', how: 'Win rocket boots 25 times.', measure: 'boots', goal: 25 },
  { emoji: '🥇', name: 'Master Runner', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Sneaker Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pk-cover pk-cover--soft" onClick={onClose}>
      <div className="pk-card pk-goals" role="dialog" aria-modal="true" aria-labelledby="pk-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="pk-goals-title">Goals</h2>
        <p className="pk-goals__sub">Things to do in Parkour Universe. Rocket boots, a time bonus, a new world and a new runner each need one maths answer.</p>
        <ul className="pk-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`pk-goal${done ? ' pk-goal--done' : ''}${g.trophy ? ' pk-goal--trophy' : ''}`}>
                <span className="pk-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pk-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pk-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pk-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pk-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="pk-card__btns">
          <button type="button" className="pk-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="pk-hbtn pk-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
