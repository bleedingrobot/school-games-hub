/**
 * Spellbound Orbit's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
 * from the server's tallies (the same numbers the achievements are counted from).
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/orbit/server';
import { speak } from '../../speech';
import { HOW_TO_PLAY, VOICE_FOLDER } from './words';

/** The server's tallies, and the nights won (the highest one). */
export type GoalTallies = Tallies & { nights: number };

type Measure = keyof GoalTallies;

/** The same goals as the migration (20261222205748_orbit.sql: achievements and the trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🌙', name: 'First Night', how: 'Win your first night.', measure: 'nights', goal: 1 },
  { emoji: '🌟', name: 'Starlight', how: 'Win Starlight 5 times.', measure: 'power', goal: 5 },
  { emoji: '🌅', name: 'A New Day', how: 'Wake a worn-out planet with Second Dawn.', measure: 'revive', goal: 1 },
  { emoji: '💎', name: 'Crystal Catcher', how: 'Double your crystals 5 times.', measure: 'bonus', goal: 5 },
  { emoji: '🌕', name: 'Moon Keeper', how: 'Win 8 nights, up to Big Peeper.', measure: 'nights', goal: 8 },
  { emoji: '✨', name: 'Two Is Better', how: 'Win two relics at once 10 times.', measure: 'relic', goal: 10 },
  { emoji: '🧙', name: 'Full Circle', how: 'Invite all 5 new wizards.', measure: 'hero', goal: 5 },
  { emoji: '📅', name: 'Ten Starry Nights', how: 'Win a night on 10 different days.', measure: 'finishDays', goal: 10 },
  { emoji: '🏔️', name: 'Crystal Mountain', how: 'Double your crystals 30 times.', measure: 'bonus', goal: 30 },
  { emoji: '🌌', name: 'Every Planet Safe', how: 'Win all 20 nights.', measure: 'nights', goal: 20 },
  { emoji: '🏆', name: 'Sky Guardian Trophy', how: 'Win all 20 nights in Spellbound Orbit.', measure: 'nights', goal: 20, trophy: true },
];

/** Focus the button without scrolling the card down to it. */
const focusStill = (b: HTMLButtonElement | null) => b?.focus({ preventScroll: true });

export function Goals({ load, onClose, onGuide }: { load: () => Promise<GoalTallies | null>; onClose: () => void; onGuide: () => void }) {
  const [tallies, setTallies] = useState<GoalTallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="orb-cover orb-cover--soft" onClick={onClose}>
      <div className="orb-card orb-goals" role="dialog" aria-modal="true" aria-labelledby="orb-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="orb-goals-title">Goals</h2>
        <p className="orb-goals__sub">Things to do in Spellbound Orbit. Starlight, Mend, Second Dawn, two relics, double crystals and new wizards each need one maths answer. So do upgrades: one for each Spellbook buy, and one for each visit to your team between waves.</p>
        <ul className="orb-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`orb-goal${done ? ' orb-goal--done' : ''}${g.trophy ? ' orb-goal--trophy' : ''}`}>
                <span className="orb-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="orb-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="orb-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="orb-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="orb-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        <h2>How to play</h2>
        <ul>
          {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <div className="orb-card__btns">
          <button type="button" className="orb-hbtn" onClick={onGuide}>Replay the guide</button>
          <button type="button" className="orb-hbtn orb-hbtn--main" onClick={onClose} ref={focusStill}>Close</button>
        </div>
      </div>
    </div>
  );
}
