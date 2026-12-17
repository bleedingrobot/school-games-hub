// Deepglow's rules and server (docs/plans/deepglow/CONTRACT.md). The bot plays every floor (a few seconds in all), so the tests
// prove each floor can be cleared with the starting camp (each hero) in Gentle mode and a mid camp in normal mode, every answer
// right or wrong, floors 1 to 3 with the starting camp in normal mode, and that a replay of the encoded inputs gives the same
// state. The 12 deeper floors (13 to 24) build, are floor k's rooms one tier harder, are cleared by the bot (mid camp Gentle,
// strong camp normal), open only after floor 12 one a day, and old saves read the same. The server test uses memoryServices. Two tests (as Falcon's): the game's budget is 8 across rules, server function and screens.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botDecide, botRun, midLoadout, newMemo, strongLoadout } from './bot';
import { buyUpgrade, equipItem, loadoutFrom, pickHero, salvage, salvageAll, startLoadout, statsOf, unequip, type Loadout } from './camp';
import {
  addRun, betterItem, deeperCleared, deeperOpen, emptyProgress, floorOpen, gemsLeftToday, goDownLine, golds, nextStep, opensTomorrow, readProgress,
  type Progress, type RunSummary,
} from './collection';
import { BAG_SIZE, BOSSES, BOSS_STUN_HIT, CRITTERS, DEEP, FLOOR_HP_GROWTH, CHEST_CONSOLATION, DOOR_TRIES, FIRST_RUN_FLOOR, GEMS_A_DAY, MAX_INPUT_TEXT, MAX_RUN_STEPS, POTION, QUIT, SKILL_1, TELEGRAPH_S } from './config';
import {
  BOSS_TARGET, bossBar, decodeInputs, encodeInputs, makeTap, medalFor, newRun, replayRun, resolveQuestion, stateKey, stepRun, tapTile, type RunState,
} from './engine';
import { ALL_FLOORS, buildCourse, checkCourse, DEEPER, floorById, FLOORS, floorTitle, type Course } from './floors';
import { HERO_IDS, type HeroId } from './heroes';
import { rarityWeights, rollLoot, salvageValue, type Item } from './loot';
import { rightFrom, slotOf, slotPlan } from './maths';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleDeepglow, makeAskQuestion, makeRunQuestions, type FinishReply, type StartReply } from './server';

/** Plays with the bot until the first question, then returns (the run is paused). */
function toQuestion(course: Course, loadout: Loadout, until: (s: RunState) => boolean, opts: { maths?: boolean; firstRun?: boolean } = {}) {
  const s = newRun(course, loadout, { seed: '424242', ...opts });
  const memo = newMemo();
  while (s.outcome === 'playing' && !until(s) && s.step < MAX_RUN_STEPS) {
    stepRun(course, s, s.step % 5 === 0 ? botDecide(course, s, memo) : 0);
    if (s.pending && !until(s)) resolveQuestion(course, s, true);
  }
  return s;
}

/** The rules checks: all 12 floors build (doors on the only way, chests and critters on the floor) and the bot clears each one
 * (Gentle with every hero and the starting camp, normal with a mid camp, answers right and wrong; floors 1 to 3 with the starting
 * camp); replays match; questions pause the run; maths off; first run; inputs; loot; Smith, bag and hero; one new floor a day. */
