/**
 * Carrot Heist' Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_heist.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🐾', name: 'First Harvest Home', how: 'Finish your first garden or raid.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Burrow Buddies', how: 'Finish a garden or raid with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🧃', name: 'Juice Lover', how: 'Get 30 juice questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🥕', name: 'Carrot Mountain', how: 'Bring home 400 carrots with friends.', of: (t) => t.sums.carrots ?? 0, goal: 400 },
  { emoji: '🧺', name: 'Good Catch', how: 'Toss and catch 25 times with friends.', of: (t) => t.sums.tosses ?? 0, goal: 25 },
  { emoji: '✨', name: 'Golden Pair', how: 'Bring home 5 golden carrots with friends.', of: (t) => t.sums.golds ?? 0, goal: 5 },
  { emoji: '⭐', name: 'Garden Stars', how: 'Win 20 stars with friends.', of: (t) => t.sums.stars ?? 0, goal: 20 },
  { emoji: '🌙', name: 'Night Raiders', how: 'Finish 5 Midnight Raids with friends.', of: (t) => t.sums.raids ?? 0, goal: 5 },
  { emoji: '🏰', name: 'Grand Harvest', how: 'Finish the last garden of a place 2 times with friends.', of: (t) => t.sums.big ?? 0, goal: 2 },
  { emoji: '👑', name: 'Heist Legend', how: 'Finish 80 gardens or raids.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Carrot Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="hei-cover hei-cover--soft" onClick={onClose}>
      <div className="hei-card hei-goals" role="dialog" aria-modal="true" aria-labelledby="hei-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="hei-goals-title">Goals</h2>
        <ul className="hei-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'hei-goal hei-goal--done' : 'hei-goal'}>
                <span className="hei-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="hei-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="hei-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="hei-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="hei-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="hei-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="hei-row">
          <button type="button" className="hei-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="hei-btn hei-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
