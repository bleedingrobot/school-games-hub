// Sky Isles' rule tests (docs/ISLES-PLAN.md, section 9: tests 5 and 6). Balance and pace live in scripts/isles-sim.mjs.
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../maths/serverQuestions';
import { CHUNK_PRICE } from './config';
import { coinsCollected, collect, newIsland, picksLeft, playTurn, reached, room, sail, themeOf, type Action, type Island } from './engine';
import { nextStep } from './nextStep';
import { GULL_RIDERS, gullRiders, racerOf, raceProblem, runRace, type Racer } from './race';

describe('Sky Isles rules', () => {
  it('never lets a challenger win with no answers right (James, 3 Nov 2026), never loses anything at the end of a turn, and checks the choices', () => {
    moreIslands();
    expect(raceProblem({ ...newIsland(), turn: 1 }, GULL_RIDERS, 'me')).toBeNull();
    let wins = 0;
    for (let i = 0; i < 2000; i++) {
      const you: Racer = { boats: i % 15, swiftSails: i % 2 === 0, breeze: i % 3 === 0 };
      const them: Racer = i % 3 ? gullRiders(you) : { boats: (i * 7) % 4, swiftSails: false, breeze: false };
      expect(runRace(`seed-${i}`, you, them, 0).won).toBe(false);
      if (runRace(`seed-${i}`, you, gullRiders(you), 1).won) wins++;
    }
    // One right answer still wins a fair share, so the answers really do decide it.
    expect(wins).toBeGreaterThan(200);

    // Cosy: nothing is ever lost at the end of a turn, and the choices are checked.
    const random = seededRandom('cosy');
    let island = newIsland();
    for (let t = 0; t < 400; t++) {
      if (island.turnsLeft < 1) island = { ...island, turnsLeft: 6 };
      const result = playTurn(island, t % 2 === 0, [], random);
      if (!result.ok) throw new Error(result.problem);
      // Coins, crystals and islanders only ever go up when nothing is bought.
      expect(result.island.coins).toBeGreaterThanOrEqual(island.coins);
      expect(result.island.crystals).toBeGreaterThanOrEqual(island.crystals);
      expect(result.island.islanders).toBeGreaterThanOrEqual(island.islanders);
      island = result.island;
    }
    // Islanders fill the room there is and stay.
    expect(island.islanders).toBeGreaterThanOrEqual(room(island));
    // Every weather turned up, and it was all good.
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const r = playTurn(newIsland(), false, [], seededRandom(`w-${i}`));
      if (r.ok && r.report.weather) seen.add(r.report.weather);
    }
    expect([...seen].sort()).toEqual(['breeze', 'geese', 'rainbow', 'traveller']);

    // Land is the same price every time; a decoration needs a free place; a help can be had only once.
    const rich: Island = { ...newIsland(), coins: 10_000, crystals: 50, driftLeft: 3 };
    const after = (actions: Action[]) => playTurn(rich, false, actions, seededRandom('x'));
    const anchored = after([{ kind: 'anchor' }, { kind: 'anchor' }]);
    expect(anchored.ok && rich.coins + coinsCollected(collect(rich, false)) - anchored.island.coins).toBe(2 * CHUNK_PRICE);
    // No more land once the island is a Grand Isle: 15 spots takes one more chunk, then the second is refused.
    const nearlyGrand: Island = { ...rich, spots: [...rich.spots, ...Array.from({ length: 9 }, () => ({ kind: 'empty' as const, level: 0 }))] };
    expect(nearlyGrand.spots).toHaveLength(15);
    expect(playTurn(nearlyGrand, false, [{ kind: 'anchor' }], seededRandom('x')).ok).toBe(true);
    expect(playTurn(nearlyGrand, false, [{ kind: 'anchor' }, { kind: 'anchor' }], seededRandom('x'))).toMatchObject({ ok: false, problem: 'island-full', at: 1 });
    expect(nextStep({ ...nearlyGrand, spots: [...nearlyGrand.spots.map((s) => (s.kind === 'empty' ? { kind: 'farm' as const, level: 3 } : s)), { kind: 'farm', level: 3 }] }).target).not.toBe('drift');
    expect(after([{ kind: 'decorate', id: 'bench', place: 0 }, { kind: 'decorate', id: 'lantern', place: 0 }])).toMatchObject({ ok: false, problem: 'place-taken', at: 1 });
    expect(after([{ kind: 'decorate', id: 'bench', place: 4 }])).toMatchObject({ ok: false, problem: 'no-such-place' });
    expect(after([{ kind: 'decorate', id: 'flags', place: 0 }, { kind: 'decorate', id: 'flags', place: 1 }])).toMatchObject({ ok: false, problem: 'already-have' });
    expect(after([{ kind: 'decorate', id: 'bench', place: 0 }, { kind: 'decorate', id: 'bench', place: 1 }]).ok).toBe(true);
    // Level 3 needs sky crystals.
    const poor: Island = { ...rich, crystals: 5, spots: rich.spots.map((s, i) => (i === 2 ? { ...s, level: 2 } : s)) };
    expect(playTurn(poor, false, [{ kind: 'raise', spot: 2 }], seededRandom('y'))).toMatchObject({ ok: false, problem: 'not-enough-crystals' });
    // Sail flags make the boats faster; Docks bring sky-boats.
    const flagged = after([{ kind: 'decorate', id: 'flags', place: 0 }]);
    expect(flagged.ok && racerOf(flagged.island).swiftSails).toBe(true);
    expect(racerOf({ ...rich, spots: [...rich.spots, { kind: 'dock', level: 3 }] }).boats).toBe(racerOf(rich).boats + 3);
  });

});

/** More islands (docs/plans/isles-expansions/PLAN.md): one new island for each finished landmark, the islands left
 * behind kept as they were, and the ones reached kept for good. Run inside the rules test (the test budget). */
function moreIslands() {
  {
    const start: Island = { ...newIsland(), coins: 999, turnsLeft: 4 };
    expect(sail(start, 'frost')).toBe('not-reached');
    expect(sail(start, 'sky')).toBe('here-already');

    const lit: Island = { ...start, lighthouse: 4 };
    expect(picksLeft(lit)).toBe(1);
    const toFrost = sail(lit, 'frost');
    if (typeof toFrost === 'string') throw new Error(toFrost);
    // A brand-new island with its own coins; turns stay with the pupil; Sky Isle is kept as it was.
    expect(themeOf(toFrost.island)).toBe('frost');
    expect(toFrost.island.coins).toBe(150);
    expect(toFrost.island.lighthouse).toBe(0);
    expect(toFrost.island.turnsLeft).toBe(4);
    expect(toFrost.island.away?.sky?.coins).toBe(999);
    expect(toFrost.unlocked).toEqual(['frost']);
    expect(picksLeft(toFrost.island)).toBe(0);
    expect(sail(toFrost.island, 'shore')).toBe('not-reached');

    // Back to Sky Isle: everything as it was; Frost Isle kept.
    const back = sail({ ...toFrost.island, coins: 42 }, 'sky');
    if (typeof back === 'string') throw new Error(back);
    expect(back.island.theme).toBeUndefined();
    expect(back.island.coins).toBe(999);
    expect(back.island.away?.frost?.coins).toBe(42);
    expect(reached(back.island)).toEqual(['sky', 'frost']);

    // Next season (a fresh Sky Isle): Frost Isle is still reached, and starts fresh.
    const next = sail(newIsland(), 'frost', ['frost']);
    if (typeof next === 'string') throw new Error(next);
    expect(next.island.coins).toBe(150);
    expect(picksLeft(newIsland(), ['frost'])).toBe(0);
  }
}
