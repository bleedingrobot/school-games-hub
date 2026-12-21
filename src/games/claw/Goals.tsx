/**
 * The Claw Machine's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress
 * comes from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import { TOYS } from '../../../shared/claw/config';
import type { Tallies } from '../../../shared/claw/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

const kinds = (t: Tallies) => TOYS.filter((toy) => (t.album[toy.key] ?? 0) > 0).length;
const rare = (t: Tallies) => TOYS.filter((toy) => toy.rarity !== 'common').reduce((n, toy) => n + (t.album[toy.key] ?? 0), 0);

/** The same goals as the migration (20261221210130_claw.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number; trophy?: boolean }[] = [
  { emoji: '🧸', name: 'First Prize', how: 'Win your first toy from the claw machine.', have: (t) => t.catches, goal: 1 },
  { emoji: '💎', name: 'Rare Find', how: 'Win a rare toy: a penguin, a pūkeko, a kea or the golden kākāpō.', have: rare, goal: 1 },
  { emoji: '💪', name: 'Iron Grip', how: 'Win 10 Super grips with right answers.', have: (t) => t.grip, goal: 10 },
  { emoji: '✨', name: 'Star Doubler', how: 'Double the stars for 10 toys.', have: (t) => t.double, goal: 10 },
  { emoji: '🎁', name: 'Prize Collector', how: 'Win 25 toys.', have: (t) => t.catches, goal: 25 },
  { emoji: '🌟', name: 'Golden Kākāpō', how: 'Win the very rare golden kākāpō.', have: (t) => t.album.kakapo ?? 0, goal: 1 },
  { emoji: '📔', name: 'Full Album', how: 'Win one of every toy in the machine.', have: kinds, goal: TOYS.length },
  { emoji: '🏅', name: 'Claw Champion', how: 'Win 100 toys.', have: (t) => t.catches, goal: 100 },
  { emoji: '🪙', name: 'Coin Collector', how: 'Finish 25 coin crates.', have: (t) => t.visits, goal: 25 },
  { emoji: '📅', name: 'Arcade Regular', how: 'Finish a coin crate on 10 different days.', have: (t) => t.days, goal: 10 },
  { emoji: '🏆', name: 'Golden Claw (trophy)', how: 'Finish a coin crate on 20 different days.', have: (t) => t.days, goal: 20, trophy: true },
];

export function Goals({ load, onClose }: { load: () => Promise<Tallies | null>; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="clg-cover clg-cover--soft" onClick={onClose}>
      <div className="clg-card clg-goals" role="dialog" aria-modal="true" aria-labelledby="clg-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="clg-goals-title">Goals</h2>
        <p className="clg-goals__sub">Things to do in the Claw Machine. Coin top-ups, Super grips and double stars each need one maths answer.</p>
        <ul className="clg-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, g.have(tallies)) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`clg-goal${done ? ' clg-goal--done' : ''}${g.trophy ? ' clg-goal--trophy' : ''}`}>
                <span className="clg-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="clg-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="clg-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="clg-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="clg-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <div className="clg-card__btns">
          <button type="button" className="clg-hbtn clg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
