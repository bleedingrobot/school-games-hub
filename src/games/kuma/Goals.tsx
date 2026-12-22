/**
 * Kuma & Tora’s Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_kuma.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎉', name: 'First Steps', how: 'Finish your first level or trek.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Furry Friends', how: 'Finish a level or trek with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🍀', name: 'Lucky Thinker', how: 'Get 30 campfire questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🏮', name: 'Lantern Lighters', how: 'Light 15 lanterns with a friend.', of: (t) => t.sums.lamps ?? 0, goal: 15 },
  { emoji: '⭐', name: 'Star Walkers', how: 'Win 20 stars with a friend.', of: (t) => t.sums.stars ?? 0, goal: 20 },
  { emoji: '🥾', name: 'Trek Team', how: 'Finish 5 Lantern Treks with a friend.', of: (t) => t.sums.treks ?? 0, goal: 5 },
  { emoji: '🐾', name: 'Both Paws', how: 'With friends, finish 3 levels as Kuma and 3 as Tora.', of: (t) => Math.min(3, t.sums.kuma ?? 0) + Math.min(3, t.sums.tora ?? 0), goal: 6 },
  { emoji: '🐻', name: 'Trail Regular', how: 'Finish 25 levels or treks.', of: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Paw Days', how: 'Play to the finish on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Homeward Legend', how: 'Finish 80 levels or treks.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Paw Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="km-cover km-cover--soft" onClick={onClose}>
      <div className="km-card km-goals" role="dialog" aria-modal="true" aria-labelledby="km-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="km-goals-title">Goals</h2>
        <ul className="km-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'km-goal km-goal--done' : 'km-goal'}>
                <span className="km-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="km-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="km-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="km-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="km-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="km-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="km-row">
          <button type="button" className="km-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="km-btn km-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
