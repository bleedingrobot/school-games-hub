/** Boundshot's Goals: every achievement and the trophy, with how far along the pupil is (the server's own tallies). */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The same goals as the migration (…_boundshot.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number; trophy?: boolean }[] = [
  { emoji: '💥', name: 'First Boom', how: 'Finish your first battle.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Over the Hill', how: 'Finish a battle with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '⚡', name: 'Fully Loaded', how: 'Get 50 maths questions right in Boundshot.', have: (t) => t.right, goal: 50 },
  { emoji: '🎯', name: 'Bullseye', how: 'Hit friends’ tanks right on with 5 balls.', have: (t) => t.sums.direct ?? 0, goal: 5 },
  { emoji: '🏅', name: 'Friendly Rival', how: 'Win 5 battles with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🌋', name: 'Mega Boom', how: 'Do 500 damage to a friend’s tank with one shot.', have: (t) => t.bests.hit ?? 0, goal: 500 },
  { emoji: '🎆', name: 'Sky Clash', how: 'Have two balls bump in the sky in a battle with a friend.', have: (t) => t.sums.clash ?? 0, goal: 1 },
  { emoji: '🚜', name: 'Keep Rolling', how: 'Finish 30 battles.', have: (t) => t.finishes, goal: 30 },
  { emoji: '📅', name: 'Boom Days', how: 'Finish a battle on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '🌄', name: 'Hundred Hills', how: 'Finish 100 battles.', have: (t) => t.finishes, goal: 100 },
  { emoji: '🏆', name: 'Golden Boom Trophy', how: 'Finish a battle on 20 different days.', have: (t) => t.finishDays, goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => live && setTallies(t)).catch(() => {});
    return () => void (live = false);
  }, [load]);
  return (
    <div className="bsh-cover" onClick={onClose}>
      <section className="bsh-card bsh-card--wide" role="dialog" aria-modal="true" aria-labelledby="bsh-goals" onClick={(e) => e.stopPropagation()}>
        <header className="bsh-card__head">
          <h2 id="bsh-goals">Goals</h2>
          <button type="button" className="bsh-btn" onClick={onClose} autoFocus>Close</button>
        </header>
        <ul className="bsh-goals">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.have(tallies)) : 0;
            return (
              <li key={g.name} className={have >= g.goal ? 'bsh-goal bsh-goal--done' : 'bsh-goal'}>
                <span className="bsh-goal__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="bsh-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bsh-bar" aria-hidden="true"><i style={{ width: `${(100 * have) / g.goal}%` }} /></span>
                </span>
                <span>{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bsh-btn bsh-btn--small" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="bsh-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="bsh-row"><button type="button" className="bsh-btn" onClick={onGuide}>Replay the guide</button></div>
      </section>
    </div>
  );
}
