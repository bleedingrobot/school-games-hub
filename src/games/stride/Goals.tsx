/**
 * Iron Stride's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/stride/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222213941_stride.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🥾', name: 'First Stride', how: 'Finish your first mission.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Gears', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Overdriver', how: 'Win Overdrive 5 times.', measure: 'power', goal: 5 },
  { emoji: '🔧', name: 'Quick Fix', how: 'Win an emergency repair with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🎨', name: 'Fresh Paint', how: 'Win 3 new paints, lasers or hats.', measure: 'unlock', goal: 3 },
  { emoji: '🤖', name: 'Long March', how: 'Finish 25 missions.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Ten Day Trek', how: 'Finish a mission on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Star Pilot', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '👑', name: 'Full Garage', how: 'Win all 14 new paints, lasers and hats.', measure: 'unlock', goal: 14 },
  { emoji: '🏆', name: 'Golden Stride Trophy', how: 'Finish a mission on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="isd-cover isd-cover--soft" onClick={onClose}>
      <div className="isd-card isd-goals" role="dialog" aria-modal="true" aria-labelledby="isd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="isd-goals-title">Goals</h2>
        <p className="isd-goals__sub">Things to do in Iron Stride. Overdrive, an emergency repair, a gold star, each upgrade and each new look need one maths answer.</p>
        <ul className="isd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`isd-goal${done ? ' isd-goal--done' : ''}${g.trophy ? ' isd-goal--trophy' : ''}`}>
                <span className="isd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="isd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="isd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="isd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="isd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="isd-card__btns">
          <button type="button" className="isd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="isd-hbtn isd-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
