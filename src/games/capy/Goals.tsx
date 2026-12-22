/**
 * Capy Duel's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (…_capy.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎉', name: 'First Bonk', how: 'Finish your first match.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Pillow Pals', how: 'Finish a match with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🍊', name: 'Orange Stacker', how: 'Get 30 snack break questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '💦', name: 'Splash Zone', how: 'Splash a friend into the water 5 times.', of: (t) => t.sums.splash ?? 0, goal: 5 },
  { emoji: '💥', name: 'Power Pillow', how: 'Land 15 power whacks on friends.', of: (t) => t.sums.power ?? 0, goal: 15 },
  { emoji: '🏅', name: 'Friendly Champ', how: 'Win 5 matches against friends.', of: (t) => t.friendWins, goal: 5 },
  { emoji: '🐾', name: 'Hot Spring Regular', how: 'Finish 25 matches.', of: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Capy Days', how: 'Finish a match on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Capy Legend', how: 'Finish 80 matches.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Yuzu Trophy', how: 'Finish a match on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="cap-cover cap-cover--soft" onClick={onClose}>
      <div className="cap-card cap-goals" role="dialog" aria-modal="true" aria-labelledby="cap-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="cap-goals-title">Goals</h2>
        <ul className="cap-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'cap-goal cap-goal--done' : 'cap-goal'}>
                <span className="cap-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="cap-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="cap-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="cap-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="cap-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="cap-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="cap-row">
          <button type="button" className="cap-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="cap-btn cap-btn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
