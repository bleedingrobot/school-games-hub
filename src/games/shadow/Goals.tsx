/**
 * Shadow Shift's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/shadow/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the rooms finished (the highest one). */
export type GoalTallies = Tallies & { rooms: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261223185518_shadow.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '💡', name: 'Lamp Lighter', how: 'Finish your first room.', measure: 'rooms', goal: 1 },
  { emoji: '🌙', name: 'Moon Boots', how: 'Win Moon Jump 5 times.', measure: 'moon', goal: 5 },
  { emoji: '🕯️', name: 'Second Spark', how: 'Light your candle again in a Candle Run.', measure: 'candle', goal: 1 },
  { emoji: '✨', name: 'Moonbeam Catcher', how: 'Double your moonbeams 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '👣', name: 'Night Walker', how: 'Finish 12 rooms, the whole Bedroom and Bathroom.', measure: 'rooms', goal: 12 },
  { emoji: '🔦', name: 'Bright Ideas', how: 'Win 10 hints.', measure: 'hint', goal: 10 },
  { emoji: '🎎', name: 'Paper Party', how: 'Win all 6 paper friends.', measure: 'friend', goal: 6 },
  { emoji: '📅', name: 'Ten Nights', how: 'Finish a room on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Moonbeam Master', how: 'Double your moonbeams 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '🚪', name: 'Shadow Master', how: 'Finish all 36 rooms.', measure: 'rooms', goal: 36 },
  { emoji: '🏆', name: 'Golden Lamp Trophy', how: 'Finish all 36 rooms in Shadow Shift.', measure: 'rooms', goal: 36, trophy: true },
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
    <div className="shd-cover shd-cover--soft" onClick={onClose}>
      <div className="shd-card shd-goals" role="dialog" aria-modal="true" aria-labelledby="shd-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="shd-goals-title">Goals</h2>
        <p className="shd-goals__sub">Things to do in Shadow Shift. A hint, Moon Jump, lighting your candle again, new paper friends and double moonbeams each need one maths answer.</p>
        <ul className="shd-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`shd-goal${done ? ' shd-goal--done' : ''}${g.trophy ? ' shd-goal--trophy' : ''}`}>
                <span className="shd-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="shd-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="shd-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="shd-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="shd-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="shd-card__btns">
          <button type="button" className="shd-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="shd-hbtn shd-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
