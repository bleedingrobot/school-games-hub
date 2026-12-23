/** Cuttle Cove's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { LoadReply } from '../../duo/backend';
import { speak } from '../../speech';
import { RANKS } from '../../../shared/cuttle/config';
import { HOW_TO_PLAY, powerSay, VOICE_FOLDER } from './words';

type Tallies = LoadReply['tallies'];

/** The same goals as the migration (…_cuttle.sql: achievements and the trophy). Only the server's own counts, never this device's. */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number }[] = [
  { emoji: '🎴', name: 'First Deal', how: 'Finish your first match.', have: (t) => t.finishes, goal: 1 },
  { emoji: '🤝', name: 'Table for Two', how: 'Finish a match with a friend.', have: (t) => t.friends, goal: 1 },
  { emoji: '🦪', name: 'Pearl Diver', how: 'Get 30 pearl questions right.', have: (t) => t.won.pearls ?? 0, goal: 30 },
  { emoji: '🫧', name: 'Deep Breath', how: 'Win back 5 breaths of air on the Deep Dive.', have: (t) => t.won.air ?? 0, goal: 5 },
  { emoji: '💥', name: 'Super Scuttler', how: 'Scuttle 15 cards in matches with friends.', have: (t) => t.sums.scuttled ?? 0, goal: 15 },
  { emoji: '🏅', name: 'Friendly Shark', how: 'Win 5 matches with friends.', have: (t) => t.friendWins, goal: 5 },
  { emoji: '🐚', name: 'Card Collector', how: 'Finish 25 matches.', have: (t) => t.finishes, goal: 25 },
  { emoji: '📅', name: 'High Tide', how: 'Finish a match on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '👑', name: 'Ruler of the Cove', how: 'Finish 80 matches.', have: (t) => t.finishes, goal: 80 },
  { emoji: '🏆', name: 'Golden Cuttlefish', how: 'Finish a match on 20 different days.', have: (t) => t.finishDays, goal: 20 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: Tallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="cuttle-cover" onClick={onClose}>
      <section className="cuttle-panelcard cuttle-panelcard--wide" role="dialog" aria-modal="true" aria-labelledby="cuttle-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="cuttle-goals">Goals</h2>
        <ul className="cuttle-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'cuttle-goals__done' : undefined}>
                <span className="cuttle-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="cuttle-goals__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="cuttle-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="cuttle-goals__count">{have}/{g.goal}</span>
                <button type="button" className="cuttle-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="cuttle-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <h2>The cards</h2>
        <ul className="cuttle-how">{RANKS.map((r, i) => <li key={r.id}>{r.emoji} {powerSay(i)}</li>)}</ul>
        <div className="cuttle-row">
          <button type="button" className="cuttle-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="cuttle-btn cuttle-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
