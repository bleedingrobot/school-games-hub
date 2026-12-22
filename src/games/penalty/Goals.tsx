/**
 * Penalty Shootout's Goals list: every achievement and the trophy, with how far along the pupil is and what to do, from the
 * server's own tallies (the numbers the achievements are counted from). And How to play.
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { CREDIT, HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (…_penalty.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number; trophy?: boolean }[] = [
  { emoji: '⚽', name: 'First Kick', how: 'Finish your first match.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Fair Play', how: 'Finish a match with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '🚀', name: 'Power Up', how: 'Win power with 10 right answers.', have: (t) => t.won.power ?? 0, goal: 10 },
  { emoji: '👕', name: 'New Kit', how: 'Win 3 things to wear.', have: (t) => t.won.look ?? 0, goal: 3 },
  { emoji: '🥅', name: 'Regular Player', how: 'Finish 25 matches.', have: (t) => t.finishes, goal: 25 },
  { emoji: '😎', name: 'I Knew It!', how: 'Win 3 matches against friends.', have: (t) => t.friendWins, goal: 3 },
  { emoji: '🧤', name: 'Safe Hands', how: 'Save 15 kicks from friends.', have: (t) => t.sums.saves ?? 0, goal: 15 },
  { emoji: '📅', name: 'Match Fit', how: 'Finish a match on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Mind Reader', how: 'Win 15 matches against friends.', have: (t) => t.friendWins, goal: 15 },
  { emoji: '🌟', name: 'Dressed to Win', how: 'Win 20 things to wear.', have: (t) => t.won.look ?? 0, goal: 20 },
  { emoji: '🏆', name: 'Golden Gloves Trophy', how: 'Finish a match on 20 different days.', have: (t) => t.finishDays, goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => live && setTallies(t)).catch(() => undefined);
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pen-cover">
      <section className="pen-card pen-goals" role="dialog" aria-modal="true" aria-labelledby="pen-goals-title">
        <h2 id="pen-goals-title">Goals</h2>
        <ul className="pen-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.have(tallies)) : 0;
            const done = have >= g.goal;
            return (
              <li key={g.name} className={`pen-goal${done ? ' pen-goal--done' : ''}`}>
                <span className="pen-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pen-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pen-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pen-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pen-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="pen-how">
          {HOW_TO_PLAY.map((l) => <li key={l}><span>{l}</span><button type="button" className="pen-say" onClick={() => speak(l, VOICE_FOLDER)} aria-label="Hear this">🔈</button></li>)}
        </ul>
        <p className="pen-small">{CREDIT}</p>
        <div className="pen-row">
          <button type="button" className="pen-btn" onClick={onGuide}>Show the welcome again</button>
          <button type="button" className="pen-btn pen-btn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </section>
    </div>
  );
}
