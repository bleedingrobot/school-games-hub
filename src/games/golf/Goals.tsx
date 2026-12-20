/**
 * Mini Golf's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/golf/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220183439_golf.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '⛳', name: 'First Round', how: 'Play all nine holes of Mini Golf.', measure: 'rounds', goal: 1 },
  { emoji: '🔭', name: 'Read the Green', how: 'Answer right to see a putt line.', measure: 'line', goal: 1 },
  { emoji: '🔄', name: 'Second Chance', how: 'Take back 3 strokes with a mulligan.', measure: 'mulligan', goal: 3 },
  { emoji: '🟠', name: 'Ball Collector', how: 'Win 4 new golf balls.', measure: 'ball', goal: 4 },
  { emoji: '🏌️', name: 'Club Regular', how: 'Play 10 rounds of Mini Golf.', measure: 'rounds', goal: 10 },
  { emoji: '🦅', name: 'Eagle Eye', how: 'See 25 putt lines.', measure: 'line', goal: 25 },
  { emoji: '🎓', name: 'Mini Golf Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '☀️', name: 'Mini Golf Days', how: 'Play a round on 10 different days.', measure: 'roundDays', goal: 10 },
  { emoji: '🏆', name: 'Golden Putter Trophy', how: 'Play a round on 20 different days.', measure: 'roundDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mg-cover mg-cover--soft" onClick={onClose}>
      <div className="mg-card mg-goals" role="dialog" aria-modal="true" aria-labelledby="mg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mg-goals-title">Goals</h2>
        <p className="mg-goals__sub">Things to do in Mini Golf. A putt line, a mulligan and each new golf ball need one maths answer.</p>
        <ul className="mg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mg-goal${done ? ' mg-goal--done' : ''}${g.trophy ? ' mg-goal--trophy' : ''}`}>
                <span className="mg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="mg-card__btns">
          <button type="button" className="mg-hbtn mg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
