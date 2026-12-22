/**
 * Ember Rescue's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/ember/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the missions finished (the highest one). */
export type GoalTallies = Tallies & { missions: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222204906_ember.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚁', name: 'First Flight', how: 'Finish your first mission.', measure: 'missions', goal: 1 },
  { emoji: '🦸', name: 'Hero Time', how: 'Win Hero Time 5 times.', measure: 'boost', goal: 5 },
  { emoji: '🛠️', name: 'Back Up Again', how: 'Get back in the air after a crash.', measure: 'revive', goal: 1 },
  { emoji: '🪙', name: 'Coin Catcher', how: 'Double your coins 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '🔥', name: 'Blaze Beater', how: 'Finish 8 missions, up to the Big Blaze.', measure: 'missions', goal: 8 },
  { emoji: '⛽', name: 'Fill Her Up', how: 'Win a full tank 10 times.', measure: 'fuel', goal: 10 },
  { emoji: '🏠', name: 'Full Hangar', how: 'Win all 5 new helicopters.', measure: 'heli', goal: 5 },
  { emoji: '📅', name: 'On Call', how: 'Finish a mission on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '💰', name: 'Treasure Pilot', how: 'Double your coins 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '🌋', name: 'Chief Pilot', how: 'Finish all 20 missions.', measure: 'missions', goal: 20 },
  { emoji: '🏆', name: 'Golden Rotor Trophy', how: 'Finish all 20 missions in Ember Rescue.', measure: 'missions', goal: 20, trophy: true },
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
    <div className="emb-cover emb-cover--soft" onClick={onClose}>
      <div className="emb-card emb-goals" role="dialog" aria-modal="true" aria-labelledby="emb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="emb-goals-title">Goals</h2>
        <p className="emb-goals__sub">Things to do in Ember Rescue. Hero Time, a full tank, getting back in the air, double coins and new helicopters each need one maths answer.</p>
        <ul className="emb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`emb-goal${done ? ' emb-goal--done' : ''}${g.trophy ? ' emb-goal--trophy' : ''}`}>
                <span className="emb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="emb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="emb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="emb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="emb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="emb-card__btns">
          <button type="button" className="emb-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="emb-hbtn emb-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
