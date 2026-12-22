/** Sea Battle's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_seabattle.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '⚓', name: 'First Splash', how: 'Finish your first battle.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Friendly Waters', how: 'Finish a battle with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '🫧', name: 'Pearl Diver', how: 'Get 30 pearl questions right.', have: (t) => t.won.pearls ?? 0, goal: 30 },
  { emoji: '🛟', name: 'Lifesaver', how: 'Bring back 3 boats on the Long Voyage.', have: (t) => t.won.mend ?? 0, goal: 3 },
  { emoji: '🚢', name: 'Boat Finder', how: 'Sink 15 boats in battles with friends.', have: (t) => t.sums.sunk ?? 0, goal: 15 },
  { emoji: '🏅', name: 'Friendly Champion', how: 'Win 5 battles with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🧭', name: 'Old Sea Dog', how: 'Finish 25 battles.', have: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'Back to Sea', how: 'Finish a battle on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Ruler of the Seas', how: 'Finish 80 battles.', have: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Anchor Trophy', how: 'Finish a battle on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="seab-cover" onClick={onClose}>
      <section className="seab-card seab-card--wide" role="dialog" aria-modal="true" aria-labelledby="seab-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="seab-goals">Goals</h2>
        <ul className="seab-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'seab-goals__done' : undefined}>
                <span className="seab-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="seab-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="seab-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="seab-goals__count">{have}/{g.goal}</span>
                <button type="button" className="seab-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="seab-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="seab-row">
          <button type="button" className="seab-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="seab-btn seab-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
