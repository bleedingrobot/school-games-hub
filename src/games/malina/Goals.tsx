/**
 * Malina's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_malina.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🍓', name: 'First Berries', how: 'Finish your first battle or night.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Garden Friends', how: 'Finish a battle or night with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '💡', name: 'Berry Brain', how: 'Get 30 garden questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '💥', name: 'Big Berry Boom', how: 'Set off 5 Team Bursts with a friend.', of: (t) => t.sums.team ?? 0, goal: 5 },
  { emoji: '✨', name: 'Beetle Catchers', how: 'Win 15 golden berries with a friend.', of: (t) => t.sums.gold ?? 0, goal: 15 },
  { emoji: '⭐', name: 'Bright Garden', how: 'Win 20 stars with a friend.', of: (t) => t.sums.stars ?? 0, goal: 20 },
  { emoji: '🌱', name: 'Green Fingers', how: 'Finish 25 battles or nights.', of: (t) => t.finishes, goal: 25 },
  { emoji: '👢', name: 'Boss Shooers', how: 'Win 2 boss battles with a friend.', of: (t) => t.sums.big ?? 0, goal: 2 },
  { emoji: '📅', name: 'Garden Days', how: 'Play to the finish on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Raspberry Legend', how: 'Finish 80 battles or nights.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Raspberry Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="mal-cover mal-cover--soft" onClick={onClose}>
      <div className="mal-card mal-goals" role="dialog" aria-modal="true" aria-labelledby="mal-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mal-goals-title">Goals</h2>
        <ul className="mal-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'mal-goal mal-goal--done' : 'mal-goal'}>
                <span className="mal-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="mal-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mal-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mal-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mal-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="mal-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="mal-row">
          <button type="button" className="mal-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="mal-btn mal-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
