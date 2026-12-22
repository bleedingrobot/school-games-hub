/** Maze Duel's goals (its achievements and trophy, with the numbers so far) and How to play. */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { paintedTrophy } from '../../avatar/paintedArt';
import { HOW_TO_PLAY } from './words';

interface Goal {
  emoji: string;
  name: string;
  how: string;
  goal: number;
  count: (t: Tallies) => number;
}
/** The same rows as the migration's achievement_types, and the trophy. */
export const GOALS: readonly Goal[] = [
  { emoji: '🗝️', name: 'First Dash', how: 'Finish your first match.', goal: 1, count: (t) => t.finishes },
  { emoji: '🤝', name: 'Lost Together', how: 'Finish a match with a friend.', goal: 1, count: (t) => t.friends },
  { emoji: '🎒', name: 'Full Bag', how: 'Get 30 bag questions right.', goal: 30, count: (t) => t.right },
  { emoji: '🍓', name: 'Jam Trap', how: 'Get friends stuck in your jam 10 times.', goal: 10, count: (t) => t.sums.jams ?? 0 },
  { emoji: '💎', name: 'Diamond Hunter', how: 'Find 5 diamonds in races with friends.', goal: 5, count: (t) => t.sums.gems ?? 0 },
  { emoji: '🏅', name: 'Maze Master', how: 'Win 5 matches against friends.', goal: 5, count: (t) => t.friendWins },
  { emoji: '👟', name: 'Always Running', how: 'Finish 25 matches.', goal: 25, count: (t) => t.finishes },
  { emoji: '📅', name: 'Maze Days', how: 'Finish a match on 10 different days.', goal: 10, count: (t) => t.finishDays },
  { emoji: '👑', name: 'Maze Legend', how: 'Finish 80 matches.', goal: 80, count: (t) => t.finishes },
  { emoji: '🏆', name: 'Golden Key Trophy', how: 'Finish a match on 20 different days.', goal: 20, count: (t) => t.finishDays },
];

export function Goals({ load, say, onClose, onGuide }: { load: () => Promise<Tallies>; say: (line: string) => void; onClose: () => void; onGuide: () => void }) {
  const [tab, setTab] = useState<'goals' | 'how'>('goals');
  const [t, setT] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((x) => live && setT(x), () => undefined);
    return () => {
      live = false;
    };
  }, [load]);
  const trophy = paintedTrophy('mazeduel-trophy', 'gold');
  return (
    <div className="mzd-cover">
      <section className="mzd-card mzd-card--wide" role="dialog" aria-modal="true" aria-label="Goals and how to play">
        <div className="mzd-tabs">
          <button type="button" className="mzd-btn" aria-pressed={tab === 'goals'} onClick={() => setTab('goals')}>Goals</button>
          <button type="button" className="mzd-btn" aria-pressed={tab === 'how'} onClick={() => setTab('how')}>How to play</button>
          <button type="button" className="mzd-btn mzd-tabs__close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {tab === 'goals' ? (
          <ul className="mzd-goals">
            {GOALS.map((g) => {
              const n = t ? Math.min(g.goal, g.count(t)) : 0;
              return (
                <li key={g.name} className={n >= g.goal ? 'mzd-goal mzd-goal--won' : 'mzd-goal'}>
                  {g.emoji === '🏆' && trophy ? <img src={trophy} alt="" width={44} height={44} /> : <span className="mzd-goal__emoji" aria-hidden="true">{g.emoji}</span>}
                  <span><b>{g.name}</b><small>{g.how}</small><i className="mzd-bar"><i style={{ width: `${(100 * n) / g.goal}%` }} /></i></span>
                  <em>{t ? `${n}/${g.goal}` : '…'}</em>
                  <button type="button" className="mzd-say" onClick={() => say(`${g.name}. ${g.how}`)} aria-label={`Hear ${g.name}`}>🔈</button>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="mzd-how">
            {HOW_TO_PLAY.map((line) => (
              <li key={line}><button type="button" className="mzd-say" onClick={() => say(line)} aria-label="Hear it">🔈</button><span>{line}</span></li>
            ))}
            <li><button type="button" className="mzd-btn" onClick={onGuide}>Show me the welcome again</button></li>
          </ul>
        )}
      </section>
    </div>
  );
}
