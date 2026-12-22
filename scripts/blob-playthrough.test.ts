// @vitest-environment node
import { expect, it } from 'vitest';
// @ts-expect-error a plain script with no types
import { playAll } from './blob-playthrough.mjs';

// The very rules the game runs (public/blob/js/), played by a slow pretend pupil who often stands still and never gets maths help.
it('every Blob Knight floor can be finished by a beginner and lasts long enough to count', () => {
  const floors = playAll({ goes: 2, players: ['new'] }) as { n: number; new: { stuck: number; secs: number } }[];
  expect(floors).toHaveLength(32);
  expect(floors.filter((f) => f.new.stuck || f.new.secs < 15).map((f) => f.n)).toEqual([]);
});
