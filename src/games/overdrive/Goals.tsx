/**
 * Overdrive Riot's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/overdrive/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222162644_overdrive.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Flag', how: 'Finish your first race.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Gold Rush', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Full Throttle', how: 'Win Overdrive 5 times.', measure: 'power', goal: 5 },
  { emoji: '🔧', name: 'Quick Fix', how: 'Get back in a race with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🏎️', name: 'New Wheels', how: 'Win 3 new cars or paints.', measure: 'unlock', goal: 3 },
  { emoji: '🛞', name: 'Track Regular', how: 'Finish 25 races.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Riot Days', how: 'Finish a race on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'League Star', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '🔑', name: 'Dream Garage', how: 'Win all 14 new cars and paints.', measure: 'unlock', goal: 14 },
  { emoji: '🏆', name: 'Riot League Trophy', how: 'Finish a race on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ovr-cover ovr-cover--soft" onClick={onClose}>
      <div className="ovr-card ovr-goals" role="dialog" aria-modal="true" aria-labelledby="ovr-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ovr-goals-title">Goals</h2>
        <p className="ovr-goals__sub">Things to do in Overdrive Riot. Overdrive, a Quick fix, a gold star, each upgrade and each new car or paint need one maths answer.</p>
        <ul className="ovr-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ovr-goal${done ? ' ovr-goal--done' : ''}${g.trophy ? ' ovr-goal--trophy' : ''}`}>
                <span className="ovr-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ovr-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ovr-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ovr-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ovr-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="ovr-card__btns">
          <button type="button" className="ovr-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ovr-hbtn ovr-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