function rulesChecks(): void {
  {
    {
      expect(FLOORS.map((f) => [f.n, f.cave, f.rooms, f.chests, f.boss ?? null])).toEqual([
        [1, 1, 5, 3, null], [2, 1, 6, 3, null], [3, 1, 7, 3, null], [4, 1, 7, 4, 'king'], [5, 2, 7, 3, null], [6, 2, 8, 3, null], [7, 2, 8, 4, null],
        [8, 2, 8, 4, 'wyrm'], [9, 3, 8, 4, null], [10, 3, 9, 4, null], [11, 3, 9, 4, null], [12, 3, 9, 4, 'golem'],
      ]);
      const sizes = new Set<string>();
      for (const def of FLOORS) {
        const course = buildCourse(def);
        expect(checkCourse(course), `floor ${def.n}`).toEqual([]);
        expect(course.map.w * course.map.h).toBeLessThanOrEqual(48 * 48);
        for (const r of course.map.rooms) sizes.add(`${r.w}x${r.h}`);
        expect(slotPlan(course).total).toBe(def.chests + DOOR_TRIES * def.doors + (def.boss ? (def.boss === 'king' ? 1 : 2) : 0));
        // Gentle only changes the scales, not the floor.
        expect(buildCourse(def, true).critters).toEqual(course.critters);
    }
      expect(sizes.size).toBeGreaterThan(20);

      const plays: Array<[string, (h: HeroId) => Loadout, boolean, boolean, number]> = [
        ['start gentle', startLoadout, true, true, 12], ['start gentle wrong', startLoadout, true, false, 12],
        ['mid normal', midLoadout, false, true, 12], ['mid normal wrong', midLoadout, false, false, 12], ['start normal', startLoadout, false, true, 3],
      ];
      const seconds: number[] = [];
      for (const def of FLOORS) {
        for (const [label, camp, gentle, right, upTo] of plays) {
          if (def.n > upTo) continue;
          // Every hero in Gentle (right answers) and normal with the starting camp; one hero per floor for the others.
          const heroes = label === 'start gentle' || label === 'start normal' ? HERO_IDS : [HERO_IDS[(def.n + label.length) % 3]];
          for (const hero of heroes) {
            const course = buildCourse(def, gentle);
            const loadout = camp(hero);
            const what = `floor ${def.n} ${label} ${hero}`;
            // The starting camp in normal mode plays like a slow pupil: one decision a second.
            const run = botRun(course, loadout, { right, seed: `9${def.n}0${hero.length}`, every: label === 'start normal' ? 30 : 5 });
            expect(run.state.outcome, what).toBe('cleared');
            if (label === 'start gentle') seconds.push(run.state.step / 30);
            expect(run.state.chestsOpen.every(Boolean), what).toBe(true);
            expect(run.state.chestRight.every((r) => r === right), what).toBe(true);
            // Sent as text and replayed with the same answers: the same run (the server's check).
            const replay = replayRun(course, loadout, decodeInputs(encodeInputs(run.cmds)) ?? [], run.rights, { seed: `9${def.n}0${hero.length}` });
            expect([replay.valid, stateKey(replay.state)], what).toEqual([true, stateKey(run.state)]);
          }
        }
    }
      // Floors are worth a few minutes of play, not seconds and not ages (the bot is quicker than a pupil and questions pause it).
      expect(Math.min(...seconds)).toBeGreaterThan(30);
      expect(Math.max(...seconds)).toBeLessThan(300);
      // Medals: gold needs normal mode; Gentle tops out at silver.
      const one = buildCourse(FLOORS[0]);
      expect(medalFor(botRun(one, midLoadout()).state, one)).toBe('gold');
      const gentleOne = buildCourse(FLOORS[0], true);
      expect(medalFor(botRun(gentleOne, startLoadout()).state, gentleOne)).toBe('silver');
    }
    {
      const c4 = buildCourse(FLOORS[3]);
      const plan = slotPlan(c4);
      // A chest: the run waits (no steps) until the answer; right gives the loot the server would roll; wrong a few gems.
      const atChest = toQuestion(c4, midLoadout(), (s) => s.pending?.kind === 'chest');
      const p = atChest.pending!;
      expect(p.slot).toBe(slotOf(plan, 'chest', p.index));
      const frozen = stateKey(atChest);
      expect(stepRun(c4, atChest, makeTap(1, 1))).toEqual([]);
      expect(stateKey(atChest)).toBe(frozen);
      const wrongCopy: RunState = JSON.parse(JSON.stringify(atChest));
      resolveQuestion(c4, atChest, true);
      expect(atChest.loot).toEqual([rollLoot('424242', p.index, 4, false)]);
      const gems = wrongCopy.gems;
      resolveQuestion(c4, wrongCopy, false);
      expect([wrongCopy.loot.length, wrongCopy.gems - gems, wrongCopy.chestRight[p.index]]).toEqual([0, CHEST_CONSOLATION, false]);
      // A rune door: three wrong tries (slots c + 3k + try), then it opens anyway; a right answer opens it at once.
      const atDoor = toQuestion(c4, midLoadout(), (s) => s.pending?.kind === 'door');
      const slots: number[] = [];
      while (atDoor.pending) {
        slots.push(atDoor.pending.slot);
        resolveQuestion(c4, atDoor, false);
    }
      expect([slots, atDoor.doorsOpen[0], atDoor.doorTries[0]]).toEqual([[plan.chests, plan.chests + 1, plan.chests + 2], true, DOOR_TRIES]);
      // The boss: it wakes in its room, shows each ring before it lands, and at its phase line it is stunned with a question;
      // right takes a quarter of its health; the boss chest stays shut until it falls.
      const atBoss = toQuestion(c4, midLoadout(), (s) => s.pending?.kind === 'boss');
      const b = atBoss.boss!;
      expect([b.hp, atBoss.pending!.slot, bossBar(atBoss)?.lines]).toEqual([b.maxHp / 2, slotOf(plan, 'boss', 0), [0.5]]);
      resolveQuestion(c4, atBoss, true);
      expect([b.hp, b.phase]).toEqual([b.maxHp / 2 - b.maxHp * BOSS_STUN_HIT, 1]);
      const ringed = toQuestion(c4, midLoadout(), (s) => !!s.boss && s.boss.tele.length > 0);
      const ring = ringed.boss!.tele[0];
      expect([ring.kind, ring.at - ringed.step]).toEqual(['bonk', Math.round(TELEGRAPH_S * 30)]);
      expect(ringed.chestsOpen[c4.chests.length - 1]).toBe(false);
      // Maths off: nothing waits, every chest gives loot.
      const off = botRun(c4, midLoadout(), { maths: false });
      expect([off.state.outcome, off.state.loot.length, off.state.chestRight.every((r) => r === true)]).toEqual(['cleared', c4.chests.length, true]);
      expect(rightFrom({ 0: true, 2: false }, 4, true)).toEqual([true, false, false, false]);
      expect(rightFrom({}, 2, false)).toEqual([true, true]);

      // The first run: a hero who can't fight, standing among critters on floor 3, is hit but never below 30; later runs faint.
      // Floor 1's critters don't attack for its first 20 seconds.
      const stand = (course: Course, firstRun: boolean, seconds: number) => {
        const s = newRun(course, startLoadout(), { seed: '1', firstRun });
        const k = course.critters.find((c) => !c.sleepy) ?? course.critters[0];
        s.x = k.tx;
        s.y = k.ty;
        s.power = 0;
        for (let i = 0; i < seconds * 30 && s.outcome === 'playing'; i++) stepRun(course, s, 0);
        return s;
      };
      const c3 = buildCourse(FLOORS[2]);
      const first = stand(c3, true, 120);
      expect([first.outcome, first.hp, first.flawless]).toEqual(['playing', FIRST_RUN_FLOOR, false]);
      expect(stand(c3, false, 120).outcome).toBe('fainted');
      const c1 = buildCourse(FLOORS[0]);
      expect(stand(c1, false, 19).hp).toBe(stand(c1, false, 19).maxHp);
      expect(stand(c1, false, 40).hp).toBeLessThan(stand(c1, false, 40).maxHp);
      // A potion heals 40%; Leave ends the run as fainted, gems kept.
      const q = newRun(c3, { ...startLoadout(), potions: 2 }, { seed: '1' });
      q.hp = 20;
      stepRun(c3, q, POTION);
      expect([q.hp, q.potions, q.potionsUsed]).toEqual([60, 1, 1]);
      stepRun(c3, q, SKILL_1);
      stepRun(c3, q, QUIT);
      expect([q.outcome, q.quit]).toEqual(['fainted', true]);

      // Inputs: `step:cmd` in base 36, steps rising; bad text is refused; a replay must use every input and end.
      const course = buildCourse(FLOORS[1]);
      const run = botRun(course, startLoadout('mage'), { seed: '777' });
      const text = encodeInputs(run.cmds);
      expect(decodeInputs(text)).toEqual(run.cmds);
      expect([tapTile(makeTap(5, 7)), tapTile(SKILL_1), decodeInputs('')]).toEqual([{ tx: 5, ty: 7 }, null, []]);
      for (const bad of ['nonsense', '1:2,1:3', '5:3,2:3', '0:zzzz', `${MAX_RUN_STEPS.toString(36)}:1`, '0:', ':1', '1:2,', '0:3vk', '0:-1']) expect(decodeInputs(bad), bad).toBeNull();
      expect(decodeInputs('1:1,'.repeat(MAX_INPUT_TEXT / 4) + '9:1')).toBeNull();
      const opts = { seed: '777' };
      expect(replayRun(course, startLoadout('mage'), [...run.cmds, [run.state.step + 50, makeTap(1, 1)]], run.rights, opts).valid).toBe(false);
      const cut = replayRun(course, startLoadout('mage'), run.cmds.slice(0, -3), run.rights, opts);
      expect(cut.valid && cut.state.outcome === 'cleared' && stateKey(cut.state) === stateKey(run.state)).toBe(false);
      // The same inputs with a different seed roll different loot; a different hero plays differently.
      expect(replayRun(course, startLoadout('mage'), run.cmds, run.rights, { seed: '778' }).state.loot.map((i) => i.id)).not.toEqual(run.state.loot.map((i) => i.id));
      expect(stateKey(replayRun(course, startLoadout('knight'), run.cmds, run.rights, opts).state)).not.toBe(stateKey(run.state));
      // Tapping the boss targets it; skills and taps are one command a step.
      expect(BOSS_TARGET).toBe(-1);
    }
    {
      // Loot.
      expect(rollLoot('123', 2, 5, false)).toEqual(rollLoot('123', 2, 5, false));
      const many = (floor: number, boss: boolean) => Array.from({ length: 400 }, (_, i) => rollLoot(`s${i}`, i % 4, floor, boss));
      const share = (items: Item[], r: string[]) => items.filter((i) => r.includes(i.rarity)).length / items.length;
      expect(share(many(12, false), ['rare', 'epic'])).toBeGreaterThan(share(many(1, false), ['rare', 'epic']) + 0.15);
      expect(share(many(4, true), ['rare', 'epic'])).toBe(1);
      for (const item of [...many(1, false), ...many(12, true)]) {
        const affixes = { common: 0, magic: 1, rare: 2, epic: 2 }[item.rarity];
        expect(item.name.split(' ').length, item.name).toBeGreaterThanOrEqual(2 + affixes);
        expect(item.power + item.health + item.speed + item.luck).toBeGreaterThan(0);
        expect(item.tier >= 1 && item.tier <= 4).toBe(true);
    }
      expect(['common', 'magic', 'rare', 'epic'].map((r) => salvageValue({ rarity: r as Item['rarity'] }))).toEqual([5, 15, 40, 100]);
      expect(rarityWeights(4, true).map(([r]) => r)).toEqual(['rare', 'epic']);

      // Camp: levels and prices, refusals, equip / unequip / salvage (never an equipped item), hero swaps.
      const sword = rollLoot('55', 0, 8, true);
      let p: Progress = { ...emptyProgress(), gems: 5000, bag: [sword] };
      const step = (r: Progress | { refused: string }) => {
        if ('refused' in r) throw new Error(r.refused);
        return r;
      };
      for (const id of ['power', 'power', 'power', 'power', 'health', 'lantern', 'potion', 'potion', 'potion']) p = step(buyUpgrade(p, id));
      expect(p.gems).toBe(5000 - (120 + 300 + 600 + 1000) - 150 - 250 - 180);
      expect([buyUpgrade(p, 'power'), buyUpgrade(p, 'potion'), buyUpgrade(p, 'wings'), buyUpgrade({ ...p, gems: 10 }, 'health')])
        .toEqual([{ refused: 'maxed' }, { refused: 'maxed' }, { refused: 'unknown' }, { refused: 'gems' }]);
      p = step(equipItem(p, sword.id));
      expect(salvage(p, sword.id)).toEqual({ refused: 'equipped' });
      expect(equipItem(p, 'nope')).toEqual({ refused: 'not-owned' });
      expect(loadoutFrom(p.camp, p.bag)).toEqual({ hero: 'knight', power: 5, health: 2, lantern: 2, potions: 3, items: [sword] });
      const stats = statsOf(loadoutFrom(p.camp, p.bag));
      expect([stats.maxHp, stats.power]).toEqual([125 + sword.health, 7 + 8 + sword.power]);
      expect(statsOf(startLoadout('guardian')).maxHp).toBe(130);
      const off = step(unequip(p, sword.slot));
      expect(step(salvage(off, sword.id))).toMatchObject({ gems: off.gems + salvageValue(sword), bag: [] });
      // Salvage all: everything not worn goes, the worn one stays; nothing to salvage is refused.
      expect(step(salvageAll(off))).toMatchObject({ gems: off.gems + salvageValue(sword), bag: [] });
      const spare = { ...sword, id: 'spare' };
      expect(step(salvageAll({ ...p, bag: [sword, spare] }))).toMatchObject({ gems: p.gems + salvageValue(spare), bag: [sword] });
      expect(salvageAll(p)).toEqual({ refused: 'nothing' });
      expect([step(pickHero(p, 'mage')).camp.hero, step(pickHero(p, 'mage')).camp.heroesPicked, pickHero(p, 'dragon')]).toEqual(['mage', true, { refused: 'unknown' }]);

      // Progress: one new floor a day (two on a Double Turns Day, all on Unlimited today).
      const D1 = '2026-12-01';
      const D2 = '2026-12-02';
      const run = (floor: string, extra: Partial<RunSummary> = {}): RunSummary => ({
        floor, hero: 'knight', maths: true, gentle: false, outcome: 'cleared', medal: 'silver', popped: 9, poppable: 10, gems: 200, chestsOpened: 3, loot: [],
        potionsLeft: 1, flawless: false, ...extra,
      });
      let g = emptyProgress();
      expect([floorOpen(g, 1, D1), floorOpen(g, 2, D1)]).toEqual([true, false]);
      const first = addRun(g, run('1', { loot: [sword], flawless: true, hero: 'mage' }), D1);
      expect(first.unlocks).toMatchObject({ firstClear: true, floorTomorrow: true, gemsBanked: 200, newFloor: false });
      g = first.progress;
      expect([floorOpen(g, 2, D1), opensTomorrow(g, D1), floorOpen(g, 2, D2), floorOpen(g, 2, D1, true)]).toEqual([false, true, true, true]);
      g = addRun(g, run('2'), D2).progress;
      expect([floorOpen(g, 3, D2), floorOpen(g, 3, D2, false, true)]).toEqual([false, true]);
      // Replays keep a quarter and bank at most GEMS_A_DAY a day; a fainted run keeps its gems (capped), and its loot.
      expect(addRun(g, run('1', { gems: 201 }), D2).unlocks).toMatchObject({ replay: true, gemsBanked: 51, capped: false });
      for (let i = 0; i < 14; i++) g = addRun(g, run('1'), D2).progress;
      expect([g.gemsBanked, gemsLeftToday(g, D2), addRun(g, run('1'), D2).unlocks.capped]).toEqual([{ day: D2, n: GEMS_A_DAY }, 0, true]);
      const fainted = addRun(g, run('3', { outcome: 'fainted', medal: null, gems: 50, loot: [rollLoot('9', 1, 3, false)] }), '2026-12-03');
      expect([fainted.progress.floors['3'], fainted.unlocks.fainted, fainted.progress.gems - g.gems, fainted.progress.bag.length]).toEqual([undefined, true, 50, 2]);
      // The fields the database's achievement counts read.
      expect(g.floors['1']).toMatchObject({ clears: 15, medal: 'silver', bestGems: 200 });
      expect([g.popped, g.chests, g.flawless, g.heroesCleared, g.epics, g.runs, g.camp.potions]).toEqual([9 * 16, 3 * 16, 1, ['mage', 'knight'], sword.rarity === 'epic' ? 1 : 0, 16, 1]);
      // A full bag: the lowest-value new items are salvaged straight away.
      const full: Progress = { ...emptyProgress(), bag: Array.from({ length: BAG_SIZE }, (_, i) => rollLoot('full', i, 1, false)) };
      const extra = [rollLoot('x', 0, 12, true), rollLoot('x', 1, 1, false)];
      const over = addRun(full, run('1', { loot: extra, gems: 0 }), D1);
      expect([over.progress.bag.length, over.unlocks.salvaged, over.unlocks.salvageGems]).toEqual([BAG_SIZE, 2, salvageValue(extra[0]) + salvageValue(extra[1])]);
      // An old or junk save reads with defaults; the next-step line is one action.
      expect(readProgress({ gems: 5 } as Progress)).toMatchObject({ gems: 5, bag: [], camp: { hero: 'knight', power: 1 }, floors: {} });
      expect(nextStep(emptyProgress(), D1)).toBe('Go down to floor 1: First Light');
      const afterOne = addRun(emptyProgress(), run('1', { gems: 130 }), D1).progress;
      expect(nextStep(afterOne, D1)).toBe('Buy Power level 2 for 120 gems');
      expect(nextStep({ ...afterOne, bag: [sword] }, D1)).toBe(`Equip your new ${sword.name}`);
      expect(betterItem({ ...afterOne, bag: [sword], camp: { ...afterOne.camp, equipped: { ...afterOne.camp.equipped, [sword.slot]: sword.id } } })).toBeNull();
      expect(nextStep({ ...afterOne, gems: 0 }, D1)).toBe('A new floor opens tomorrow. Gold on First Light needs half your health left (not in Gentle mode).');
    }
    {
      // Deeper floors (stage 4): ids 13 to 24, floor k's rooms again with more critters, one tier harder; floors 1 to 12 untouched.
      expect(DEEPER.map((d) => [d.id, d.base, d.cave, d.rooms, d.chests, d.doors, d.boss ?? null, d.quiet])).toEqual(
        FLOORS.map((f) => [String(f.n + 12), f.n, f.cave, f.rooms, f.chests, f.doors, f.boss ?? null, false]));
      expect([ALL_FLOORS.length, floorById('13')?.name, floorTitle(DEEPER[3]), floorTitle(FLOORS[3])]).toEqual([24, 'Deeper: First Light', 'Deeper 4: Mushroom King', 'Floor 4: Boss: Mushroom King']);
      DEEPER.forEach((def, i) => {
        const course = buildCourse(def);
        const base = buildCourse(FLOORS[i]);
        expect(checkCourse(course), `deeper ${def.n}`).toEqual([]);
        expect(course.map.rooms, `deeper ${def.n}`).toEqual(base.map.rooms);
        expect(course.critters.length, `deeper ${def.n}`).toBeGreaterThan(base.critters.length);
        expect(course.critters.some((c) => c.sleepy) || course.quietSteps > 0).toBe(false);
        expect(slotPlan(course)).toEqual(slotPlan(base));
        // A tier harder: critters (and the boss) have more health; the bot clears it with a mid camp in Gentle and a strong
        // camp in normal mode, answers right or wrong, and the server's replay matches.
        const k = newRun(course, midLoadout(), { seed: '1' }).critters[0];
        expect(k.maxHp).toBe(Math.round(CRITTERS[k.kind].hp * (1 + FLOOR_HP_GROWTH * i) * DEEP.hp));
        if (def.boss) expect(newRun(course, midLoadout(), { seed: '1' }).boss!.maxHp).toBe(Math.round(BOSSES[def.boss].hp * DEEP.bossHp));
        for (const [camp, gentle, right] of [[midLoadout, true, true], [strongLoadout, false, i % 2 === 0]] as const) {
          const c = buildCourse(def, gentle);
          const hero = HERO_IDS[(i + (gentle ? 0 : 1)) % 3];
          const seed = `8${def.n}0${hero.length}`;
          const run = botRun(c, camp(hero), { right, seed });
          expect(run.state.outcome, `deeper ${def.n} ${hero} ${gentle}`).toBe('cleared');
          const replay = replayRun(c, camp(hero), decodeInputs(encodeInputs(run.cmds)) ?? [], run.rights, { seed });
          expect([replay.valid, stateKey(replay.state)]).toEqual([true, stateKey(run.state)]);
          // Chests roll as if one cave further down.
          for (const item of run.state.loot) {
            const chest = Number(item.id.split(':')[1]);
            expect(item).toEqual(rollLoot(seed, chest, i + 1 + DEEP.lootFloors, !!def.boss && chest === c.chests.length - 1));
          }
        }
      });
      // Opening: only after floor 12, one a day (Unlimited today: straight away); the next-step line and the results point on.
      const D = (d: number) => `2026-11-${String(d).padStart(2, '0')}`;
      const done = (floor: string, extra: Partial<RunSummary> = {}): RunSummary => ({
        floor, hero: 'knight', maths: true, gentle: false, outcome: 'cleared', medal: 'gold', popped: 10, poppable: 10, gems: 0, chestsOpened: 0, loot: [],
        potionsLeft: 0, flawless: false, ...extra,
      });
      let g = emptyProgress();
      for (const f of FLOORS.slice(0, 11)) g = addRun(g, done(f.id), D(f.n)).progress;
      expect([deeperOpen(g), floorOpen(g, 13, D(28), true)]).toEqual([false, false]);
      const twelve = addRun(g, done('12'), D(20));
      expect(twelve.unlocks).toMatchObject({ firstClear: true, floorTomorrow: true, newFloor: false });
      g = twelve.progress;
      expect([deeperOpen(g), floorOpen(g, 13, D(20)), opensTomorrow(g, D(20)), floorOpen(g, 13, D(20), true), floorOpen(g, 13, D(21)), floorOpen(g, 14, D(21))])
        .toEqual([true, false, true, true, true, false]);
      expect(nextStep(g, D(21))).toBe(goDownLine(DEEPER[0]));
      expect(goDownLine(DEEPER[0])).toBe('Go deeper: Deeper 1, First Light');
      g = addRun(g, done('13', { medal: 'silver' }), D(21)).progress;
      expect([floorOpen(g, 14, D(21)), floorOpen(g, 14, D(21), false, true), floorOpen(g, 14, D(22)), deeperCleared(g), golds(g)]).toEqual([false, true, true, 1, 12]);
      expect(nextStep(g, D(21))).toBe('A new floor opens tomorrow. Gold on Deeper 1 needs half your health left (not in Gentle mode).');
      let last = twelve.unlocks;
      for (const f of DEEPER.slice(1)) ({ progress: g, unlocks: last } = addRun(g, done(f.id), `2026-12-${String(f.n).padStart(2, '0')}`));
      expect([deeperCleared(g), last.floorTomorrow, opensTomorrow(g, '2026-12-31'), nextStep(g, '2026-12-31')]).toEqual([12, false, false, 'Gold on Deeper 1 needs half your health left (not in Gentle mode).']);
      // An old save (floors 1 to 12 only) reads exactly as before.
      const old = JSON.parse(JSON.stringify(twelve.progress)) as Progress;
      expect(readProgress(old)).toEqual(old);
      expect(deeperCleared(readProgress(old))).toBe(0);
    }
  }
}

