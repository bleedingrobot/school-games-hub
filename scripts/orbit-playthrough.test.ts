// @vitest-environment node
import { expect, it } from 'vitest';
// @ts-expect-error a plain script with no types
import { kitFor, loadGame, play } from './orbit-playthrough.mjs';

interface Night { name: string; planet: string; waves: number; goal: [string, number]; twist?: string }
interface Game { NIGHTS: Night[]; GOALS: Record<string, unknown>; SAVE: { losses: Record<number, number> } }

// The very rules the game runs (public/orbit/js/), played by a pretend pupil with no maths help. A few nights here, to keep
// it quick; after changing nights or rules run `node scripts/orbit-playthrough.mjs`, which plays all 20 with three pupils.
it('Spellbound Orbit has 20 whole nights, and a pretend pupil wins the first and a boss one', () => {
  const g = loadGame() as Game;
  expect(g.NIGHTS).toHaveLength(20);
  expect(g.NIGHTS.filter((n) => !n.name || !(n.waves >= 3) || !(n.goal[0] in g.GOALS))).toEqual([]);
  for (const night of [1, 4]) {
    kitFor(g, night);
    g.SAVE.losses[night] = 3;
    const go = play(g, { night }, 'steady') as { won: boolean; secs: number };
    expect([night, go.won, go.secs >= 15]).toEqual([night, true, true]);
  }
});
