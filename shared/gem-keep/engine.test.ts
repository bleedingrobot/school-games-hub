import { describe, expect, it } from 'vitest';
import { MATHS } from './config';
import { act, ampBoost, hit, newGame, spawnEnemy, step, trackLength } from './engine';
import { isPrism, mixName, shotStats } from './gems';
import { type LevelData } from './level';
import { BOOK_KEYS, ENDLESS, ENDLESS_LEVEL, heroicLevel, PRISM_KEYS } from './modes';
import { checkItem } from './save';

/** A straight path along row 5, left to right, with the Keep at the end. */
const STRAIGHT: LevelData = {
  id: 'test',
  name: 'Test',
  map: Array(10).fill('................'),
  paths: [[[-1, 5], [15, 5]]],
  startMana: 1000,
  waves: [{ groups: [{ kind: 'walker', count: 1, gap: 0 }] }, { groups: [{ kind: 'walker', count: 1, gap: 0 }] }],
};

describe('the rules', () => {
  it('the Mana Well pays and drops Lucky chests; World 2 gems, the Amplifier and new enemies work', () => {
    const state = newGame(STRAIGHT);
    const start = state.mana;
    act(state, { type: 'well-answer', correct: true });
    act(state, { type: 'well-answer', correct: true });
    expect(state.mana).toBe(start + 2 * MATHS.well.mana);
    act(state, { type: 'well-answer', correct: true }); // third in a row: bonus
    expect(state.mana).toBe(start + 3 * MATHS.well.mana + MATHS.well.streakBonus);
    // Three right is worth what ten right in a row was before the well was cut to three questions.
    expect(state.mana - start).toBe(190);
    expect(state.wellLeft).toBe(0);
    expect(state.stats).toMatchObject({ wellAsked: 3, wellRight: 3 });
    // All three right: the Lucky chest drops a free grade 1 or 2 gem in the bag.
    const free = state.inventory.filter(Boolean);
    expect(free).toHaveLength(1);
    expect(free[0]!.grade).toBeLessThanOrEqual(2);

    const other = newGame(STRAIGHT);
    act(other, { type: 'well-answer', correct: true });
    const before = other.mana;
    act(other, { type: 'well-answer', correct: false });
    expect(other.mana).toBe(before);
    expect(other.wellStreak).toBe(0);
    expect(other.stats).toMatchObject({ wellAsked: 2, wellRight: 1 });
    act(other, { type: 'well-answer', correct: true });
    expect(other.inventory.filter(Boolean)).toHaveLength(0); // one wrong: no chest

    // World 2: purple lightning, the Amplifier, grade 7, and the new enemies' tricks.
    const w1 = newGame(STRAIGHT);
    expect(act(w1, { type: 'create', colour: 'purple' })).toEqual({ ok: false, reason: 'locked' });
    expect(act(w1, { type: 'build', x: 3, y: 4, amp: true })).toEqual({ ok: false, reason: 'locked' });
    const w2 = newGame({ ...STRAIGHT, world: 2 });
    expect(w2.maxGrade).toBe(7);
    act(w2, { type: 'build', x: 3, y: 4 });
    act(w2, { type: 'build', x: 4, y: 4, amp: true });
    expect(ampBoost(w2, w2.towers[0])).toBeCloseTo(0.15);
    expect(act(w2, { type: 'create', colour: 'purple' }).ok).toBe(true);
    // Every gem made goes in the Gem Book list once; the saves check book pages, Heroic and Endless.
    act(w2, { type: 'create', colour: 'purple' });
    expect(w2.stats.made).toEqual(['purple:1']);
    expect(BOOK_KEYS).toHaveLength(174);
    expect(PRISM_KEYS).toEqual([3, 4, 5, 6, 7].map((g) => `red+blue+green+yellow:${g}`));
    expect(checkItem({ type: 'book', keys: ['purple:1', 'red+blue:2'] }, 0).ok).toBe(true);
    expect(checkItem({ type: 'book', keys: ['red+blue:1'] }, 0).ok).toBe(false); // a mix starts at grade 2
    expect(checkItem({ type: 'look', look: 'lighthouse' }, 0).ok).toBe(true);
    expect(checkItem({ type: 'endless', wave: 20, gameSeconds: 30 }, 0).ok).toBe(false); // too quick
    expect(checkItem({ type: 'endless', wave: 20, gameSeconds: 900 }, 0).ok).toBe(true);
    expect(checkItem({ type: 'heroic', levelId: 'level-3', gameSeconds: 1 }, 0).ok).toBe(false);
    expect(heroicLevel(STRAIGHT).toughness).toBeCloseTo(1.35);
    expect(ENDLESS_LEVEL.waves).toHaveLength(ENDLESS.waves);
    const a = spawnEnemy(w2, 'walker', 0, 4);
    const b = spawnEnemy(w2, 'walker', 0, 5);
    const c = spawnEnemy(w2, 'walker', 0, 6);
    hit(w2, a, shotStats({ id: 0, grade: 1, colours: ['purple'] }, 1), ['purple']);
    expect(b.health).toBeLessThan(b.maxHealth);
    expect(c.health).toBeLessThan(c.maxHealth);
    expect(isPrism({ colours: ['red', 'blue', 'green', 'yellow'] })).toBe(true);
    expect(mixName({ colours: ['red', 'blue'] })).toBe('Frostfire');

    // Slimes split, beetles have a shell, bats fly straight and Rockjaw digs under.
    const bent: LevelData = { ...STRAIGHT, world: 2, paths: [[[-1, 1], [8, 1], [8, 8], [15, 8]]] };
    const s = newGame(bent);
    s.phase = 'wave';
    s.spawns = [{ at: 999, kind: 'walker', path: 0 }];
    const slime = spawnEnemy(s, 'slime', 0, 3);
    slime.health = 0;
    step(s);
    expect(s.enemies.filter((e) => e.kind === 'slimeling')).toHaveLength(2);
    const beetle = spawnEnemy(s, 'beetle', 0, 2);
    const plain = { ...shotStats({ id: 0, grade: 1, colours: ['blue'] }, 1), critChance: 0 };
    hit(s, beetle, plain, ['blue']);
    expect(beetle.maxHealth - beetle.health).toBeCloseTo(plain.damage / 2);
    hit(s, beetle, shotStats({ id: 0, grade: 1, colours: ['green'] }, 1), ['green']);
    expect(beetle.shell).toBe(false);
    const bat = spawnEnemy(s, 'bat', 0, 0);
    expect(trackLength(s, bat)).toBeLessThan(s.paths[0].length);
    const mole = spawnEnemy(s, 'mole', 0, s.paths[0].length * 0.44);
    for (let i = 0; i < 60; i++) step(s);
    expect(mole.dug).toBe(true);
  });
});
