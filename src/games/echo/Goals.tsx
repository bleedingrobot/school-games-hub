/**
 * Echo Cave's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/echo/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the caves finished (the highest one). */
export type GoalTallies = Tallies & { caves: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261223204152_echo.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🦇', name: 'First Flutter', how: 'Finish your first cave.', measure: 'caves', goal: 1 },
  { emoji: '🫐', name: 'Berry Bright', how: 'Win 5 Glow Berries.', measure: 'glow', goal: 5 },
  { emoji: '🌕', name: 'Moon Catcher', how: 'Bring back the moon in a Moon Run.', measure: 'moon', goal: 1 },
  { emoji: '✨', name: 'Firefly Catcher', how: 'Double your fireflies 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '👣', name: 'Cave Scout', how: 'Finish 12 caves, all the Cosy and Drippy ones.', measure: 'caves', goal: 12 },
  { emoji: '🐾', name: 'Trail Finder', how: 'Win 10 firefly trails.', measure: 'hint', goal: 10 },
  { emoji: '🎉', name: 'Bat Party', how: 'Win all 6 bat friends.', measure: 'friend', goal: 6 },
  { emoji: '📅', name: 'Ten Day Explorer', how: 'Finish a cave on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Firefly Master', how: 'Double your fireflies 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '💎', name: 'Cave Master', how: 'Finish all 36 caves.', measure: 'caves', goal: 36 },
  { emoji: '🏆', name: 'Golden Bat Trophy', how: 'Finish all 36 caves in Echo Cave.', measure: 'caves', goal: 36, trophy: true },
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
    <div className="ecc-cover ecc-cover--soft" onClick={onClose}>
      <div className="ecc-card ecc-goals" role="dialog" aria-modal="true" aria-labelledby="ecc-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ecc-goals-title">Goals</h2>
        <p className="ecc-goals__sub">Things to do in Echo Cave. A firefly trail, a Glow Berry, bringing back the moon, new bat friends and double fireflies each need one maths answer.</p>
        <ul className="ecc-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ecc-goal${done ? ' ecc-goal--done' : ''}${g.trophy ? ' ecc-goal--trophy' : ''}`}>
                <span className="ecc-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ecc-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ecc-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ecc-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ecc-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="ecc-card__btns">
          <button type="button" className="ecc-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ecc-hbtn ecc-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
