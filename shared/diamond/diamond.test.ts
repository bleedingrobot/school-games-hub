import { describe, expect, it } from 'vitest';
import { botLevel } from './bot';
import { DIG_TIERS, FIELD_H, FIRST_BED, FIRST_CAVERN, FOSSIL_TIERS, LAST_BED, LAST_CAVERN, LAST_LEVEL, RARE_GEMS, RARE_IDS, TICKS_PER_SECOND, gemOf, isRare, levelSpec, questionCap, type BoostId, type RareId } from './config';
import { levelKinds, levelResult, playLevel, starterLevel, startLevel, step } from './engine';
import { makeField, rareFor, rareIn } from './field';
import { DIG_MONSTERS, rollMonster, tierChances } from './caverns';
import { applyResult, canStart, digOpen, fossilOpen, measures, newPlayer, newSeason, takeBoosts, type Player } from './progress';
import { ALL_BONES, AMMONITE, BONE_COUNT, LILY_WHITE, RARE_FINDS, bedGoalMet, chanceWords, expectedFinds, findOf, fitQuestion, fractionWords, parseBone, rareFindFor } from './fossils';
import { newFieldAfter } from './server';
import { makeRandom } from './random';
import { FIRST_ASTEROID, LAST_ASTEROID, isAsteroid } from './config';
import { SHOOTING_STAR, STAR_HEART, spaceGoalMet, starChartKinds } from './space';
import { asteroidOpen, nzDate } from './progress';
import { thingAt } from './field';
import { BOSSES, BOSS_QUESTION_CAP, FIRST_BOSS, LAST_BOSS, LAST_ASTEROID as DEEPEST, boostsFor, isLevel } from './config';
import { planBossDrop } from './bot';
import { answer } from './engine';
import { bossOpen, bossesOpen } from './progress';
import { KICK_FLIGHT } from './bosses';

const steady = { wobble: 4, choice: 3, maths: 0.6 };

