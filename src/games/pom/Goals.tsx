/**
 * Pom Patrol's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/pom/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222212300_pom.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🐾', name: 'First Watch', how: 'Finish your first patrol.', measure: 'finishes', goal: 1 },
  { emoji: '⭐', name: 'Golden Paws', how: 'Win 3 gold stars.', measure: 'star', goal: 3 },
  { emoji: '🌕', name: 'Big Howler', how: 'Win the Big Howl 5 times.', measure: 'power', goal: 5 },
  { emoji: '❤️', name: 'Den Saver', how: 'Save the den with a right answer.', measure: 'rescue', goal: 1 },
  { emoji: '🦴', name: 'Bone Finder', how: 'Win bonus bones 10 times.', measure: 'treat', goal: 10 },
  { emoji: '🎩', name: 'Best Dressed', how: 'Win 3 new hats or scarves.', measure: 'unlock', goal: 3 },
  { emoji: '🐕', name: 'Good Dogs', how: 'Finish 25 patrols.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Den Days', how: 'Finish a patrol on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🌟', name: 'Top Den Ranger', how: 'Win all 20 gold stars.', measure: 'star', goal: 20 },
  { emoji: '👑', name: 'Full Dressing-up Box', how: 'Win all 13 new hats and scarves.', measure: 'unlock', goal: 13 },
  { emoji: '🏆', name: 'Golden Paw Trophy', how: 'Finish a patrol on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="pmp-cover pmp-cover--soft" onClick={onClose}>
      <div className="pmp-card pmp-goals" role="dialog" aria-modal="true" aria-labelledby="pmp-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="pmp-goals-title">Goals</h2>
        <p className="pmp-goals__sub">Things to do in Pom Patrol. The Big Howl, bonus bones, saving the den, a gold star, each new outfit and each training upgrade need one maths answer.</p>
        <ul className="pmp-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`pmp-goal${done ? ' pmp-goal--done' : ''}${g.trophy ? ' pmp-goal--trophy' : ''}`}>
                <span className="pmp-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="pmp-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="pmp-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="pmp-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="pmp-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="pmp-card__btns">
          <button type="button" className="pmp-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="pmp-hbtn pmp-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
