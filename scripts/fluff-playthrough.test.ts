// @vitest-environment node
import { expect, it } from 'vitest';
// @ts-expect-error a plain script with no types
import { FO, playLevel } from './fluff-playthrough.mjs';

// The very rules the game runs (public/fluff/js/), played by a slow bot that hardly dodges and never uses the maths help.
it('every Fists of Fluff level can be won by a beginner and lasts long enough to count', () => {
  const up = { paws: 3, stuffing: 3, thread: 2, boots: 1, spin: 1 };
  const plays = (FO.levels as { n: number }[]).map(({ n }) => ({ n, ...playLevel(n, { seed: 3, up: n > 6 ? up : {}, dodge: 0.08, slow: 26 }) }));
  expect(plays).toHaveLength(36);
  expect(plays.filter((p) => !p.won || p.seconds < 15).map((p) => p.n)).toEqual([]);
});