describe('Diamond Drop rules', () => {
  it('replays a level exactly from its seed, drops, boosts and marks, so the server and the browser agree (Monster Dig caverns and Fossil Dig beds too)', () => {
    fossilDigChecks();
    asteroidChecks();
    bossChecks();
    const boosts: BoostId[][] = [[], ['luckyCharm'], ['strongWinch', 'extraTime'], ['rockBlaster']];
    for (let level = 1; level <= LAST_LEVEL; level++) {
      const seed = 1000 + level * 77;
      const played = botLevel(level, seed, boosts[level % 4], steady, makeRandom(level));
      const input = { level, seed, drops: played.drops, boosts: boosts[level % 4], marks: played.marks, finish: played.finish };
      const replay = playLevel(input);
      expect(replay).toEqual(played.result);
      expect(playLevel(input)).toEqual(replay);
    }

    // Rare gems: each turns up at its own chance in config, at most one a level, near the bottom, clear of everything.
    const n = 40000;
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= n; seed++) {
      const id = rareFor(seed) ?? 'none';
      seen[id] = (seen[id] ?? 0) + 1;
    }
    for (const g of RARE_GEMS) expect(Math.abs((seen[g.id] ?? 0) / n - g.chance)).toBeLessThan(0.005);
    const any = RARE_GEMS.reduce((a, g) => a + g.chance, 0);
    expect(any).toBeLessThan(0.3);
    expect(Math.abs((seen.none ?? 0) / n - (1 - any))).toBeLessThan(0.01);
    let found = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const things = makeField(1 + (seed % LAST_LEVEL), seed);
      expect(things.filter((t) => isRare(t.gem)).length).toBeLessThanOrEqual(1);
      const r = rareIn(things);
      expect(r?.gem ?? null).toBe(rareFor(seed));
      if (!r) continue;
      found++;
      expect(gemOf(r.gem!).value).toBe(RARE_GEMS.find((g) => g.id === r.gem)!.value);
      expect(r.y).toBeGreaterThanOrEqual(380);
      expect(r.y).toBeLessThanOrEqual(FIELD_H - r.r);
      for (const t of things) if (t !== r && !t.crab) expect(Math.hypot(t.x - r.x, t.y - r.y)).toBeGreaterThan(t.r + r.r - 0.001);
    }
    expect(found).toBeGreaterThan(60);
    // A rare gem can be caught, and a level with one replays exactly.
    let caught = 0;
    for (let seed = 1; seed <= 120 && caught < 3; seed++) {
      const level = 3 + (seed % 6);
      if (!rareFor(seed)) continue;
      const played = botLevel(level, seed, [], steady, makeRandom(seed));
      expect(playLevel({ level, seed, drops: played.drops, marks: played.marks, finish: played.finish })).toEqual(played.result);
      if (RARE_IDS.some((id) => (played.result.caught[id] ?? 0) > 0)) caught++;
    }
    expect(caught).toBeGreaterThan(0);

    monsterDigChecks();
  });

  it('slips come only from the seed and the marks; a wrong mark drops the gem; nothing slips past the cap; the first go cannot miss', () => {
    let wrongDrops = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const level = 4 + (seed % 7);
      const { drops } = botLevel(level, seed, [], steady, makeRandom(seed));
      const held = playLevel({ level, seed, drops, marks: Array(8).fill(true) });
      const dropped = playLevel({ level, seed, drops, marks: [] });
      // The first slip is the same catch at the same moment whatever the marks.
      if (held.slips.length) expect(dropped.slips[0]).toMatchObject({ catchNo: held.slips[0].catchNo, tick: held.slips[0].tick, slot: 0 });
      for (const r of [held, dropped]) expect(r.questions).toBeLessThanOrEqual(questionCap(level));
      for (const slip of dropped.slips) {
        expect(slip.held).toBe(false);
        expect(slip.landed).toBeDefined();
        wrongDrops++;
      }
    }
    expect(wrongDrops).toBeGreaterThan(0);
    // With every answer wrong, once the questions run out the gems come up, so the Heart Diamond can still be found.
    let found = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const { result: r, marks } = botLevel(LAST_LEVEL, seed, [], { wobble: 2, choice: 1, maths: 0 }, makeRandom(seed));
      expect(marks.every((m) => m === false)).toBe(true);
      expect(r.questions).toBeLessThanOrEqual(questionCap(LAST_LEVEL));
      if (r.diamond) found++;
    }
    expect(found).toBeGreaterThan(0);
    // The guided first go: wherever the slow swing is when Drop is pressed, the first catch is the big quartz.
    for (let seed = 1; seed <= 1000; seed++) {
      const s = starterLevel(seed);
      const wait = (seed * 37) % 120;
      for (let t = 0; t < wait; t++) step(s);
      step(s, 'drop');
      while (s.phase === 'out') step(s);
      expect(s.shots[0].grabbed).toBe(0);
    }
  });

  it('passing, stars, and one new level a day across New Zealand midnight', () => {
    // Stars from a level's end: none if not passed, 1 for passing, 2 with 15 seconds left, 3 with every kind too.
    const s = startLevel(3, 5);
    const end = s.endTick;
    s.tick = end;
    s.banked = levelSpec(3).target - 1;
    expect(levelResult(s)).toMatchObject({ passed: false, stars: 0 });
    s.banked = levelSpec(3).target;
    s.passTick = end - 10 * TICKS_PER_SECOND;
    s.leftAtPass = 10 * TICKS_PER_SECOND;
    expect(levelResult(s).stars).toBe(1);
    s.passTick = end - 15 * TICKS_PER_SECOND;
    s.leftAtPass = 15 * TICKS_PER_SECOND;
    expect(levelResult(s).stars).toBe(2);
    for (const k of levelKinds(3)) s.caught[k] = 1;
    expect(levelResult(s)).toMatchObject({ passed: true, stars: 3 });

    // Pinned clock (NZ daylight time is UTC+13 in November): pass level 1 at 11:50 pm on 3 November, NZ time.
    const at = (iso: string) => new Date(iso);
    const lateTuesday = at('2026-11-03T10:50:00Z');
    const beforeMidnight = at('2026-11-03T10:59:00Z');
    const afterMidnight = at('2026-11-03T11:01:00Z');
    const win = { ...levelResult(startLevel(1, 9)), passed: true, stars: 1 as const };
    let p: Player = newPlayer();
    expect(canStart(p, 1, lateTuesday)).toBe(true);
    expect(canStart(p, 2, lateTuesday)).toBe(false);
    const first = applyResult(p, win, lateTuesday);
    p = first.player;
    expect(first.newLevel).toBe(true);
    expect(p.deepest).toBe(1);
    expect(canStart(p, 1, beforeMidnight)).toBe(true);
    expect(canStart(p, 2, beforeMidnight)).toBe(false);
    // A pass of level 2 sneaked in before midnight doesn't count as a new level.
    expect(applyResult(p, { ...win, level: 2 }, beforeMidnight).player.deepest).toBe(1);
    expect(canStart(p, 2, afterMidnight)).toBe(true);
    expect(canStart(p, 3, afterMidnight)).toBe(false);
    p = applyResult(p, { ...win, level: 2 }, afterMidnight).player;
    expect(p.deepest).toBe(2);
    expect(canStart(p, 3, afterMidnight)).toBe(false);

    // The rare gem collection is kept for good: counts, first date, new pages, and through a New Season.
    const rareDay = new Date('2026-11-18T01:00:00Z');
    const rareBase = { ...levelResult(startLevel(1, 9)), passed: true, stars: 1 as const };
    const caughtOf = (id: RareId) => ({ ...rareBase, caught: { ...rareBase.caught, [id]: 1 } });
    const firstRare = applyResult(newPlayer(), caughtOf('frostCrystal'), rareDay);
    expect(firstRare.newRare).toEqual(['frostCrystal']);
    expect(firstRare.player.lifetime.rare?.frostCrystal).toEqual({ count: 1, first: '2026-11-18' });
    const againRare = applyResult(firstRare.player, caughtOf('frostCrystal'), new Date('2026-11-19T01:00:00Z'));
    expect(againRare.newRare).toEqual([]);
    expect(againRare.player.lifetime.rare?.frostCrystal).toEqual({ count: 2, first: '2026-11-18' });
    const phoenix = applyResult(againRare.player, caughtOf('phoenixGem'), rareDay).player;
    expect(measures(phoenix)).toMatchObject({ diamond_rare_kinds: 2, diamond_rare_total: 3, diamond_phoenix: 1 });
    expect(phoenix.gemBook.frostCrystal).toBeUndefined();
    const nextSeason = newSeason(phoenix);
    expect(nextSeason.lifetime.rare).toEqual(phoenix.lifetime.rare);
    expect(nextSeason.gemBook).toEqual({});
  });

  it('on an unlimited day a second new level opens and counts, with no hub points; a normal day still refuses', () => {
    const day = new Date('2026-11-03T10:50:00Z');
    const win = { ...levelResult(startLevel(1, 9)), passed: true, stars: 3 as const };
    const first = applyResult(newPlayer(), win, day, true);
    expect(first.points).toBeGreaterThan(0);
    const p = first.player;
    expect(canStart(p, 2, day)).toBe(false);
    expect(canStart(p, 2, day, true)).toBe(true);
    expect(applyResult(p, { ...win, level: 2 }, day).player.deepest).toBe(1);
    const second = applyResult(p, { ...win, level: 2 }, day, true);
    expect(second).toMatchObject({ newLevel: true, points: 0 });
    expect(second.player.deepest).toBe(2);
    expect(second.coins).toBe(win.coins);
  });
});

