/**
 * The Claw Machine's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress
 * comes from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import { MACHINES, TOYS, everydayKinds } from '../../../shared/claw/config';
import type { Tallies } from '../../../shared/claw/server';
import { speak } from '../../speech';
import { VOICE_FOLDER } from './words';

const kinds = (t: Tallies) => TOYS.filter((toy) => (t.album[toy.key] ?? 0) > 0).length;
const count = (t: Tallies, rarities: string[]) => TOYS.filter((toy) => rarities.includes(toy.rarity)).reduce((n, toy) => n + (t.album[toy.key] ?? 0), 0);
const kindsOf = (t: Tallies, rarity: string) => TOYS.filter((toy) => toy.rarity === rarity && (t.album[toy.key] ?? 0) > 0).length;
const machines = (t: Tallies) => MACHINES.filter((m) => everydayKinds(t.album) >= m.unlock).length;

/** The same goals as the migrations (20261221222109_claw.sql, 20261222083248_claw_machines.sql). */
export const GOALS: { emoji: string; name: string; how: string; have: (t: Tallies) => number; goal: number; trophy?: boolean }[] = [
  { emoji: '🧸', name: 'First Prize', how: 'Win your first toy from the claw machine.', have: (t) => t.catches, goal: 1 },
  { emoji: '💎', name: 'Rare Find', how: 'Win a rare toy (or rarer) from any machine.', have: (t) => count(t, ['rare', 'ultra', 'legendary']), goal: 1 },
  { emoji: '🎟️', name: 'Special Visitor', how: 'Win a visitor before it leaves.', have: (t) => kindsOf(t, 'visitor'), goal: 1 },
  { emoji: '🌊', name: 'Into the Ocean', how: 'Open the second claw machine, Ocean Friends.', have: machines, goal: 2 },
  { emoji: '📔', name: 'Album Starter', how: 'Win 6 different toys.', have: kinds, goal: 6 },
  { emoji: '💪', name: 'Iron Grip', how: 'Win 10 Super grips with right answers.', have: (t) => t.grip, goal: 10 },
  { emoji: '✨', name: 'Star Doubler', how: 'Double the stars for 10 toys.', have: (t) => t.double, goal: 10 },
  { emoji: '🎁', name: 'Prize Collector', how: 'Win 25 toys.', have: (t) => t.catches, goal: 25 },
  { emoji: '💖', name: 'Ultra Rare!', how: 'Win an ultra rare toy.', have: (t) => count(t, ['ultra']), goal: 1 },
  { emoji: '🌟', name: 'Golden Kākāpō', how: 'Win the legendary golden kākāpō.', have: (t) => t.album.kakapo ?? 0, goal: 1 },
  { emoji: '👑', name: 'Legend!', how: 'Win a legendary toy.', have: (t) => kindsOf(t, 'legendary'), goal: 1 },
  { emoji: '🗺️', name: 'Arcade Explorer', how: 'Open all four claw machines.', have: machines, goal: 4 },
  { emoji: '📚', name: 'Big Album', how: 'Win 20 different toys.', have: kinds, goal: 20 },
  { emoji: '🎪', name: 'Visitor Collector', how: 'Win 4 different visitors.', have: (t) => kindsOf(t, 'visitor'), goal: 4 },
  { emoji: '🏅', name: 'Claw Champion', how: 'Win 100 toys.', have: (t) => t.catches, goal: 100 },
  { emoji: '🎖️', name: 'Claw Master', how: 'Win 200 toys.', have: (t) => t.catches, goal: 200 },
  { emoji: '🪙', name: 'Coin Collector', how: 'Finish 25 coin crates.', have: (t) => t.visits, goal: 25 },
  { emoji: '📅', name: 'Arcade Regular', how: 'Finish a coin crate on 10 different days.', have: (t) => t.days, goal: 10 },
  { emoji: '🏆', name: 'Golden Claw (trophy)', how: 'Finish a coin crate on 20 different days.', have: (t) => t.days, goal: 20, trophy: true },
  { emoji: '🏆', name: 'Legend Hunter (trophy)', how: 'Win all four legendary toys.', have: (t) => kindsOf(t, 'legendary'), goal: 4, trophy: true },
];

export function Goals({ load, onClose, onBook }: { load: () => Promise<Tallies | null>; onClose: () => void; onBook: () => void }) {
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
        <button type="button" className="clg-hbtn clg-goals__book" onClick={onBook} autoFocus>📖 See my Toy Book</button>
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
          <button type="button" className="clg-hbtn clg-hbtn--main" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
