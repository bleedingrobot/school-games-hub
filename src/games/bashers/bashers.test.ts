import { expect, it } from 'vitest';
import { WORLD_DAYS } from '../../../shared/bashers/config';
import { Bot } from './engine/bot';
import { LEVELS, levelOpen, setupFor, worldOpen, type Stars } from './engine/levels';
import { Fight, STEP, seeded } from './engine/sim';
import { bestAfter, fresh, readProgress } from './progress';
import { QUICK_MODES, fewestRivals, mostRivals, quickSetup } from './quick';

it('opens fights and worlds in order, plays the same fight the same way to an end, and reads odd saves safely', () => {
  // Every world waits for its maths days and the boss before it.
  const stars: Stars = {};
  for (const l of LEVELS) {
    expect(levelOpen(stars, l, 99), l.id).toBe(true);
    if (l.world) expect(worldOpen(stars, l.world, WORLD_DAYS[l.world] - 1), l.id).toBe(false);
    const after = LEVELS[LEVELS.indexOf(l) + 1];
    if (after) expect(levelOpen(stars, after, 99), after.id).toBe(false);
    stars[l.id] = 1;
  }

  // The same seed and the same players give the same fight, and it ends.
  const play = (id: string) => {
    const setup = setupFor(LEVELS.find((l) => l.id === id)!, 'kiwi', 0, 0, 5);
    const fight = new Fight(setup);
    const bots = fight.fighters.map((f) => new Bot(fight, f.id, f.human >= 0 ? 0.6 : f.skill, seeded(f.id + 1)));
    for (let n = 0; n < 160 / STEP && !fight.result; n++) {
      fight.fighters.forEach((f, i) => { f.input = bots[i].next(STEP); });
      fight.step();
    }
    return fight.result;
  };
  for (const id of ['meadow-1', 'candy-2', 'storm-4']) {
    const r = play(id);
    expect(r, id).not.toBeNull();
    expect(play(id), id).toEqual(r);
  }

  // Quick battles never have more than eight heroes, and always someone to fight.
  for (const mode of QUICK_MODES) for (const players of [1, 2] as const) for (const rivals of [fewestRivals({ mode, players }), mostRivals({ mode, players })]) {
    const { fighters } = quickSetup({ arena: 'meadow', mode, rivals, skill: 1, players, second: 'kiwi' }, 'kiwi', 0, 0, 3);
    expect(fighters.length).toBeLessThanOrEqual(8);
    expect(new Set(fighters.map((f) => f.team)).size).toBeGreaterThan(1);
  }

  // A save comes back as it went, and anything odd in one is dropped.
  const win = { win: true, stars: 3, kos: 4, falls: 0, seconds: 31.5, winner: 0 };
  const p = { ...fresh(), stars: { 'meadow-4': 3 }, coins: 40, best: bestAfter(fresh().best, win, 'meadow-4') };
  expect(p.best).toEqual({ kos: 4, run: 1, streak: 1, boss: 31.5 });
  expect(bestAfter(p.best, { ...win, win: false }, 'meadow-1')).toMatchObject({ run: 0, streak: 1 });
  expect(readProgress(JSON.stringify(p))).toEqual(p);
  expect(readProgress('{"stars":{"meadow-1":99,"x":2},"heroes":["dragon","cat"],"hero":"tiger","colours":{"kiwi":[9,1]},"coins":-4}'))
    .toEqual({ ...fresh(), stars: { 'meadow-1': 3 }, heroes: ['kiwi', 'woolly', 'dragon'], colours: { kiwi: [1] } });
  expect(readProgress('null')).toEqual(fresh());
});

it('cannot be won by doing nothing: the first rival stays on the island, and time running out is not a win', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const fight = new Fight(setupFor(LEVELS[0], 'kiwi', 0, 0, seed));
    const bots = fight.fighters.map((f) => (f.human >= 0 ? null : new Bot(fight, f.id, f.skill, seeded(seed * 31 + f.id))));
    while (!fight.result) {
      fight.fighters.forEach((f, i) => { if (bots[i]) f.input = bots[i].next(STEP); });
      fight.step();
      fight.events.length = 0;
    }
    expect([fight.result.win, fight.fighters[1].falls], `seed ${seed}`).toEqual([false, 0]);
  }
}, 30_000);
