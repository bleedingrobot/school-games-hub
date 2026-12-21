/**
 * Magic Star Adventure's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/magicstar/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222062313_magicstar.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🌟', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⭐', name: 'Star Power', how: 'Win Star power 5 times.', measure: 'power', goal: 5 },
  { emoji: '💖', name: 'Extra Heart', how: 'Win an extra heart.', measure: 'heal', goal: 1 },
  { emoji: '🐰', name: 'New Friends', how: 'Unlock 3 heroes.', measure: 'hero', goal: 3 },
  { emoji: '✨', name: 'Bonus Star', how: 'Win 10 level bonuses.', measure: 'bonus', goal: 10 },
  { emoji: '🌈', name: 'Star Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🦊', name: 'Hero Team', how: 'Unlock all 7 heroes.', measure: 'hero', goal: 7 },
  { emoji: '🚀', name: 'Superstar', how: 'Win Star power 25 times.', measure: 'power', goal: 25 },
  { emoji: '👑', name: 'Star Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Star Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ms-cover ms-cover--soft" onClick={onClose}>
      <div className="ms-card ms-goals" role="dialog" aria-modal="true" aria-labelledby="ms-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ms-goals-title">Goals</h2>
        <p className="ms-goals__sub">Things to do in Magic Star Adventure. Star power, an extra heart, a level bonus and a new hero each need one maths answer.</p>
        <ul className="ms-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ms-goal${done ? ' ms-goal--done' : ''}${g.trophy ? ' ms-goal--trophy' : ''}`}>
                <span className="ms-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ms-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ms-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ms-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ms-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="ms-card__btns">
          <button type="button" className="ms-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="ms-hbtn ms-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
