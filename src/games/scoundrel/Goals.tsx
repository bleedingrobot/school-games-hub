/** Dungeon Scoundrel's Goals list: every achievement and the trophy, how far along the pupil is, and How to play. */
import type { Tallies } from '../../../shared/scoundrel/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the highest floor cleared. */
export type GoalTallies = Tallies & { level: number };

/** The same goals as the migration (…_scoundrel.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: GoalTallies) => number; goal: number }[] = [
  { emoji: '🧀', name: 'First Loot', how: 'Clear your first floor.', have: (t) => t.level, goal: 1 },
  { emoji: '🗝️', name: 'Lock Picker', how: 'Pick the lock on 5 chests.', have: (t) => t.chest, goal: 5 },
  { emoji: '💖', name: 'Up Again', how: 'Get a second wind.', have: (t) => t.revive, goal: 1 },
  { emoji: '🍄', name: 'Toadstool Tamer', how: 'Clear floor 8, past Old Toadstool.', have: (t) => t.level, goal: 8 },
  { emoji: '🎭', name: 'The Whole Gang', how: 'Win all 5 new heroes.', have: (t) => t.hero, goal: 5 },
  { emoji: '🕳️', name: 'Deep Down', how: 'Reach 25 rooms in the Deep.', have: (t) => t.deep, goal: 25 },
  { emoji: '🍀', name: 'Charming', how: 'Finish trips with 20 different charms.', have: (t) => t.charms.length, goal: 20 },
  { emoji: '📅', name: 'Ten Sneaky Days', how: 'Finish a trip on 10 different days.', have: (t) => t.finishDays, goal: 10 },
  { emoji: '💰', name: 'Loot Mountain', how: 'Double your loot 30 times.', have: (t) => t.bonus, goal: 30 },
  { emoji: '🐉', name: 'Goodbye, Goldwing', how: 'Clear all 24 floors.', have: (t) => t.level, goal: 24 },
  { emoji: '🏆', name: 'Scoundrel’s Crown Trophy', how: 'Clear all 24 floors in Dungeon Scoundrel.', have: (t) => t.level, goal: 24 },
];

/** The button the keyboard starts on, without scrolling a long card down to it. */
export const calmFocus = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ tallies, onClose, onGuide }: { tallies: GoalTallies; onClose: () => void; onGuide: () => void }) {
  return (
    <div className="scn-cover" onClick={onClose}>
      <section className="scn-panel scn-panel--wide" role="dialog" aria-modal="true" aria-labelledby="scn-goals" onClick={(e) => e.stopPropagation()}>
        <h2 id="scn-goals">Goals</h2>
        <ul className="scn-goals">
          {GOALS.map((g) => {
            const have = Math.min(g.goal, g.have(tallies));
            return (
              <li key={g.name} className={have >= g.goal ? 'scn-goals__done' : undefined}>
                <span className="scn-goals__emoji" aria-hidden="true">{have >= g.goal ? '✅' : g.emoji}</span>
                <span className="scn-goals__words"><b>{g.name}</b><span>{g.how}</span><span className="scn-bar" aria-hidden="true"><i style={{ width: `${(have / g.goal) * 100}%` }} /></span></span>
                <span className="scn-goals__count">{have}/{g.goal}</span>
                <button type="button" className="scn-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul className="scn-how">{HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}</ul>
        <div className="scn-btns">
          <button type="button" className="scn-btn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="scn-btn scn-btn--main" onClick={onClose} ref={calmFocus}>Close</button>
        </div>
      </section>
    </div>
  );
}
