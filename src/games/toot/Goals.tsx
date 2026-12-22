/**
 * Toot Together's Goals: every achievement and the trophy, with how far along the pupil is, and how to play. Progress comes from the
 * server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/duo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** Close is ready for Enter, but the list still opens at its top. */
const focusStill = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

/** The same goals as the migration (…_toot.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; of: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎉', name: 'First Splash', how: 'Finish your first river.', of: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Raft Mates', how: 'Finish a river with a friend.', of: (t) => t.friends, goal: 1 },
  { emoji: '🫧', name: 'Bubble Wrap', how: 'Get 30 raft questions right.', of: (t) => t.right, goal: 30 },
  { emoji: '🦆', name: 'Duck Hunters', how: 'Get 15 golden ducks with a friend.', of: (t) => t.sums.ducks ?? 0, goal: 15 },
  { emoji: '🎵', name: 'Toot Duet', how: 'Do 30 Toot Syncs with a friend.', of: (t) => t.sums.syncs ?? 0, goal: 30 },
  { emoji: '✨', name: 'Not a Scratch', how: 'Finish 3 levels with a friend and never pop.', of: (t) => t.sums.clean ?? 0, goal: 3 },
  { emoji: '🦛', name: 'River Regular', how: 'Finish 25 rivers.', of: (t) => t.finishes, goal: 25 },
  { emoji: '🌊', name: 'Wild Ones', how: 'Ride Wild River 5 times with a friend.', of: (t) => t.sums.wilds ?? 0, goal: 5 },
  { emoji: '📅', name: 'Raft Days', how: 'Play to the finish on 10 different days.', of: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'River Legend', how: 'Finish 80 rivers.', of: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Raft Trophy', how: 'Play to the finish on 20 different days.', of: (t) => t.finishDays, goal: 20 },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTallies(t), () => undefined);
    return () => void (live = false);
  }, [load]);
  return (
    <div className="tog-cover tog-cover--soft" onClick={onClose}>
      <div className="tog-card tog-goals" role="dialog" aria-modal="true" aria-labelledby="tog-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="tog-goals-title">Goals</h2>
        <ul className="tog-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.of(tallies)) : 0;
            return (
              <li key={g.name} className={tallies && have >= g.goal ? 'tog-goal tog-goal--done' : 'tog-goal'}>
                <span className="tog-goal__emoji" aria-hidden="true">{tallies && have >= g.goal ? '✅' : g.emoji}</span>
                <span className="tog-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tog-goal__bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tog-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="tog-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="tog-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="tog-row">
          <button type="button" className="tog-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tog-btn tog-btn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
