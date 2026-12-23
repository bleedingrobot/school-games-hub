/** Booster Draft's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_booster.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎁', name: 'First Pack', how: 'Finish your first game.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🙋', name: 'Class Act', how: 'Finish a class draft with somebody else in it.', have: (t) => t.sums.class ?? 0, goal: 1 },
  { emoji: '🍪', name: 'Snack Time', how: 'Get 40 snack questions right.', have: (t) => t.won.snack ?? 0, goal: 40 },
  { emoji: '🥁', name: 'Parade Leader', how: 'Get 10 Parade questions right.', have: (t) => t.won.parade ?? 0, goal: 10 },
  { emoji: '💥', name: 'Bump Boss', how: 'Win 20 battles in class drafts.', have: (t) => t.sums.battles ?? 0, goal: 20 },
  { emoji: '👑', name: 'Top of the Table', how: 'Win 3 class drafts.', have: (t) => t.friendWins, goal: 3 },
  { emoji: '🎴', name: 'Pack Ripper', how: 'Finish 20 games.', have: (t) => t.finishes, goal: 20 },
  { emoji: '📅', name: 'Card Regular', how: 'Finish a game on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '🐉', name: 'Master Drafter', how: 'Finish 60 games.', have: (t) => t.finishes, goal: 60 },
  { emoji: '🏆', name: 'Golden Booster Trophy', how: 'Finish a game on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="bst-cover" onClick={onClose}>
      <section className="bst-panel bst-panel--wide" role="dialog" aria-modal="true" aria-labelledby="bst-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="bst-goals">Goals</h2>
        <ul className="bst-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'bst-goals__done' : undefined}>
                <span className="bst-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="bst-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bst-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bst-goals__count">{have}/{g.goal}</span>
                <button type="button" className="bst-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="bst-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="bst-row">
          <button type="button" className="bst-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="bst-btn bst-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