/** The Monster Dig (docs/DIAMOND-MONSTERS-PLAN.md): opens for good with the diamond, buries monsters at their tier odds, replays exactly and fills a book New Season keeps. */
function monsterDigChecks() {
  {
    const day = new Date('2026-11-25T01:00:00Z');
    const next = new Date('2026-11-26T01:00:00Z');
    // Locked until the Heart Diamond has been caught, then open even after New Season.
    let p: Player = newPlayer();
    expect(canStart(p, FIRST_CAVERN, day)).toBe(false);
    p = { ...p, lifetime: { ...p.lifetime, found: 1 } };
    p = newSeason(p);
    expect(canStart(p, FIRST_CAVERN, day)).toBe(true);
    expect(canStart(p, FIRST_CAVERN + 1, day)).toBe(false);
    expect(digOpen(p)).toBe(true);

    // The tier table is the real odds, with nothing ultra before cavern 18 and the Lure making rarer tiers likelier.
    const n = 30000;
    const count = (level: number, lure: boolean) => {
      const seen: Record<string, number> = {};
      const rng = makeRandom(level + (lure ? 99 : 0));
      for (let i = 0; i < n; i++) { const t = rollMonster(rng, level, lure).tier; seen[t] = (seen[t] ?? 0) + 1; }
      return seen;
    };
    const plain = count(17, false);
    const odds = tierChances(17);
    for (const t of DIG_TIERS) expect(Math.abs((plain[t] ?? 0) / n - odds[t])).toBeLessThan(0.01);
    expect(plain.ultra ?? 0).toBe(0);
    expect((count(17, true).rare ?? 0) / n).toBeGreaterThan(odds.rare + 0.03);
    expect(DIG_MONSTERS.length).toBe(75);

    // Every cavern buries its monsters, can be passed, and replays exactly (with the Net and the Lure too).
    for (const level of [FIRST_CAVERN, 15, LAST_CAVERN]) {
      const boosts: BoostId[] = level === 15 ? ['monsterNet', 'monsterLure'] : [];
      const seed = 4242 + level;
      expect(makeField(level, seed).filter((t) => t.kind === 'monster').length).toBeGreaterThanOrEqual(levelSpec(level).cavern!.monsters - 1);
      const played = botLevel(level, seed, boosts, { wobble: 2, choice: 1, maths: 0.9 }, makeRandom(level));
      expect(played.result.monsters.length).toBeGreaterThan(0);
      expect(playLevel({ level, seed, drops: played.drops, boosts, marks: played.marks, finish: played.finish })).toEqual(played.result);
    }
    // Cavern boosts are only on sale in the caverns.
    expect(takeBoosts({ ...p, coins: 999 }, 3, ['monsterLure']).ok).toBe(false);
    expect(takeBoosts({ ...p, coins: 999 }, FIRST_CAVERN, ['monsterLure']).ok).toBe(true);

    // A pass fills the book, moves one cavern deeper (one a day) and New Season keeps the book.
    const result = { ...playLevel({ level: FIRST_CAVERN, seed: 1, drops: [] }), passed: true, stars: 1 as const,
      monsters: [{ species: 'digibud-1', shiny: false }, { species: 'digibud-1', shiny: true }] };
    const a = applyResult(p, result, day);
    expect(a.newLevel).toBe(true);
    expect(a.newMonsters).toEqual(['digibud-1', 'digibud-1-shiny']);
    expect(a.player.lifetime.monsters?.['digibud-1']).toEqual({ count: 2, first: '2026-11-25', shiny: 1, shinyFirst: '2026-11-25' });
    expect(a.player.caves?.deepest).toBe(1);
    expect(a.player.deepest).toBe(0);
    expect(canStart(a.player, FIRST_CAVERN + 1, day)).toBe(false);
    expect(canStart(a.player, FIRST_CAVERN + 1, next)).toBe(true);
    expect(measures(a.player).diamond_monster_kinds).toBe(1);
    const fresh = newSeason(a.player);
    expect(fresh.lifetime.monsters?.['digibud-1']?.count).toBe(2);
    expect(fresh.caves).toBeUndefined();
  }
}

