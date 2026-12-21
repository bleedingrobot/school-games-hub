/**
 * Clay Brigade's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from). 
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/clay/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (supabase/migrations/*_clay.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🪖', name: 'First Set', how: 'Finish your first maths set (answer 5 maths questions).', measure: 'visits', goal: 1 },
  { emoji: '🎁', name: 'Supplies!', how: 'Win 5 supply drops.', measure: 'supply', goal: 5 },
  { emoji: '💪', name: 'Back On Your Feet', how: 'Get back up with a second chance.', measure: 'rescue', goal: 1 },
  { emoji: '🚀', name: 'Strike Team', how: 'Win 2 new strikes.', measure: 'strike', goal: 2 },
  { emoji: '🪙', name: 'Coin Doubler', how: 'Double your coins 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '📅', name: 'Ten Day March', how: 'Finish a maths set on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '💥', name: 'All The Strikes', how: 'Win all 5 new strikes.', measure: 'strike', goal: 5 },
  { emoji: '📦', name: 'Supply Chief', how: 'Win 25 supply drops.', measure: 'supply', goal: 25 },
  { emoji: '🎖️', name: 'Clay General', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Clay Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

/** Focus on the Close button without scrolling the card down to it: it opens at the top. */
const focusCalmly = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true });

export function Goals({ load, onClose, onGuide }: { load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="clb-cover clb-cover--soft" onClick={onClose}>
      <div className="clb-card clb-goals" role="dialog" aria-modal="true" aria-labelledby="clb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="clb-goals-title">Goals</h2>
        <p className="clb-goals__sub">Things to do in Clay Brigade. Supply drops, second chances, double coins and new strikes each need one maths answer.</p>
        <ul className="clb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`clb-goal${done ? ' clb-goal--done' : ''}${g.trophy ? ' clb-goal--trophy' : ''}`}>
                <span className="clb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="clb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="clb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="clb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="clb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="clb-card__btns">
          <button type="button" className="clb-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="clb-hbtn clb-hbtn--main" onClick={onClose} ref={focusCalmly}>Close</button>
        </div>
      </div>
    </div>
  );
}