describe('Deepglow', () => {
  const setup = (settings?: MemoryOptions['settings']) => {
    const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock.now, random: seededRandom('deepglow-server'), log, settings });
    const call = (player: string, body: Record<string, unknown>) => handleDeepglow(services, player, body);
    return { clock, log, services, call };
  };

  it('rules (all 12 floors, bot clears, replays, questions, loot, camp, days) and server: load, start, answer, finish (tampered inputs get no clear), the Smith (ask and answer), equip, salvage, hero, guide, one floor a day, and every ladder skill makes questions it can mark', async () => {
    rulesChecks();
    const { clock, log, services, call } = setup();
    expect((await call('amy', { type: 'load' })).body).toMatchObject({ enabled: true, maths: true, opensTomorrow: false, nextStep: 'Go down to floor 1: First Light', goesLeft: 10, gemsLeftToday: GEMS_A_DAY });
    expect((await call('amy', { type: 'start', floor: '2' })).body.code).toBe('locked');
    const start = await call('amy', { type: 'start', floor: '1', gentle: false });
    expect(start.status).toBe(200);
    const s = start.body as unknown as StartReply;
    const course = buildCourse(FLOORS[0]);
    expect([s.questions.length, s.firstRun, s.loadout, s.gentle]).toEqual([slotPlan(course).total, true, startLoadout(), false]);
    expect(JSON.stringify(s)).not.toMatch(/"answer"|factKey/);
    const kept = services.data.runs[0].run.questions;
    // Right, again (the first mark stands, recorded once), a wrong one, a slot that doesn't exist, another pupil's seed.
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toEqual({ correct: true, answer: kept[0].answer });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 1, value: kept[1].answer + 1, ms: 3000 })).body).toMatchObject({ correct: false });
    expect(log.answers.map((a) => a.once)).toEqual([`${s.seed}:0`, `${s.seed}:1`]);
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 99, value: 1, ms: 1 })).status).toBe(400);
    expect((await call('ben', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 1 })).status).toBe(404);

    // The pupil plays with the marks the server holds (slot 0 right, the rest wrong or unanswered).
    const rights = rightFrom(services.data.runs[0].run.marks, slotPlan(course).total, true);
    const play = botRun(course, s.loadout, { firstRun: true, seed: s.seed });
    const flown = replayRun(course, s.loadout, play.cmds, rights, { seed: s.seed, firstRun: true });
    expect([flown.valid, flown.state.outcome]).toEqual([true, 'cleared']);
    const inputs = encodeInputs(play.cmds);
    expect((await call('ben', { type: 'finish', seed: s.seed, inputs })).status).toBe(404);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('too-fast');
    clock.now += 300_000;
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs: 'junk' })).status).toBe(400);
    // Tampered: a tap moved after the end, or the last taps cut: refused or no clear.
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs: encodeInputs([...play.cmds, [MAX_RUN_STEPS - 1, makeTap(2, 2)]]) })).body.code).toBe('not-done');
    const cutRun = replayRun(course, s.loadout, play.cmds.slice(0, -4), rights, { seed: s.seed, firstRun: true });
    expect(cutRun.state.outcome === 'cleared' && stateKey(cutRun.state) === stateKey(flown.state)).toBe(false);
    const done = await call('amy', { type: 'finish', seed: s.seed, inputs });
    expect(done.status).toBe(200);
    const f = done.body as unknown as FinishReply;
    expect([f.outcome, f.gems, f.popped, f.poppable, f.hpLeft, f.loot]).toEqual(['cleared', flown.state.gems, flown.state.popped, flown.state.poppable, flown.state.hp, flown.state.loot]);
    expect(f.loot).toEqual([rollLoot(s.seed, 0, 1, false)]);
    expect(f.medal).toBe(medalFor(flown.state, course));
    expect(f.unlocks).toMatchObject({ firstClear: true, floorTomorrow: true, gemsBanked: f.gems });
    expect(f.progress).toMatchObject({ gems: f.gems, guideDone: true, runs: 1, floors: { '1': { clears: 1 } }, bag: f.loot });
    expect(log.points).toEqual([{ player: 'amy', points: 2 + 5 + (f.medal === 'gold' ? 3 : 0), once: `deepglow:${s.seed}` }]);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('ended');
    expect((await call('amy', { type: 'start', floor: 2 })).body.code).toBe('locked');
    expect((await call('amy', { type: 'load' })).body).toMatchObject({ opensTomorrow: true, pointRunsLeft: 9, goesLeft: 9 });

    // The camp: equip the loot, the Smith asks first (right buys, wrong doesn't), salvage only what isn't worn, swap hero, guide.
    const item = f.loot[0];
    expect((await call('amy', { type: 'shop', equip: item.id })).body).toMatchObject({ progress: { camp: { equipped: { [item.slot]: item.id } } } });
    expect((await call('amy', { type: 'shop', salvage: item.id })).body.code).toBe('equipped');
    services.data.players.amy.progress.gems = 400;
    const ask = (await call('amy', { type: 'shop', ask: 'power' })).body as { ask: { prompt?: string }; item: string };
    expect(ask.item).toBe('power');
    expect(JSON.stringify(ask)).not.toMatch(/"answer"|factKey/);
    const smith = services.data.players.amy.progress.ask!.question;
    expect((await call('amy', { type: 'shop', answer: smith.answer + 1, ms: 2000 })).body).toMatchObject({ correct: false, bought: false, progress: { gems: 400, camp: { power: 1 } } });
    expect((await call('amy', { type: 'shop', answer: 1, ms: 2000 })).body.code).toBe('no-ask');
    clock.now += 1000;
    await call('amy', { type: 'shop', ask: 'power' });
    const smith2 = services.data.players.amy.progress.ask!.question;
    expect((await call('amy', { type: 'shop', answer: smith2.answer, ms: 2000 })).body).toMatchObject({ correct: true, bought: true, progress: { gems: 280, upgrades: 1, camp: { power: 2 } } });
    services.data.players.amy.progress.gems = 100;
    expect((await call('amy', { type: 'shop', ask: 'health' })).body.code).toBe('gems');
    services.data.players.amy.progress.gems = 280;
    expect((await call('amy', { type: 'shop', ask: 'wings' })).body.code).toBe('unknown');
    expect((await call('amy', { type: 'shop', unequip: item.slot })).status).toBe(200);
    expect((await call('amy', { type: 'shop', salvage: item.id })).body).toMatchObject({ progress: { gems: 280 + salvageValue(item), bag: [] } });
    expect((await call('amy', { type: 'shop', hero: 'guardian' })).body).toMatchObject({ progress: { camp: { hero: 'guardian', heroesPicked: true } } });
    expect((await call('amy', { type: 'shop', hero: 'dragon' })).body.code).toBe('unknown');
    expect((await call('amy', { type: 'guide' })).body).toMatchObject({ progress: { guideDone: true } });
    expect(log.answers.length).toBe(4);

    // Next day floor 2 opens with the camp's loadout; maths off buys at once and asks nothing; class switches.
    clock.now += 24 * 3600_000;
    const s2 = (await call('amy', { type: 'start', floor: 2 })).body as unknown as StartReply;
    expect([s2.firstRun, s2.loadout.hero, s2.loadout.power]).toEqual([false, 'guardian', 2]);
    const noMaths = setup(() => ({ enabled: true, maths: false, gentle: true }));
    noMaths.services.data.players.zed = { version: 1, progress: { ...emptyProgress(), gems: 200 } };
    expect((await noMaths.call('zed', { type: 'shop', ask: 'power' })).body).toMatchObject({ bought: true, item: 'power', progress: { gems: 80 } });
    const s3 = (await noMaths.call('zed', { type: 'start', floor: '1' })).body as unknown as StartReply;
    expect([s3.questions, s3.gentle, s3.maths]).toEqual([[], true, false]);
    expect((await setup(() => ({ enabled: false, maths: true })).call('eve', { type: 'start', floor: '1' })).body.code).toBe('off');
    for (let k = 0; k < 10; k++) expect((await call('cat', { type: 'start', floor: '1' })).status).toBe(200);
    expect((await call('cat', { type: 'start', floor: '1' })).body.code).toBe('turns');

    // Every ladder skill makes run and Smith questions the server can mark.
    const c12 = buildCourse(FLOORS[11]);
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const context = { facts: [], settings: {}, focus };
      const qs = makeRunQuestions(context, c12, seededRandom(`seed-${skill.id}`));
      expect(qs.length, skill.id).toBe(slotPlan(c12).total);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
      expect(markQuestion(makeAskQuestion(context, seededRandom(`ask-${skill.id}`))), skill.id).not.toBeNull();
    }
  }, 90_000);
});
