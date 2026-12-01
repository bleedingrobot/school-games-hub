import { expect, it } from 'vitest';
import { NO_HOMING_STEPS } from './config';
import { ARENA_ROW, WEAPONS, crateRandom, oddsFor, oddsTable, pick, rollFor, weaponIndex } from './items';
import { newRace, quickRace } from './race';

it('deals the 10 weapons by place: the leader never gets Turbo or a Drone, no homing in the first 15 s, rolls from the seed', () => {
  expect(WEAPONS).toHaveLength(10);
  const turbo = weaponIndex('turbo');
  const drone = weaponIndex('drone');
  const missile = weaponIndex('missile');
  for (const size of [1, 2, 4, 8]) {
    const table = oddsTable(size);
    expect(table).toHaveLength(size);
    for (const row of table) {
      expect(row).toHaveLength(10);
      expect(row.every((n) => n >= 0) && row.some((n) => n > 0)).toBe(true);
    }
    if (size > 1) {
      // 1st place: never Turbo or Drone; last place gets more of the big catch-up weapons than 1st.
      expect([table[0][turbo], table[0][drone]]).toEqual([0, 0]);
      expect(table[size - 1][turbo] + table[size - 1][drone]).toBeGreaterThan(0);
    }
    for (let place = 1; place <= size; place++) {
      const early = oddsFor(size, place, NO_HOMING_STEPS - 1);
      expect([early[missile], early[drone]], `${size}/${place}`).toEqual([0, 0]);
    }
  }
  // The arena has its own odds.
  expect(oddsFor(8, 1, 9999, true)).toEqual([...ARENA_ROW]);
  expect(ARENA_ROW).not.toEqual(oddsTable(8)[0]);
  // pick: only weapons with weight, spread by r.
  expect(pick([0, 0, 5, 0], 0.99)).toBe(2);
  expect(pick([1, 1], 0.2)).toBe(0);
  expect(pick([1, 1], 0.8)).toBe(1);
  // Rolls come from seed + car + crate number only, so the server's replay deals the same weapons.
  expect(crateRandom(42, 3, 5)).toBe(crateRandom(42, 3, 5));
  expect(crateRandom(42, 3, 5)).not.toBe(crateRandom(42, 3, 6));
  const fresh = () => {
    const w = newRace(quickRace('inferno', 99)).world;
    w.step = 2000;
    return w;
  };
  const w = fresh();
  expect(rollFor(w, 4, 'right')).toEqual(rollFor(fresh(), 4, 'right'));
  // Wrong: one Oil Slick. Quick right: three of a triple weapon. Plain: one.
  expect(rollFor(w, 4, 'wrong')).toEqual({ item: weaponIndex('oil'), count: 1 });
  let triples = 0;
  for (let n = 0; n < 40; n++) {
    w.cars[4].crates = n;
    const t = rollFor(w, 4, 'triple');
    expect(t.count).toBe(WEAPONS[t.item].triple ? 3 : 1);
    if (t.count === 3) triples++;
    expect(rollFor(w, 4, 'plain').count).toBe(1);
  }
  expect(triples).toBeGreaterThan(0);
});
