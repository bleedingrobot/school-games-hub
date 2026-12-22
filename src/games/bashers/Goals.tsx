/**
 * The Sky Bashers Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useRef, useState } from 'react';
import type { Tallies } from '../../../shared/bashers/server';
import type { Best } from './progress';
import { speak } from '../../speech';
import { CREDIT, HOW_TO_PLAY, VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migration (20261222140713_bashers.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🥊', name: 'First Set', how: 'Finish your first maths set (5 maths moments).', measure: 'visits', goal: 1 },
  { emoji: '⚡', name: 'Super Basher', how: 'Win Super power 5 times.', measure: 'power', goal: 5 },
  { emoji: '💖', name: 'Comeback Kid', how: 'Win a comeback.', measure: 'heal', goal: 1 },
  { emoji: '🦸', name: 'Hero Squad', how: 'Unlock 3 heroes.', measure: 'hero', goal: 3 },
  { emoji: '💰', name: 'Coin Doubler', how: 'Double your coins 10 times.', measure: 'bonus', goal: 10 },
  { emoji: '🌈', name: 'Bash Days', how: 'Play on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🐧', name: 'Full Team', how: 'Unlock all 6 locked heroes.', measure: 'hero', goal: 6 },
  { emoji: '🚀', name: 'Super Star Basher', how: 'Win Super power 25 times.', measure: 'power', goal: 25 },
  { emoji: '👑', name: 'Sky Champion', how: 'Finish 25 maths sets.', measure: 'visits', goal: 25 },
  { emoji: '🏆', name: 'Golden Basher Trophy', how: 'Finish a maths set on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

export function Goals({ load, best, stars, onClose, onGuide }: { best: Best; stars: number; load: () => Promise<Tallies | null>; onClose: () => void; onGuide: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  // The card itself takes the focus, so it opens at the top and Escape or Tab work from there.
  useEffect(() => card.current?.focus(), []);
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="skb-cover skb-cover--soft" onClick={onClose}>
      <div ref={card} tabIndex={-1} className="skb-card skb-goals" role="dialog" aria-modal="true" aria-labelledby="skb-goals-title" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
        <h2 id="skb-goals-title">Goals</h2>
        <p className="skb-goals__sub">Things to do in Sky Bashers. Super power, a comeback, double coins and a new hero each need one maths answer.</p>
        <p className="skb-goals__best"><b>My bests:</b> 🥊 most knock-outs in a fight: {best.kos} · 🔥 longest winning streak: {best.streak} · ⏱️ fastest Big Baa win: {best.boss ? `${best.boss} seconds` : 'not yet'} · ⭐ stars: {stars}</p>
        <ul className="skb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`skb-goal${done ? ' skb-goal--done' : ''}${g.trophy ? ' skb-goal--trophy' : ''}`}>
                <span className="skb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="skb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="skb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="skb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="skb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <p className="skb-goals__sub">{CREDIT}</p>
        <div className="skb-card__btns">
          <button type="button" className="skb-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="skb-hbtn skb-hbtn--main" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
