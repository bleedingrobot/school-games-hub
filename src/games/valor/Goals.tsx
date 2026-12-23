/**
 * Valor Party's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/valor/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222210826_valor.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏁', name: 'First Quest', how: 'Finish your first boss battle.', measure: 'finishes', goal: 1 },
  { emoji: '⚡', name: 'Full Power', how: 'Win full power 5 times.', measure: 'power', goal: 5 },
  { emoji: '💚', name: 'Team Medic', how: 'Win a team heal 3 times.', measure: 'heal', goal: 3 },
  { emoji: '🌈', name: 'Everybody Up', how: 'Get your team back up with a right answer.', measure: 'revive', goal: 1 },
  { emoji: '🤝', name: 'New Friends', how: 'Win 3 new heroes.', measure: 'hero', goal: 3 },
  { emoji: '🎁', name: 'Treasure Time', how: 'Open 10 golden chests.', measure: 'bonus', goal: 10 },
  { emoji: '🐉', name: 'Boss Buster', how: 'Finish 25 boss battles.', measure: 'finishes', goal: 25 },
  { emoji: '📅', name: 'Hero Days', how: 'Finish a battle on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '👑', name: 'Everyone Is Here', how: 'Win all 15 new heroes.', measure: 'hero', goal: 15 },
  { emoji: '🏅', name: 'Boss Legend', how: 'Finish 100 boss battles.', measure: 'finishes', goal: 100 },
  { emoji: '🏆', name: 'Champion’s Shield', how: 'Finish a battle on 20 different days.', measure: 'finishDays', goal: 20, trophy: true },
];

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="vlr-cover vlr-cover--soft" onClick={onClose}>
      <div className="vlr-card vlr-goals" role="dialog" aria-modal="true" aria-labelledby="vlr-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="vlr-goals-title">Goals</h2>
        <p className="vlr-goals__sub">Things to do in Valor Party. Full power, a team heal, getting back up, a golden chest, each new hero and each upgrade need one maths answer.</p>
        <ul className="vlr-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`vlr-goal${done ? ' vlr-goal--done' : ''}${g.trophy ? ' vlr-goal--trophy' : ''}`}>
                <span className="vlr-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="vlr-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="vlr-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="vlr-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="vlr-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="vlr-card__btns">
          <button type="button" className="vlr-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="vlr-hbtn vlr-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
