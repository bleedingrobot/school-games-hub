/**
 * Doodle Dash's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (…_doodledash.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '✏️', name: 'First Doodle', how: 'Finish your first match.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Art Buddies', how: 'Finish a match with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🫙', name: 'Ink Filler', how: 'Get 30 ink pot questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '⚡', name: 'Speedy Pencil', how: 'Draw 10 words within 5 seconds in friends’ matches.', of: (t) => t.sums.quick ?? 0, goal: 10 },
  { emoji: '🤖', name: 'Nib Knows', how: 'Have Nib guess 40 of your drawings in friends’ matches.', of: (t) => t.sums.words ?? 0, goal: 40 },
  { emoji: '🏅', name: 'Doodle Champ', how: 'Win 5 matches against friends.', of: (t) => t.friendWins, goal: 5 },
  { emoji: '🎨', name: 'Street Artist', how: 'Finish 25 matches.', of: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Doodle Days', how: 'Finish a match on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Doodle Legend', how: 'Finish 80 matches.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Pencil Trophy', how: 'Finish a match on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="dda-cover dda-cover--soft" onClick={onClose}>
      <div className="dda-card dda-goals" role="dialog" aria-modal="true" aria-labelledby="dda-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dda-goals-title">Goals</h2>
        <ul className="dda-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'dda-goal dda-goal--done' : 'dda-goal'}>
                <span className="dda-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="dda-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="dda-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="dda-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="dda-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="dda-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="dda-row dda-row--stay">
          <button type="button" className="dda-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="dda-btn dda-btn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
