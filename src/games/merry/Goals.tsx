/**
 * Merry’s Big Escape's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/merry/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220162150_merry.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐾', name: 'First Walkies', how: 'Finish your first maths walk (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '⭐', name: 'Double Treat', how: 'Win Double stars! after a big win.', measure: 'bonus', goal: 1 },
  { emoji: '🚐', name: 'Talked Round', how: 'When Doug the dog warden catches you, answer right to talk him round.', measure: 'escape', goal: 1 },
  { emoji: '🍪', name: 'Treat Tin', how: 'Win 10 Treat tins.', measure: 'tin', goal: 10 },
  { emoji: '🌟', name: 'Star Pup', how: 'Win Double stars! 25 times.', measure: 'bonus', goal: 25 },
  { emoji: '😇', name: 'Smooth Talker', how: 'Talk Doug round 10 times.', measure: 'escape', goal: 10 },
  { emoji: '🦴', name: 'Good Dog', how: 'Finish 25 maths walks.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Daily Walkies', how: 'Finish a maths walk on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Bone Trophy', how: 'Finish a maths walk on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="mb-cover mb-cover--soft" onClick={onClose}>
      <div className="mb-card mb-goals" role="dialog" aria-modal="true" aria-labelledby="mb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="mb-goals-title">Goals</h2>
        <p className="mb-goals__sub">Things to do in Merry’s Big Escape. Double stars!, talking Doug round and the Treat tin each need one maths answer.</p>
        <ul className="mb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`mb-goal${done ? ' mb-goal--done' : ''}${g.trophy ? ' mb-goal--trophy' : ''}`}>
                <span className="mb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="mb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="mb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="mb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="mb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="mb-card__btns">
          <button type="button" className="mb-hbtn mb-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
