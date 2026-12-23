/**
 * Fold's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/fold/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the rooms finished (the highest one). */
export type GoalTallies = Tallies & { rooms: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261223221224_fold.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '📄', name: 'First Crease', how: 'Finish your first room.', measure: 'rooms', goal: 1 },
  { emoji: '🦘', name: 'Spring Paws', how: 'Win Big Hop 5 times.', measure: 'hop', goal: 5 },
  { emoji: '🖋️', name: 'Fresh Ink', how: 'Refill your ink in a Paper Chase.', measure: 'ink', goal: 1 },
  { emoji: '📎', name: 'Clip Collector', how: 'Double your paperclips 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '📖', name: 'Page Turner', how: 'Finish 12 rooms, the whole Maths Book and Comic.', measure: 'rooms', goal: 12 },
  { emoji: '💡', name: 'Bright Ideas', how: 'Win 10 hints.', measure: 'hint', goal: 10 },
  { emoji: '🦊', name: 'Paper Zoo', how: 'Win all 6 origami friends.', measure: 'friend', goal: 6 },
  { emoji: '📅', name: 'Ten Days of Folding', how: 'Finish a room on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Clip Champion', how: 'Double your paperclips 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '🚪', name: 'Fold Master', how: 'Finish all 36 rooms.', measure: 'rooms', goal: 36 },
  { emoji: '🏆', name: 'Origami Fox Trophy', how: 'Finish all 36 rooms in Fold.', measure: 'rooms', goal: 36, trophy: true },
];

/** Focus the button without scrolling the card down to it. */
const focusStill = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ load, onClose, onGuide }: { load: () => Promise<GoalTallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<GoalTallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="fld-cover fld-cover--soft" onClick={onClose}>
      <div className="fld-card fld-goals" role="dialog" aria-modal="true" aria-labelledby="fld-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="fld-goals-title">Goals</h2>
        <p className="fld-goals__sub">Things to do in Fold. A hint, Big Hop, filling your ink again, new origami friends and double paperclips each need one maths answer.</p>
        <ul className="fld-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`fld-goal${done ? ' fld-goal--done' : ''}${g.trophy ? ' fld-goal--trophy' : ''}`}>
                <span className="fld-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="fld-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="fld-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="fld-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="fld-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="fld-card__btns">
          <button type="button" className="fld-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="fld-hbtn fld-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
