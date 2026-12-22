/**
 * Tandem Drift's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
export const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_tandem.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🔑', name: 'Learner Plates', how: 'Finish your first drive.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Car Buddies', how: 'Finish a drive with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '💨', name: 'Turbo Brains', how: 'Get 30 turbo questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🛞', name: 'Wheel Hunters', how: 'Get 15 golden wheels with a friend.', of: (t) => t.sums.wheels ?? 0, goal: 15 },
  { emoji: '⭐', name: 'Star Drivers', how: 'Win 20 stars with a friend.', of: (t) => t.sums.stars ?? 0, goal: 20 },
  { emoji: '🔄', name: 'Seat Swappers', how: 'Swap jobs 15 times with a friend.', of: (t) => t.sums.swaps ?? 0, goal: 15 },
  { emoji: '🛣️', name: 'Road Trippers', how: 'Finish 5 Long Roads with a friend.', of: (t) => t.sums.trips ?? 0, goal: 5 },
  { emoji: '🚩', name: 'Rally Winners', how: 'Finish 2 world finales with a friend.', of: (t) => t.sums.big ?? 0, goal: 2 },
  { emoji: '📅', name: 'Driving Days', how: 'Finish a drive on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Tandem Legend', how: 'Finish 80 drives.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Steering Wheel', how: 'Finish a drive on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="tnd-cover tnd-cover--soft" onClick={onClose}>
      <div className="tnd-card tnd-goals" role="dialog" aria-modal="true" aria-labelledby="tnd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="tnd-goals-title">Goals</h2>
        <ul className="tnd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'tnd-goal tnd-goal--done' : 'tnd-goal'}>
                <span className="tnd-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="tnd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tnd-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tnd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="tnd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="tnd-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="tnd-row">
          <button type="button" className="tnd-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tnd-btn tnd-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
