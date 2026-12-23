/**
 * Tiny Weather's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/weather/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the forecasts finished (the highest one). */
export type GoalTallies = Tallies & { forecasts: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261223205638_weather.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🌤️', name: 'First Forecast', how: 'Finish your first forecast.', measure: 'forecasts', goal: 1 },
  { emoji: '🌈', name: 'Rainbow Maker', how: 'Win 5 rainbows.', measure: 'rainbow', goal: 5 },
  { emoji: '🚪', name: 'Come Back Out!', how: 'Bring everybody back outside.', measure: 'again', goal: 1 },
  { emoji: '✨', name: 'Sunbeam Catcher', how: 'Double your sunbeams 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '🚜', name: 'Farm Friend', how: 'Finish 12 forecasts, all of Seaside Village and Buttercup Farm.', measure: 'forecasts', goal: 12 },
  { emoji: '💧', name: 'Thirsty Work', how: 'Win 10 big drinks.', measure: 'drink', goal: 10 },
  { emoji: '☁️', name: 'Sky Full of Friends', how: 'Win all 6 cloud friends.', measure: 'friend', goal: 6 },
  { emoji: '📅', name: 'Ten Fine Days', how: 'Finish a forecast on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Sunbeam Master', how: 'Double your sunbeams 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '🌍', name: 'Weather Wizard', how: 'Finish all 36 forecasts.', measure: 'forecasts', goal: 36 },
  { emoji: '🏆', name: 'Golden Cloud Trophy', how: 'Finish all 36 forecasts in Tiny Weather.', measure: 'forecasts', goal: 36, trophy: true },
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
    <div className="wth-cover wth-cover--soft" onClick={onClose}>
      <div className="wth-card wth-goals" role="dialog" aria-modal="true" aria-labelledby="wth-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="wth-goals-title">Goals</h2>
        <p className="wth-goals__sub">Things to do in Tiny Weather. A big drink, a rainbow, one more chance, new clouds and double sunbeams each need one maths answer.</p>
        <ul className="wth-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`wth-goal${done ? ' wth-goal--done' : ''}${g.trophy ? ' wth-goal--trophy' : ''}`}>
                <span className="wth-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="wth-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="wth-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="wth-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="wth-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="wth-card__btns">
          <button type="button" className="wth-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="wth-hbtn wth-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
