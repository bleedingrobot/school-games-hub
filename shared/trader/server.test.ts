import { describe, expect, it } from 'vitest';
import { startFight } from './fight';
import { makeGalaxy } from './galaxy';
import { DEFAULT_SETTINGS, applyFight, newGame, type Game, type Mark, type Reply } from './server';

const galaxy = makeGalaxy('server-test');
const noMark: Mark = () => null;
/** Marks every answer right (or wrong) and says which slots were used. */
const marker = (right: boolean, used: number[] = []): Mark => (slot) => {
  if (used.includes(slot)) return null;
  used.push(slot);
  return { right, answer: 42 };
};
const ok = (r: Reply) => {
  if (!r.ok) throw new Error(r.reason);
  return r;
};


describe('the server applying moves', () => {

  it('plays a fight round by round on the server, marks the laser question, and settles the fight', () => {
    const g0 = newGame(galaxy, 1, DEFAULT_SETTINGS);
    const t = { ...g0.t, ship: 3, hull: 100, weapons: [2, 2], shields: [1] };
    let g: Game = { ...g0, t, pending: { kind: 'fight', tier: 0, fight: startFight(t, 0, 'f') } };
    const used: number[] = [];
    let last: Reply | null = null;
    for (let i = 0; i < 8 && g.pending; i++) {
      last = applyFight(g, 'charge', { slot: g.asked, value: 42, ms: 2000 }, DEFAULT_SETTINGS, marker(true, used));
      g = ok(last).game;
    }
    expect(g.pending).toBeNull();
    expect(last && last.ok && last.fight?.over).toBe(true);
    expect(g.stats.piratesBeaten).toBe(1);
    expect(g.t.credits).toBeGreaterThan(100);
    // A ship with no lasers cannot charge them.
    const bare: Game = { ...g0, pending: { kind: 'fight', tier: 0, fight: startFight(g0.t, 0, 'f') } };
    expect(applyFight(bare, 'charge', undefined, DEFAULT_SETTINGS, noMark).ok).toBe(false);
    expect(applyFight(g0, 'flee', undefined, DEFAULT_SETTINGS, noMark).ok).toBe(false);

    // Banked charges (F.2): answers before the fight store charges (wrong = half), up to the store's size plus top-ups;
    // charging then spends one with no question. Not once the fight has started.
    const fresh: Game = { ...g0, t, pending: { kind: 'fight', tier: 2, fight: startFight(t, 2, 'bank') } };
    let b = ok(applyFight(fresh, 'bank', { slot: fresh.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(true))).game;
    b = ok(applyFight(b, 'bank', { slot: b.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(false))).game;
    const bankOf = (x: Game) => (x.pending?.kind === 'fight' ? x.pending.fight.bank : undefined);
    expect(bankOf(b)).toEqual([100, 50]);
    expect(applyFight(b, 'bank', undefined, DEFAULT_SETTINGS, marker(true)).ok).toBe(false);
    const spent = ok(applyFight(b, 'charge', undefined, DEFAULT_SETTINGS, noMark));
    expect([bankOf(spent.game), spent.answers.length]).toEqual([[50], 0]);
    expect(applyFight(spent.game, 'bank', { slot: spent.game.asked, value: 1, ms: 9 }, DEFAULT_SETTINGS, marker(true)).ok).toBe(false);

    // The dogfight (F.3): hits can't beat the laser's fire rate and damage taken can't go under the floor, so a report
    // of a thousand hits and no damage still loses hull; a dogfight can't follow a turn-based round.
    const big = ok(applyFight(fresh, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 2000, events: 'h'.repeat(1000), taken: 0 } }));
    const done = big.fight!.fight;
    expect(done.pirateHull).toBeGreaterThan(0);
    expect(['robbed', 'destroyed']).toContain(done.outcome);
    const fullRun = ok(applyFight(fresh, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 999_999, events: 'h'.repeat(1000) + 'bb', taken: 0 } }));
    expect(fullRun.fight!.fight.hull + fullRun.fight!.fight.shield).toBeLessThan(t.hull + 200);
    expect(applyFight(spent.game, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 1, events: '', taken: 0 } }).ok).toBe(false);
    // Fleeing (F.4): the chase's floor still takes hull; a boost answer is stored once.
    const boosted = ok(applyFight(fresh, 'boost', { slot: fresh.asked, value: 1, ms: 900 }, DEFAULT_SETTINGS, marker(true))).game;
    expect(boosted.pending?.kind === 'fight' && boosted.pending.fight.boost).toBe(true);
    const fled = ok(applyFight(boosted, 'live', undefined, DEFAULT_SETTINGS, noMark, { report: { ms: 0, events: '', taken: 0, fled: { taken: 0 } } }));
    expect(fled.fight!.fight.outcome).toBe('fled');
    expect(fled.game.t.hull + 200).toBeGreaterThanOrEqual(t.hull);
  });
});


