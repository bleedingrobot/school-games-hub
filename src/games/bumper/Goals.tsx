/**
 * Bumper Car Battle's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/bumper/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the battles won (the highest one). */
export type GoalTallies = Tallies & { battles: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222205750_bumper.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚗', name: 'First Splash', how: 'Win your first battle.', measure: 'battles', goal: 1 },
  { emoji: '💥', name: 'Super Bumper', how: 'Win Super Bumper 5 times.', measure: 'super', goal: 5 },
  { emoji: '🛟', name: 'Back in the Race', how: 'Get back on the rink with a rubber ring.', measure: 'rescue', goal: 1 },
  { emoji: '🎁', name: 'Lucky Dip', how: 'Win 5 lucky starts.', measure: 'lucky', goal: 5 },
  { emoji: '🦆', name: 'Duck Pond Champion', how: 'Win 4 battles and beat Duchess Quack.', measure: 'battles', goal: 4 },
  { emoji: '🌋', name: 'Halfway Round', how: 'Win 16 battles.', measure: 'battles', goal: 16 },
  { emoji: '🏎️', name: 'Full Grid', how: 'Unlock all 9 new drivers.', measure: 'car', goal: 9 },
  { emoji: '📅', name: 'Ten Day Driver', how: 'Win a battle on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🪙', name: 'Coin Doubler', how: 'Double your coins 30 times.', measure: 'prize', goal: 30 },
  { emoji: '👑', name: 'Bumper Champion', how: 'Win all 32 battles and beat King Bump.', measure: 'battles', goal: 32 },
  { emoji: '🏆', name: 'Golden Bumper Trophy', how: 'Win all 32 battles in Bumper Car Battle.', measure: 'battles', goal: 32, trophy: true },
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
    <div className="bmp-cover bmp-cover--soft" onClick={onClose}>
      <div className="bmp-card bmp-goals" role="dialog" aria-modal="true" aria-labelledby="bmp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="bmp-goals-title">Goals</h2>
        <p className="bmp-goals__sub">Things to do in Bumper Car Battle. Super Bumper, rubber rings, lucky starts, double coins and new drivers each need one maths answer.</p>
        <ul className="bmp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`bmp-goal${done ? ' bmp-goal--done' : ''}${g.trophy ? ' bmp-goal--trophy' : ''}`}>
                <span className="bmp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="bmp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="bmp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="bmp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="bmp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="bmp-card__btns">
          <button type="button" className="bmp-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="bmp-hbtn bmp-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
