/**
 * Paper Plane's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/plane/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261221202528_plane.sql and 20261222073100_plane_checkpoints.sql: achievements and trophies). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '✈️', name: 'First Flight', how: 'Stamp a round of throws in your log book.', measure: 'rounds', goal: 1 },
  { emoji: '🌬️', name: 'Tail Wind', how: 'Win a tail wind with a right answer.', measure: 'wind', goal: 1 },
  { emoji: '🎯', name: 'One More Go', how: 'Win 3 bonus throws.', measure: 'extra', goal: 3 },
  { emoji: '🎨', name: 'Paper Box', how: 'Win 4 new papers.', measure: 'paper', goal: 4 },
  { emoji: '📒', name: 'Frequent Flyer', how: 'Stamp 25 rounds in your log book.', measure: 'rounds', goal: 25 },
  { emoji: '🪁', name: 'Wind Rider', how: 'Win 25 tail winds.', measure: 'wind', goal: 25 },
  { emoji: '🎓', name: 'Plane Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏁', name: 'Checkpoint!', how: 'Pass a 200 m checkpoint with a right answer.', measure: 'gates', goal: 1 },
  { emoji: '🛫', name: 'Long Hauler', how: 'Pass 25 checkpoints with right answers.', measure: 'gates', goal: 25 },
  { emoji: '☀️', name: 'Sky Days', how: 'Stamp a round in your log book on 10 different days.', measure: 'roundDays', goal: 10 },
  { emoji: '🏆', name: 'Golden Wings Trophy', how: 'Stamp a round in your log book on 20 different days.', measure: 'roundDays', goal: 20, trophy: true },
  { emoji: '🏆', name: 'Checkpoint Cup', how: 'Pass 100 checkpoints with right answers.', measure: 'gates', goal: 100, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pp-cover pp-cover--soft" onClick={onClose}>
      <div className="pp-card pp-goals" role="dialog" aria-modal="true" aria-labelledby="pp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="pp-goals-title">Goals</h2>
        <p className="pp-goals__sub">Things to do in Paper Plane. The log book stamp, each 200 m checkpoint, a tail wind, a bonus throw and each new paper need one maths answer.</p>
        <ul className="pp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`pp-goal${done ? ' pp-goal--done' : ''}${g.trophy ? ' pp-goal--trophy' : ''}`}>
                <span className="pp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="pp-card__btns">
          <button type="button" className="pp-hbtn pp-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
