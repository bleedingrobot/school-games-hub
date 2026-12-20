/**
 * Moon Touchdown's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/moon/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220212638_moon.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚀', name: 'First Mission', how: 'Finish your first mission (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⛽', name: 'Topped Up', how: 'Win extra fuel 5 times before take-off.', measure: 'fuel', goal: 5 },
  { emoji: '🛟', name: 'Saved in Space', how: 'Win emergency fuel when your tank runs dry.', measure: 'rescue', goal: 1 },
  { emoji: '🎨', name: 'Spray Painter', how: 'Unlock 3 lander paints.', measure: 'paint', goal: 3 },
  { emoji: '🛢️', name: 'Fuel Master', how: 'Win extra fuel 25 times.', measure: 'fuel', goal: 25 },
  { emoji: '🌙', name: 'Moon Days', how: 'Fly on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🌈', name: 'Full Colour Fleet', how: 'Unlock all 6 lander paints.', measure: 'paint', goal: 6 },
  { emoji: '🧑‍🚀', name: 'Moon Commander', how: 'Finish 25 missions.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Lander Trophy', how: 'Finish a mission on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mn-cover mn-cover--soft" onClick={onClose}>
      <div className="mn-card mn-goals" role="dialog" aria-modal="true" aria-labelledby="mn-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mn-goals-title">Goals</h2>
        <p className="mn-goals__sub">Things to do in Moon Touchdown. Extra fuel, emergency fuel and new lander paint each need one maths answer.</p>
        <ul className="mn-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mn-goal${done ? ' mn-goal--done' : ''}${g.trophy ? ' mn-goal--trophy' : ''}`}>
                <span className="mn-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mn-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mn-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mn-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mn-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="mn-card__btns">
          <button type="button" className="mn-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="mn-hbtn mn-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
