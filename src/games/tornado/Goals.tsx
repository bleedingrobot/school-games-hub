/**
 * Tornado Simulator's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/tornado/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222204831_tornado.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🌪️', name: 'First Twist', how: 'Finish your first storm.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Gold Sky', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Mega Twister', how: 'Be the Mega Twister 5 times.', measure: 'power', goal: 5 },
  { emoji: '💨', name: 'Second Wind', how: 'Get a Second wind with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🌈', name: 'New Looks', how: 'Win 3 new twister looks.', measure: 'unlock', goal: 3 },
  { emoji: '🌾', name: 'Storm Chaser', how: 'Finish 25 storms.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Windy Days', how: 'Finish a storm on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Season Star', how: 'Win all 24 gold stars.', measure: 'star', goal: 24 },
  { emoji: '🔑', name: 'Every Colour', how: 'Win all 14 new twister looks.', measure: 'unlock', goal: 14 },
  { emoji: '🏆', name: 'Storm Season Trophy', how: 'Finish a storm on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="tnd-cover tnd-cover--soft" onClick={onClose}>
      <div className="tnd-card tnd-goals" role="dialog" aria-modal="true" aria-labelledby="tnd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="tnd-goals-title">Goals</h2>
        <p className="tnd-goals__sub">Things to do in Tornado Simulator. Mega Twister, a Second wind, a gold star, each upgrade and each new twister look need one maths answer.</p>
        <ul className="tnd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`tnd-goal${done ? ' tnd-goal--done' : ''}${g.trophy ? ' tnd-goal--trophy' : ''}`}>
                <span className="tnd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="tnd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tnd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tnd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="tnd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="tnd-card__btns">
          <button type="button" className="tnd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tnd-hbtn tnd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
