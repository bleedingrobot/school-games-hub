import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clear, testing } from '@rpgjs/testing';
import { checkGate, currentRound, nextRound, PLAZA, player as playerHooks, plazaMap, standingOn, useRandom } from './plaza';
import { stonePosition, STONE_COUNT } from './numberLine';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The test kit gives one connected player per test (a second createClient reuses the same session), so the
// "everyone must stand on it" rule for several players is tested in numberLine.test.ts (gateOpens).
describe('Village Plaza number line gate (server)', () => {
  let fixture: Awaited<ReturnType<typeof testing>>;
  beforeEach(async () => {
    useRandom(seeded(7));
    fixture = await testing([{ server: { player: playerHooks, maps: [{ ...plazaMap, file: '' }] } as never }]);
  });
  afterEach(async () => {
    await clear();
  });

  it('gives a generated name, and opens the gate only when the player walks to the right stone', async () => {
    const client = await fixture.createClient();
    const p = await client.waitForMapChange(PLAZA);
    const map = p.getCurrentMap()!;
    expect(p.name).toMatch(/^[A-Z]\w+ \S+$/);
    const target = currentRound(map).target;

    await p.teleport(stonePosition((target + 1) % STONE_COUNT));
    expect(standingOn(p)).toBe((target + 1) % STONE_COUNT);
    expect(checkGate(map)).toBe(false);
    expect(map.getEvent('gate-14')!.through).toBe(false);

    await p.teleport(stonePosition(target));
    expect(standingOn(p)).toBe(target);
    expect(checkGate(map)).toBe(true);
    expect(map.getEvent('gate-14')!.through).toBe(true);
    expect(map.getEvent('gate-15')!.through).toBe(true);

    nextRound(map);
    expect(map.getEvent('gate-14')!.through).toBe(false);
    expect(currentRound(map).target).not.toBe(target);
  });
});
