/**
 * Kitchen Sync's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_kitchen.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🍽️', name: 'Order Up', how: 'Finish your first kitchen or rush.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Two Chefs', how: 'Finish a kitchen or rush with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🍋', name: 'Zesty', how: 'Get 30 zest questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🥗', name: 'Hungry Crowd', how: 'Serve 60 meals with a friend.', of: (t) => t.sums.meals ?? 0, goal: 60 },
  { emoji: '⭐', name: 'Star Kitchen', how: 'Win 20 stars with a friend.', of: (t) => t.sums.stars ?? 0, goal: 20 },
  { emoji: '🔥', name: 'Rush Hour', how: 'Finish 5 Dinner Rushes with a friend.', of: (t) => t.sums.rushes ?? 0, goal: 5 },
  { emoji: '🍳', name: 'Regular Chef', how: 'Finish 25 kitchens or rushes.', of: (t) => t.finishes, goal: 25 },
  { emoji: '🎂', name: 'Grand Feast', how: 'Win 2 of the last kitchens in a place with a friend.', of: (t) => t.sums.big ?? 0, goal: 2 },
  { emoji: '📅', name: 'Kitchen Days', how: 'Play to the finish on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Head Chef', how: 'Finish 80 kitchens or rushes.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Whisk Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="ks-cover ks-cover--soft" onClick={onClose}>
      <div className="ks-card ks-goals" role="dialog" aria-modal="true" aria-labelledby="ks-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ks-goals-title">Goals</h2>
        <ul className="ks-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'ks-goal ks-goal--done' : 'ks-goal'}>
                <span className="ks-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="ks-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ks-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ks-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ks-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="ks-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="ks-row">
          <button type="button" className="ks-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ks-btn ks-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