/** Fossil Dig: beds replay exactly, open after cavern 10 for good, fill the Museum, and ask fair Fit the bone questions (run inside the replay test, for the test budget). */
function fossilDigChecks() {
  {
    // Replays agree in every bed, with the bed boosts on.
    for (let level = FIRST_BED; level <= LAST_BED; level++) {
      const seed = 5000 + level * 31;
      const boosts: BoostId[] = level % 2 ? ['fossilBrush'] : ['digMap', 'luckyCharm'];
      const played = botLevel(level, seed, boosts, steady, makeRandom(level));
      const input = { level, seed, drops: played.drops, boosts, marks: played.marks, finish: played.finish };
      expect(playLevel(input)).toEqual(played.result);
      const field = makeField(level, seed);
      const bed = levelSpec(level).bed!;
      // Fossils come from their own stream: the rest of the field is the same as with none.
      expect(field.filter((t) => t.kind !== 'fossil').length).toBeGreaterThan(0);
      expect(field.filter((t) => t.kind === 'fossil' && !t.fossil?.find).length).toBe(bed.fossils + (bed.goal.megalodon ? 1 : 0));
      if (bed.goal.megalodon) expect(field.some((t) => t.fossil?.deep && t.fossil.bone.startsWith('megalodon-'))).toBe(true);
      if (bed.goal.atLeast) expect(field.some((t) => t.fossil && t.fossil.bone !== AMMONITE && FOSSIL_TIERS.indexOf(t.fossil.tier) >= FOSSIL_TIERS.indexOf(bed.goal.atLeast!))).toBe(true);
      // Only skeletons that live this deep turn up.
      for (const t of field) if (t.fossil && t.fossil.bone !== AMMONITE && !t.fossil.find) expect(parseBone(t.fossil.bone)!.skeleton.from).toBeLessThanOrEqual(level);
      // At most one Rare Bone Book find, never one too deep for this bed, and the field without it is the field before the book.
      const finds = field.filter((t) => t.fossil?.find);
      expect(finds.length).toBeLessThanOrEqual(1);
      for (const t of finds) expect(findOf(t.fossil!.bone)!.from).toBeLessThanOrEqual(level);
    }
    // Rare finds: chances add to 26%, each turns up about as often as its page says, only from its bed down.
    expect(RARE_FINDS.reduce((n, f) => n + f.chance, 0)).toBeCloseTo(0.26);
    for (const f of RARE_FINDS) expect(Math.abs(1 / f.chance - f.oneIn)).toBeLessThan(1);
    const seen: Record<string, number> = {};
    for (let i = 0; i < 4000; i++) { const f = rareFindFor(makeRandom(i).fraction(), LAST_BED); if (f) seen[f.id] = (seen[f.id] ?? 0) + 1; }
    expect(seen.moaEgg / 4000).toBeGreaterThan(0.06);
    expect(seen.moaEgg / 4000).toBeLessThan(0.1);
    expect(rareFindFor(0.001, FIRST_BED)).toBeNull(); // the Lily White Bone's slice, too shallow
    expect(rareFindFor(0.001, LAST_BED)!.id).toBe(LILY_WHITE);
    expect(newFieldAfter({ passed: false, caught: {}, monsters: [], fossils: [{ bone: 'trilobite' }] })).toBe(true);
    expect(newFieldAfter({ passed: false, caught: {}, monsters: [], fossils: [{ bone: 'moa-1' }] })).toBe(false);
    expect(chanceWords(findOf('moaEgg')!)).toBe('8% = 8/100 ≈ 1 in 12 goes');
    expect(chanceWords(findOf(LILY_WHITE)!)).toBe('0.5% = 5/1000 ≈ 1 in 200 goes');
    expect(BONE_COUNT).toBe(73);
    expect(bedGoalMet({ count: 2, skeletons: 2 }, [{ bone: 'moa-1' }, { bone: 'moa-2' }])).toBe(false);
    expect(bedGoalMet({ count: 2, skeletons: 2 }, [{ bone: 'moa-1' }, { bone: 'haast-2' }])).toBe(true);
    expect(bedGoalMet({ count: 0, megalodon: true }, [{ bone: 'trex-1' }])).toBe(false);

    // Locked until the last cavern is passed; then open for good, even after New Season.
    const day = new Date('2026-12-07T00:00:00+13:00');
    let p: Player = { ...newPlayer(), lifetime: { ...newPlayer().lifetime, found: 1 } };
    expect(fossilOpen(p)).toBe(false);
    expect(canStart(p, FIRST_BED, day)).toBe(false);
    p = { ...p, caves: { deepest: 9, newDate: '2026-12-01', stars: Array(10).fill(1) } };
    const last = playLevel({ level: LAST_CAVERN, seed: 1, drops: [] });
    p = applyResult(p, { ...last, passed: true, stars: 1 }, day).player;
    expect(p.lifetime.caveBest).toBe(10);
    expect(fossilOpen(newSeason(p))).toBe(true);
    expect(canStart(newSeason(p), FIRST_BED, day)).toBe(true);
    expect(canStart(newSeason(p), FIRST_BED + 1, day)).toBe(false);

    // Bones fill the Museum (kept for good), a Golden Ammonite counts on its own, and the first fossil gives points.
    const tomorrow = new Date('2026-12-08T00:00:00+13:00');
    const dug = { ...playLevel({ level: FIRST_BED, seed: 3, drops: [] }), passed: true, stars: 1 as const, fossils: [{ bone: 'moa-1' }, { bone: 'moa-1' }, { bone: AMMONITE }, { bone: 'moaEgg' }] };
    const a = applyResult(p, dug, tomorrow);
    expect(a.newBones).toEqual(['moa-1']);
    expect(a.player.lifetime.fossils!['moa-1']).toEqual({ count: 2, first: '2026-12-08' });
    expect(a.player.lifetime.ammonites).toBe(1);
    // A rare find fills its Rare Bone Book page (not the Museum), and bed goes are counted for the "you'd expect" line.
    expect(a.newFinds).toEqual(['moaEgg']);
    expect(a.player.lifetime.finds!.moaEgg).toEqual({ count: 1, first: '2026-12-08' });
    expect(a.player.lifetime.bedGoes![0]).toBe(1);
    expect(expectedFinds(findOf('moaEgg')!, [25])).toBeCloseTo(2);
    expect(expectedFinds(findOf('raptorClaw')!, [25, 0, 0, 0, 50])).toBeCloseTo(1);
    expect(measures(newSeason(a.player)).diamond_find_kinds).toBe(1);
    expect(a.player.beds!.deepest).toBe(1);
    expect(a.points).toBe(2 + 1 + 3);
    expect(measures(a.player).diamond_fossil_half).toBe(1);
    expect(measures(newSeason(a.player)).diamond_fossil_bones).toBe(1);

    // Fit the bone: the same question every time it's asked, the right sum, and a choice answered by its number.
    expect(fitQuestion('trex-3', 5, 3)).toEqual(fitQuestion('trex-3', 5, 3));
    expect(fitQuestion('trex-3', 5, 3)!.answer).toBe(1); // 4/8 is the same as 1/2
    expect(fitQuestion('trex-3', 5, 2)!.answer).toBe(3); // 2/8 + 1/8 = 3/8
    expect(fitQuestion('mosasaur-1', 3, 2)!.answer).toBe(3); // three sixths
    for (const bone of ALL_BONES) {
      const q = fitQuestion(bone, 8, 0)!;
      expect(q.choices).toHaveLength(2);
      expect([1, 2]).toContain(q.answer);
    }
    expect(fitQuestion('nope-1', 5, 0)).toBeNull();
    expect(fractionWords(4, 8)).toBe('4/8 = 1/2');
  }
}

