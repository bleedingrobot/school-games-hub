/**
 * Little Lines' Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/lines/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261220184233_lines.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🚂', name: 'First Train', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🪙', name: 'Grant Getter', how: 'Answer right to win a railway grant.', measure: 'grant', goal: 1 },
  { emoji: '✂️', name: 'Ribbon Cutter', how: 'Cut the ribbon on 2 new kinds of building.', measure: 'ribbon', goal: 2 },
  { emoji: '🎉', name: 'Double Up', how: 'Double 2 milestone grants.', measure: 'bonus', goal: 2 },
  { emoji: '💰', name: 'Well Funded', how: 'Win 10 railway grants.', measure: 'grant', goal: 10 },
  { emoji: '🏛️', name: 'Grand Opening', how: 'Cut the ribbon on 5 new kinds of building.', measure: 'ribbon', goal: 5 },
  { emoji: '🎓', name: 'Railway Scholar', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '📅', name: 'Timetable Days', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🏆', name: 'Golden Locomotive Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ll-cover ll-cover--soft" onClick={onClose}>
      <div className="ll-card ll-goals" role="dialog" aria-modal="true" aria-labelledby="ll-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ll-goals-title">Goals</h2>
        <p className="ll-goals__sub">Things to do in Little Lines. Railway grants, doubled milestone grants and ribbons each need one maths answer.</p>
        <ul className="ll-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ll-goal${done ? ' ll-goal--done' : ''}${g.trophy ? ' ll-goal--trophy' : ''}`}>
                <span className="ll-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ll-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ll-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ll-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ll-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="ll-card__btns">
          <button type="button" className="ll-hbtn ll-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
