import { expect, it } from 'vitest';
import { LANDS, MAX_FLAMES } from './config';
import { addBattle, emptyProgress, furthestOpen, landOpen, landsWon, nextStep, readProgress } from './progress';

it('opens lands in order, keeps records, reads odd saves safely and always has a next step', () => {
  let p = emptyProgress();
  expect(LANDS.map((l) => landOpen(p, l.n))).toEqual([true, false, false, false, false]);
  expect(landOpen(p, 6)).toBe(false);
  expect(nextStep(p)).toMatch(/Ashen Pass/);
  p = addBattle(p, { land: 1, won: false, waves: 2, flames: 0, slain: 30, builds: 4 }).progress;
  expect(landOpen(p, 2)).toBe(false);
  const won = addBattle(p, { land: 1, won: true, waves: 5, flames: 12, slain: 80, builds: 9 });
  expect(won).toMatchObject({ firstWin: true, opened: 2 });
  p = won.progress;
  expect(p.lands['1']).toEqual({ plays: 2, wins: 1, best: 5, bestFlames: 12 });
  expect(addBattle(p, { land: 1, won: true, waves: 5, flames: 3, slain: 1, builds: 1 }).firstWin).toBe(false);
  for (const l of LANDS) p = addBattle(p, { land: l.n, won: true, waves: 5, flames: MAX_FLAMES, slain: 1, builds: 2 }).progress;
  expect([landsWon(p), furthestOpen(p), p.flawless, p.builds]).toEqual([5, 5, 5, 23]);
  expect(nextStep(p)).toMatch(/perfectly/);
  expect(addBattle(p, { land: 5, won: true, waves: 5, flames: 20, slain: 1, builds: 2 }).opened).toBeNull();
  // A broken or old save never breaks the game.
  expect(readProgress(null)).toEqual(emptyProgress());
  expect(readProgress({ battles: -3, wins: 'x', lands: { 1: { plays: 2, best: 99 }, 9: { plays: 1 } }, guideDone: 1 })).toEqual({
    ...emptyProgress(), lands: { 1: { plays: 2, wins: 0, best: 5, bestFlames: 0 } },
  });
});
