/**
 * Cozy Island's Goals list (James, 18 Dec 2026 NZ: "an in-game achievement list to guide players on what they can do"):
 * every achievement and the trophy with how far along the pupil is and what to do, plus the island's own collections.
 * Progress comes from the server's tallies (the same numbers the achievements are counted from) and the island's journals.
 */
import { useEffect, useState } from 'react';
import type { Tallies } from '../../../shared/cozy/server';
import { speak } from '../../speech';
import type { IslandCollections } from './island';
import { VOICE_FOLDER } from './words';

type Measure = keyof Tallies;

/** The same goals as the migrations (20261218012309_cozy.sql achievements, 20261218061309_cozy_trophy.sql trophy). */
export const GOALS: { emoji: string; name: string; how: string; measure: Measure; goal: number; trophy?: boolean }[] = [
  { emoji: '🏝️', name: 'Island Visitor', how: 'Finish your first visit (answer all 6 questions).', measure: 'visits', goal: 1 },
  { emoji: '🎣', name: 'First Catch', how: 'Go fishing at the dock and land your first fish.', measure: 'fish', goal: 1 },
  { emoji: '🌻', name: 'Green Thumb', how: 'Plant seeds in the garden, water them, then pick 10 plants.', measure: 'garden', goal: 10 },
  { emoji: '🍲', name: 'Campfire Cook', how: 'Cook 10 dishes at the campfire with what you catch and grow.', measure: 'cook', goal: 10 },
  { emoji: '🐦', name: 'Bird Spotter', how: 'Sit by the bird feeder and snap 12 bird photos.', measure: 'bird', goal: 12 },
  { emoji: '🛶', name: 'Island Regular', how: 'Finish 25 visits.', measure: 'visits', goal: 25 },
  { emoji: '🐱', name: 'Mochi’s Friend', how: 'Visit the island on 10 different days.', measure: 'days', goal: 10 },
  { emoji: '🐟', name: 'Master Angler', how: 'Land 50 fish.', measure: 'fish', goal: 50 },
  { emoji: '🏆', name: 'Cozy Island Cup (trophy)', how: 'Finish a visit on 20 different days.', measure: 'days', goal: 20, trophy: true },
];

const COLLECTIONS: { key: keyof IslandCollections; emoji: string; name: string; how: string }[] = [
  { key: 'fish', emoji: '🐠', name: 'Fish journal', how: 'Different fish bite in different seasons and at night.' },
  { key: 'birds', emoji: '📷', name: 'Bird journal', how: 'New birds visit the feeder at different times.' },
  { key: 'plants', emoji: '🌱', name: 'Garden', how: 'Grow every kind of seed. Some only grow in one season.' },
  { key: 'dishes', emoji: '📖', name: 'Cookbook', how: 'Cook every recipe. Each one needs different food.' },
];

export function Goals({ load, collections, onClose }: { load: () => Promise<Tallies | null>; collections: IslandCollections | null; onClose: () => void }) {
  const [tallies, setTallies] = useState<Tallies | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((t) => { if (live) setTallies(t); }).catch(() => {});
    return () => { live = false; };
  }, [load]);
  return (
    <div className="ci-cover ci-cover--soft" onClick={onClose}>
      <div className="ci-card ci-goals" role="dialog" aria-modal="true" aria-labelledby="ci-goals-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="ci-goals-title">Goals</h2>
        <p className="ci-goals__sub">Things to do on Cozy Island. Every fish, harvest, dish and bird photo needs one maths answer.</p>
        <ul className="ci-goals__list">
          {GOALS.map((g) => {
            const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
            const done = !!tallies && have >= g.goal;
            return (
              <li key={g.name} className={`ci-goal${done ? ' ci-goal--done' : ''}${g.trophy ? ' ci-goal--trophy' : ''}`}>
                <span className="ci-goal__emoji" aria-hidden="true">{done ? '✅' : g.emoji}</span>
                <span className="ci-goal__words">
                  <b>{g.name}</b>
                  <span>{g.how}</span>
                  <span className="ci-goal__bar" aria-hidden="true"><span style={{ width: `${(have / g.goal) * 100}%` }} /></span>
                </span>
                <span className="ci-goal__count">{tallies ? `${have}/${g.goal}` : '…'}</span>
                <button type="button" className="ci-say" onClick={() => speak(`${g.name}. ${g.how}`, VOICE_FOLDER)} aria-label={`Hear: ${g.name}`}>🔈</button>
              </li>
            );
          })}
        </ul>
        {collections && (
          <>
            <h3>Collect them all</h3>
            <ul className="ci-goals__list">
              {COLLECTIONS.map((c) => {
                const [have, all] = collections[c.key];
                return (
                  <li key={c.key} className={`ci-goal${have >= all ? ' ci-goal--done' : ''}`}>
                    <span className="ci-goal__emoji" aria-hidden="true">{have >= all ? '✅' : c.emoji}</span>
                    <span className="ci-goal__words">
                      <b>{c.name}</b>
                      <span>{c.how}</span>
                      <span className="ci-goal__bar" aria-hidden="true"><span style={{ width: `${(have / all) * 100}%` }} /></span>
                    </span>
                    <span className="ci-goal__count">{`${have}/${all}`}</span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className="ci-card__btns">
          <button type="button" className="ci-hbtn ci-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}
