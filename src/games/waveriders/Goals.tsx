/**
 * Wave Riders's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/waveriders/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222200640_waveriders.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Wave', how: 'Finish your first race.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Gold Diver', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '⚡', name: 'Super Splash', how: 'Win a Super Boost 5 times.', measure: 'power', goal: 5 },
  { emoji: '🐬', name: 'Dolphin Friend', how: 'Win a dolphin tow with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🚤', name: 'New Boat', how: 'Win 3 new boats or outfits.', measure: 'unlock', goal: 3 },
  { emoji: '🌊', name: 'Sea Legs', how: 'Finish 25 races.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Beach Days', how: 'Finish a race on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Star of the Sea', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '⚓', name: 'Full Harbour', how: 'Win all 17 new boats and outfits.', measure: 'unlock', goal: 17 },
  { emoji: '🏆', name: 'Wave Cup Trophy', how: 'Finish a race on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="wvr-cover wvr-cover--soft" onClick={onClose}>
      <div className="wvr-card wvr-goals" role="dialog" aria-modal="true" aria-labelledby="wvr-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="wvr-goals-title">Goals</h2>
        <p className="wvr-goals__sub">Things to do in Wave Riders. A Super Boost, a dolphin tow, a gold star, each upgrade and each new boat or outfit need one maths answer.</p>
        <ul className="wvr-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`wvr-goal${done ? ' wvr-goal--done' : ''}${g.trophy ? ' wvr-goal--trophy' : ''}`}>
                <span className="wvr-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="wvr-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="wvr-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="wvr-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="wvr-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="wvr-card__btns">
          <button type="button" className="wvr-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="wvr-hbtn wvr-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
