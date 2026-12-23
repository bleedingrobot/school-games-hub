/** Tower Tussle's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_tussle.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🏰', name: 'First Bricks', how: 'Finish your first match.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Friendly Neighbours', how: 'Finish a match with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '⭐', name: 'Star Stacker', how: 'Get 30 star questions right.', have: (t) => t.won.stars ?? 0, goal: 30 },
  { emoji: '🔧', name: 'Tower Fixer', how: 'Mend your tower 5 times on the Sky Climb.', have: (t) => t.won.mend ?? 0, goal: 5 },
  { emoji: '🦏', name: 'Big Bumper', how: 'Knock off 200 blocks in matches with friends.', have: (t) => t.sums.bumped ?? 0, goal: 200 },
  { emoji: '🏅', name: 'Friendly Giant', how: 'Win 5 matches with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🧱', name: 'Busy Builder', how: 'Finish 25 matches.', have: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Brick by Brick', how: 'Finish a match on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Ruler of the Towers', how: 'Finish 80 matches.', have: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Tower Trophy', how: 'Finish a match on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="tus-cover" onClick={onClose}>
      <section className="tus-card tus-card--wide" role="dialog" aria-modal="true" aria-labelledby="tus-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="tus-goals">Goals</h2>
        <ul className="tus-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'tus-goals__done' : undefined}>
                <span className="tus-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="tus-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="tus-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="tus-goals__count">{have}/{g.goal}</span>
                <button type="button" className="tus-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="tus-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="tus-row">
          <button type="button" className="tus-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="tus-btn tus-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
