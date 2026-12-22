import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { BATTLES_ON_ROAD, LOOKS_TO_WIN, NEW_BATTLES_A_DAY } from '../shared/siege/config';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './siege-fort.mjs';
// @ts-expect-error the game's own plain modules
import { BATTLES, FREE_BATTLES, KINDS, PLACES, bonusText, goalText, startBattle } from '../src/games/siege/fort/js/battles.js';
// @ts-expect-error the game's own plain modules
import { LOOKS } from '../src/games/siege/fort/js/looks.js';

// Snowball Siege is built from src/games/siege/fort/ into public/siege/. After changing the game, run
//   node scripts/siege-fort.mjs     and, if the rules or a battle changed,     node scripts/siege-play.mjs
it('has public/siege/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/siege/ is out of date: run node scripts/siege-fort.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Snowball Siege[\s\S]*Beniamin Dan[\s\S]*Fredoka/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Snowball Siege by grummpy');
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/fetch\(|XMLHttpRequest|WebSocket|127\.0\.0\.1/);
});

it('has 24 battles that last about a month of school days, each starting with its goal still to reach', () => {
  expect([BATTLES.length, LOOKS.length]).toEqual([BATTLES_ON_ROAD, LOOKS_TO_WIN]);
  const days = Math.ceil((BATTLES.length - FREE_BATTLES) / NEW_BATTLES_A_DAY);
  expect(days).toBeGreaterThanOrEqual(15);
  expect(days).toBeLessThanOrEqual(22);
  for (const battle of BATTLES) {
    const run = startBattle(battle, { seed: 7 });
    for (let i = 0; i < 60; i++) run.step();
    expect(run.state, battle.name).toBe('play');
    expect(run.have, battle.name).toBeLessThan(run.need);
    expect(PLACES[battle.place] && KINDS[battle.kind] && goalText(battle) && bonusText(battle), battle.name).toBeTruthy();
  }
});
