/** Five Lands' Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_lands.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🧙', name: 'First Spell', how: 'Finish your first duel.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Wizard Friends', how: 'Finish a duel with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '✨', name: 'Bright Spark', how: 'Get 30 spark questions right.', have: (t) => t.won.sparks ?? 0, goal: 30 },
  { emoji: '💖', name: 'Heart Healer', how: 'Win hearts back 5 times in the Wizard Tower.', have: (t) => t.won.heal ?? 0, goal: 5 },
  { emoji: '🐾', name: 'Creature Tamer', how: 'Beat 40 creatures in duels with friends.', have: (t) => t.sums.sent ?? 0, goal: 40 },
  { emoji: '🏅', name: 'Friendly Duellist', how: 'Win 5 duels with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🎴', name: 'Card Sharp', how: 'Finish 25 duels.', have: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Back for More Magic', how: 'Finish a duel on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Ruler of Five Lands', how: 'Finish 80 duels.', have: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Wizard Hat', how: 'Finish a duel on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="lands-cover" onClick={onClose}>
      <section className="lands-panel lands-panel--wide" role="dialog" aria-modal="true" aria-labelledby="lands-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="lands-goals">Goals</h2>
        <ul className="lands-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'lands-goals__done' : undefined}>
                <span className="lands-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="lands-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="lands-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="lands-goals__count">{have}/{g.goal}</span>
                <button type="button" className="lands-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="lands-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="lands-btns">
          <button type="button" className="lands-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="lands-btn lands-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
