/**
 * Dodgeball Duel's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (…_dodge.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎉', name: 'First Whistle', how: 'Finish your first match.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Team Talk', how: 'Finish a match with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🏅', name: 'Friendly Rival', how: 'Win 3 matches against friends.', of: (t) => t.friendWins, goal: 3 },
  { emoji: '🎯', name: 'Sharp Shooter', how: 'Get 20 players out in matches with friends.', of: (t) => t.sums.outs ?? 0, goal: 20 },
  { emoji: '🧤', name: 'Safe Hands', how: 'Catch 5 balls in matches with friends.', of: (t) => t.sums.catches ?? 0, goal: 5 },
  { emoji: '👟', name: 'Court Regular', how: 'Finish 25 matches.', of: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Ten Day Team', how: 'Finish a match on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '📣', name: 'Court Crew', how: 'Finish 25 matches with friends.', of: (t) => t.friends, goal: 25 },
  { emoji: '👑', name: 'Dodgeball Legend', how: 'Finish 100 matches.', of: (t) => t.finishes, goal: 100 },
  { emoji: '🏆', name: 'Golden Dodgeball Trophy', how: 'Finish a match on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="ddg-cover ddg-cover--soft" onClick={onClose}>
      <div className="ddg-card ddg-goals" role="dialog" aria-modal="true" aria-labelledby="ddg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ddg-goals-title">Goals</h2>
        <ul className="ddg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'ddg-goal ddg-goal--done' : 'ddg-goal'}>
                <span className="ddg-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="ddg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ddg-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ddg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ddg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="ddg-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="ddg-row">
          <button type="button" className="ddg-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ddg-btn ddg-btn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