/**
 * Asteroid Mine: levels 1 to 30 dig exactly the fields they did before it (new random streams only), asteroid levels replay
 * exactly with everything moving, and the mine opens after bed 30 for good and fills a Star Chart (run inside the replay test).
 */
function asteroidChecks() {
  {
    const fnv = (s: string, h: number) => { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
    let h = 2166136261;
    for (let level = 1; level <= LAST_BED; level++) for (let seed = 1; seed <= 6; seed++) h = fnv(JSON.stringify(makeField(level, seed * 7919 + level)), h);
    let lure = 2166136261;
    for (let level = 1; level <= LAST_BED; level++) lure = fnv(JSON.stringify(makeField(level, 99 + level, true)), lure);
    // Hashes of every field before the Asteroid Mine (main, 17 Dec 2026): a change here would move pupils' gems.
    expect([h, lure]).toEqual([3544012407, 1934719228]);

    // Every asteroid level replays exactly, things move (and stay inside the claw's reach), with the asteroid boosts on.
    for (let level = FIRST_ASTEROID; level <= LAST_ASTEROID; level++) {
      const seed = 7000 + level * 13;
      const boosts: BoostId[] = level % 2 ? ['tractorBeam'] : ['starScanner', 'luckyCharm'];
      const played = botLevel(level, seed, boosts, steady, makeRandom(level));
      expect(playLevel({ level, seed, drops: played.drops, boosts, marks: played.marks, finish: played.finish })).toEqual(played.result);
      const field = makeField(level, seed);
      const spec = levelSpec(level).asteroid!;
      expect(field.filter((t) => t.kind === 'space').length).toBeGreaterThanOrEqual(spec.finds - 1);
      const moving = field.filter((t) => t.move);
      expect(moving.length).toBeGreaterThan(0);
      for (const t of moving) for (const tick of [0, 450, 1200, 2400]) {
        const at = thingAt(t, tick);
        expect(Math.abs(at.x - 500)).toBeLessThanOrEqual(2.2 * (at.y - 40) + 0.01);
        expect(at.y).toBeLessThanOrEqual(FIELD_H);
      }
      if (spec.heart) expect(field.filter((t) => t.space?.id === STAR_HEART && t.space.deep)).toHaveLength(1);
    }
    expect(isAsteroid(LAST_BED)).toBe(false);
    expect(questionCap(LAST_ASTEROID)).toBe(8);
    expect(spaceGoalMet({ count: 2, kinds: 2 }, [{ id: 'moonGlass' }, { id: SHOOTING_STAR }])).toBe(false);
    expect(spaceGoalMet({ count: 1, atLeast: 'rare' }, [{ id: 'nebulaOpal' }])).toBe(true);

    // Locked until bed 30 is passed; then open for good, after New Season too; finds fill the Star Chart.
    const day = new Date('2026-12-17T00:00:00+13:00');
    let p: Player = { ...newPlayer(), beds: { deepest: 9, newDate: '2026-12-10', stars: Array(10).fill(1) } };
    p = { ...p, lifetime: { ...p.lifetime, caveBest: 10 } };
    expect(canStart(p, FIRST_ASTEROID, day)).toBe(false);
    p = applyResult(p, { ...playLevel({ level: LAST_BED, seed: 1, drops: [] }), passed: true, stars: 1 }, day).player;
    expect(p.lifetime.bedBest).toBe(10);
    expect(asteroidOpen(newSeason(p))).toBe(true);
    const next = new Date('2026-12-18T00:00:00+13:00');
    expect(canStart(newSeason(p), FIRST_ASTEROID, next)).toBe(true);
    expect(canStart(newSeason(p), FIRST_ASTEROID + 1, next)).toBe(false);
    const found = { ...playLevel({ level: FIRST_ASTEROID, seed: 2, drops: [] }), passed: true, stars: 1 as const, space: [{ id: 'ironMeteorite' }, { id: 'ironMeteorite' }, { id: SHOOTING_STAR }] };
    const a = applyResult(p, found, next);
    expect(a.newSpace).toEqual(['ironMeteorite']);
    expect(a.player.lifetime.space!.ironMeteorite).toEqual({ count: 2, first: nzDate(next) });
    expect(a.player.lifetime.shootingStars).toBe(1);
    expect(a.player.rocks!.deepest).toBe(1);
    expect(a.points).toBe(2 + 1 + 3);
    expect(starChartKinds(newSeason(a.player))).toBe(1);
    expect(measures(a.player)).toMatchObject({ diamond_space_kinds: 1, diamond_space_shooting: 1 });
  }
}

/**
 * Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): levels 1 to 40 lay out and play exactly as before it, fights replay exactly
 * with the boss, its spots and its rocks moving, Strike! questions stop at 12 (then hits count on their own), each boss
 * opens after its part's last level for good, and one win a day per boss counts for the chest (run inside the replay test).
 */
function bossChecks() {
  {
    const fnv = (s: string, h: number) => { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
    let h = 2166136261, lure = 2166136261, play = 2166136261;
    for (let level = 1; level <= DEEPEST; level++) {
      for (let seed = 1; seed <= 6; seed++) h = fnv(JSON.stringify(makeField(level, seed * 7919 + level)), h);
      lure = fnv(JSON.stringify(makeField(level, 99 + level, true)), lure);
      play = fnv(JSON.stringify(botLevel(level, 555 + level, [], { wobble: 4, choice: 3, maths: 0.6 }, makeRandom(level)).result), play);
    }
    // Hashes of every field (and a bot's go) on levels 1 to 40 before Burrow Boss (17 Dec 2026): a change here would move pupils' gems.
    expect([h, lure, play]).toEqual([3164042848, 692762146, 388188277]);

    expect([isLevel(LAST_BOSS), isLevel(LAST_BOSS + 1), isLevel(DEEPEST + 1), boostsFor(FIRST_BOSS).length, questionCap(FIRST_BOSS)]).toEqual([true, false, false, 0, BOSS_QUESTION_CAP]);
    for (const spec of BOSSES) {
      const level = spec.level;
      const seed = 9100 + level;
      const played = botLevel(level, seed, [], steady, makeRandom(level));
      expect(playLevel({ level, seed, drops: played.drops, marks: played.marks, finish: played.finish })).toEqual(played.result);
      const field = makeField(level, seed);
      expect(field.filter((t) => t.kind === 'boss')).toHaveLength(1);
      expect(field.filter((t) => t.kind === 'spot')).toHaveLength(3);
      // Kicked rocks can't be touched before they're kicked, and land inside the claw's reach.
      for (const t of field.filter((x) => x.kick)) {
        const at = thingAt(t, t.kick!.at + KICK_FLIGHT);
        expect(Math.abs(at.x - 500)).toBeLessThanOrEqual(2.2 * (at.y - 40) + 0.01);
        expect(t.kick!.at).toBeGreaterThan(0);
      }
      expect(played.result.boss).toMatchObject({ health: spec.boss!.health });
      expect(played.result.stars).toBeLessThanOrEqual(1);
    }

    // A sharp bot strikes over and over. Every answer wrong: 12 questions, then each strike is a hit on its own.
    const sharp = { wobble: 0, choice: 1, maths: 0 };
    const level = FIRST_BOSS + 3;
    const s = startLevel(level, 77);
    let press = -1;
    while (s.phase !== 'done') {
      if (s.phase === 'question') { answer(s, false); continue; }
      if (s.phase === 'swing' && press < s.tick) press = s.tick + planBossDrop(s, sharp, makeRandom(s.tick));
      step(s, s.phase === 'swing' && press === s.tick ? 'drop' : null);
    }
    const r = levelResult(s);
    expect(r.questions).toBe(BOSS_QUESTION_CAP);
    expect(r.held).toBe(0);
    expect(r.boss!.hits).toBe(r.boss!.free);
    expect(r.boss!.free).toBeGreaterThan(0);
    expect(r.shots.filter((x) => x.strike).length).toBe(BOSS_QUESTION_CAP + r.boss!.free);

    // Each boss opens after its part's last level, for good (New Season too).
    let p: Player = newPlayer();
    expect(bossesOpen(p)).toEqual([]);
    expect(canStart(p, FIRST_BOSS, new Date())).toBe(false);
    p = { ...p, lifetime: { ...p.lifetime, found: 1, caveBest: 10, bedBest: 10 } };
    expect(bossesOpen(newSeason(p))).toEqual(['grumble', 'wriggla', 'bonejaw']);
    const day = new Date('2026-12-18T00:00:00+13:00');
    p = { ...p, rocks: { deepest: 9, newDate: '2026-12-10', stars: Array(10).fill(1) } };
    p = applyResult(p, { ...playLevel({ level: LAST_ASTEROID, seed: 1, drops: [] }), passed: true, stars: 1 }, day).player;
    expect(p.lifetime.rockBest).toBe(10);
    expect(bossOpen(newSeason(p), 'moleKing')).toBe(true);
    expect(canStart(newSeason(p), LAST_BOSS, day)).toBe(true);

    // One counted win a day per boss: the chest, the claw look and points the first time; a rematch keeps a share.
    const win = (left: number) => ({ ...playLevel({ level: FIRST_BOSS, seed: 3, drops: [] }), passed: true, coins: 100, boss: { hits: 6, free: 0, health: 6, left: left * TICKS_PER_SECOND } });
    const a = applyResult(p, win(20), day);
    expect(a.boss).toMatchObject({ id: 'grumble', counted: true, first: true, seconds: 70 });
    expect([a.coins, a.points, a.newLevel]).toEqual([100, 5, false]);
    expect(a.earned).toContain('mole-paw');
    expect(a.player.lifetime.bosses!.grumble).toEqual({ wins: 1, best: 70, last: nzDate(day) });
    const b = applyResult(a.player, win(35), day);
    expect(b.boss).toMatchObject({ counted: false, first: false, record: true, seconds: 55 });
    expect([b.coins, b.points]).toEqual([12, 0]);
    expect(measures(b.player)).toMatchObject({ diamond_boss_kinds: 1, diamond_boss_mole: 1, diamond_boss_speed: 1, diamond_boss_king: 0 });
    expect(applyResult(b.player, win(1), new Date('2026-12-19T00:00:00+13:00')).boss).toMatchObject({ counted: true, record: false });
    const lost = applyResult(b.player, { ...playLevel({ level: FIRST_BOSS, seed: 4, drops: [] }), coins: 50 }, day);
    expect([lost.coins, lost.boss?.won, lost.player.lifetime.bosses!.grumble!.wins]).toEqual([6, false, 2]);
    expect(newSeason(b.player).lifetime.bosses!.grumble!.wins).toBe(2);
  }
}
