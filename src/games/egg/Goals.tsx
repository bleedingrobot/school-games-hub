/**
 * Egg Attack' Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_egg.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🥚', name: 'Egg Sitter', how: 'Finish your first nest or Egg Watch.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Two Rexes', how: 'Finish a nest or Egg Watch with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🧠', name: 'Clever Claws', how: 'Get 30 questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🍉', name: 'Lunch Run', how: 'Bring 20 meals in games with a friend.', of: (t) => t.sums.fed ?? 0, goal: 20 },
  { emoji: '💨', name: 'Shoo Crew', how: 'Shoo 100 dinosaurs in games with a friend.', of: (t) => t.sums.shooed ?? 0, goal: 100 },
  { emoji: '🪺', name: 'Nest Savers', how: 'Save 10 nests with a friend.', of: (t) => t.sums.won ?? 0, goal: 10 },
  { emoji: '🦖', name: 'Rex Regular', how: 'Finish 25 nests or Egg Watches.', of: (t) => t.finishes, goal: 25 },
  { emoji: '🌙', name: 'Night Watch', how: 'Last 8 waves of the Egg Watch with a friend.', of: (t) => t.bests.waves ?? 0, goal: 8 },
  { emoji: '📅', name: 'Hatch Days', how: 'Play to the finish on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Valley Legend', how: 'Finish 80 nests or Egg Watches.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Egg Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="egg-cover egg-cover--soft" onClick={onClose}>
      <div className="egg-card egg-goals" role="dialog" aria-modal="true" aria-labelledby="egg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="egg-goals-title">Goals</h2>
        <ul className="egg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'egg-goal egg-goal--done' : 'egg-goal'}>
                <span className="egg-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="egg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="egg-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="egg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="egg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="egg-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="egg-row">
          <button type="button" className="egg-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="egg-btn egg-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
