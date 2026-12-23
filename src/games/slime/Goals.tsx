/**
 * Slime Tamer's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/slime/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the gate floors finished. */
export type GoalTallies = Tallies & { floors: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222155937_slime.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🟢', name: 'First Floor', how: 'Finish your first gate floor.', measure: 'floors', goal: 1 },
  { emoji: '💪', name: 'Wobble Power', how: 'Win Wobble Power 5 times.', measure: 'power', goal: 5 },
  { emoji: '💖', name: 'Bounce Back', how: 'Rescue your team when it is worn out.', measure: 'rescue', goal: 1 },
  { emoji: '🧁', name: 'Treat Time', how: 'Win 5 Friend Treats.', measure: 'treat', goal: 5 },
  { emoji: '💎', name: 'Three Shards', how: 'Clear the first 3 gates.', measure: 'floors', goal: 7 },
  { emoji: '🫧', name: 'Perfect Fuser', how: 'Make 5 Perfect Fusions.', measure: 'fuse', goal: 5 },
  { emoji: '🐸', name: 'Halfway Down', how: 'Finish 16 gate floors.', measure: 'floors', goal: 16 },
  { emoji: '📅', name: 'Tamer Days', how: 'Finish a floor on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🎁', name: 'Golden Keeper', how: 'Double 25 golden treasures.', measure: 'chest', goal: 25 },
  { emoji: '👑', name: 'Hero of Jellyvale', how: 'Finish all 33 gate floors.', measure: 'floors', goal: 33 },
  { emoji: '🏆', name: 'Wobble Heart Trophy', how: 'Finish all 33 gate floors in Slime Tamer.', measure: 'floors', goal: 33, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<GoalTallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<GoalTallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="slt-cover slt-cover--soft" onClick={onClose}>
      <div className="slt-card slt-goals" role="dialog" aria-modal="true" aria-labelledby="slt-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="slt-goals-title">Goals</h2>
        <p className="slt-goals__sub">Things to do in Slime Tamer. Wobble Power, Friend Treats, Rescues, Perfect Fusions, Golden Chests and each Star Jelly upgrade need one maths answer.</p>
        <ul className="slt-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`slt-goal${done ? ' slt-goal--done' : ''}${g.trophy ? ' slt-goal--trophy' : ''}`}>
                <span className="slt-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="slt-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="slt-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="slt-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="slt-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="slt-card__btns">
          <button type="button" className="slt-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="slt-hbtn slt-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
