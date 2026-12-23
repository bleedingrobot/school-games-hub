/** Rumblewild's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_rumble.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🃏', name: 'First Rumble', how: 'Finish your first battle.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Friendly Rumble', how: 'Finish a battle with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '✨', name: 'Bright Spark', how: 'Win 30 extra sparks with right answers.', have: (t) => t.won.spark ?? 0, goal: 30 },
  { emoji: '🍯', name: 'Second Helping', how: 'Get your hearts back 5 times on the Wild Run.', have: (t) => t.won.mend ?? 0, goal: 5 },
  { emoji: '💨', name: 'Critter Popper', how: 'Pop 40 critters in battles with friends.', have: (t) => t.sums.popped ?? 0, goal: 40 },
  { emoji: '🏅', name: 'Top Card', how: 'Win 5 battles with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🎴', name: 'Card Shark', how: 'Finish 25 battles.', have: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Wild at Heart', how: 'Finish a battle on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Ruler of the Wild', how: 'Finish 80 battles.', have: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Paw Trophy', how: 'Finish a battle on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="rmb-cover" onClick={onClose}>
      <section className="rmb-panel rmb-panel--wide" role="dialog" aria-modal="true" aria-labelledby="rmb-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="rmb-goals">Goals</h2>
        <ul className="rmb-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'rmb-goals__done' : undefined}>
                <span className="rmb-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="rmb-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="rmb-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="rmb-goals__count">{have}/{g.goal}</span>
                <button type="button" className="rmb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="rmb-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="rmb-row">
          <button type="button" className="rmb-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="rmb-btn rmb-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
