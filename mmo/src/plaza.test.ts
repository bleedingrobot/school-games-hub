import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clear, testing } from '@rpgjs/testing';
import { askQuestion, closeGate, isReady, PLAZA, player as playerHooks, plazaMap, useRandom } from './plaza';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The test kit gives one connected player per test (a second createClient reuses the same session), so the
// "everyone must be ready" rule for several players is tested in ladderQuestion.test.ts (gateOpens).
describe('Village Plaza class gate (server)', () => {
  let fixture: Awaited<ReturnType<typeof testing>>;
  beforeEach(async () => {
    useRandom(seeded(7));
    fixture = await testing([{ server: { player: playerHooks, maps: [{ ...plazaMap, file: '' }] } as never }]);
  });
  afterEach(async () => {
    await clear();
  });

  it('opens the gate only after a right answer to the pupil\'s own ladder question', async () => {
    const client = await fixture.createClient();
    const p = await client.waitForMapChange(PLAZA);
    const map = p.getCurrentMap()!;
    expect(p.name).toMatch(/^[A-Z]\w+ \S+$/);
    expect(map.getEvent('gate-14')!.through).toBe(false);

    const wrong = await askQuestion(p, (choices, right) => (right + 1) % choices.length);
    expect(wrong).toBe(false);
    expect(isReady(map, p.id)).toBe(false);
    expect(map.getEvent('gate-14')!.through).toBe(false);

    const ok = await askQuestion(p, (_c, right) => right);
    expect(ok).toBe(true);
    expect(isReady(map, p.id)).toBe(true);
    expect(map.getEvent('gate-14')!.through).toBe(true);
    expect(map.getEvent('gate-15')!.through).toBe(true);

    closeGate(map);
    expect(map.getEvent('gate-14')!.through).toBe(false);
    expect(isReady(map, p.id)).toBe(false);
  });
});
