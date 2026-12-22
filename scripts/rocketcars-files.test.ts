import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error the game's own plain script with no types
import * as L from '../public/rocketcars/js/league.js';
import { PRIZES_TO_WIN } from '../shared/rocketcars/config';

const GAME = join(import.meta.dirname, '../public/rocketcars');

// public/rocketcars/ is the game itself (plain JS, no build). Whether every race can be won is scripts/rocketcars-play.mjs.
it('keeps the MIT notice, asks nothing of the internet, opens races in order and one new one a day, and eases off after losses', () => {
  expect(readFileSync(join(GAME, 'LICENSE.txt'), 'utf8')).toMatch(/MIT License[\s\S]*Rajský/);
  for (const f of ['index.html', 'style.css', ...readdirSync(join(GAME, 'js')).map((x) => `js/${x}`)]) {
    expect(readFileSync(join(GAME, f), 'utf8').replace(/https?:\/\/(www\.)?(w3\.org|github\.com)\S*/g, ''), f).not.toMatch(/https?:\/\//);
  }
  expect([...L.CARS, ...L.FLAMES, ...L.SMOKES].filter((x: { stars: number }) => x.stars > 0)).toHaveLength(PRIZES_TO_WIN);

  const s = L.readSave('not a save'), open = (i: number, day = 'mon', allowed: number | null = 1) => L.raceState(s, i, day, allowed);
  expect([open(0), open(1)]).toEqual(['open', 'locked']);
  for (let i = 0; i < 4; i++) L.finishRace(s, i, true, false, 'mon');
  expect([open(4), open(4, 'tue'), open(4, 'mon', 2), open(4, 'mon', null)]).toEqual(['tomorrow', 'open', 'open', 'open']);
  const before = L.easeFor(s, 4);
  L.finishRace(s, 4, false, false, 'tue');
  expect(L.easeFor(s, 4)).toBeLessThan(before);
  L.pay(s, 300);
  expect([L.buy(s, 'thrust'), L.buy(s, 'thrust'), s.coins, s.earned]).toEqual([true, false, 0, 300]);
  expect(L.readSave(JSON.stringify(s))).toEqual(s);
});
