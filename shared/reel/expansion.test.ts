// Reel Bay expansion (docs/plans/reel-expansion/PLAN.md): the catch book's rules and the server's new actions, with memoryServices.
import { describe, expect, it } from 'vitest';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botFight } from './bot';
import { chances, planTrip } from './bites';
import { POOLS_KINDS, addTrip, buyItem, emptyProgress, poolsKey, readProgress, spotOpen, type Progress } from './collection';
import { LEGENDS, MAP_PIECES, SETS, pickNote, raceOrder, rollVariant, seasonOn, tideAt, weatherFor } from './extras';
import { encodeInputs } from './fight';
import { FISH, FISH_IDS, isPoolCatch, kindOf } from './fish';
import { CLEAN_BAY_GOAL, memoryServices } from './memoryServices';
import { makeRng } from './rng';
import { handleReel, noFight, type FinishReply, type StartReply } from './server';

describe('Reel Bay expansion', () => {
  it('catch book, Rock Pools, specials, legends and the new server actions', async () => {
    // Every catch has a fact; pool catches only come from the Rock Pools; legends only on their bait; the chest never by chance.
    for (const id of FISH_IDS) expect(FISH[id].fact.length, id).toBeGreaterThan(10);
    expect(chances('pools', 'day').every((c) => isPoolCatch(c.fish))).toBe(true);
    expect(chances('wharf', 'day').some((c) => isPoolCatch(c.fish) || c.fish === 'chest')).toBe(false);
    for (const id of LEGENDS) {
      const bait = FISH[id].bait!;
      const at = (['harbour', 'river', 'deep', 'wreck'] as const).find((s) => chances(s, FISH[id].time === 'night' ? 'night' : 'morning', { bait }).some((c) => c.fish === id));
      expect(at, id).toBeDefined();
      expect(chances(at!, FISH[id].time === 'night' ? 'night' : 'morning').some((c) => c.fish === id), id).toBe(false);
    }
    expect(chances('rocks', 'day', { day: '2026-10-25' }).length).toBe(chances('rocks', 'day').length);
    expect(chances('pools', 'day', { day: '2026-10-25' }).some((c) => c.fish === 'pumpkincrab')).toBe(true);
    expect(chances('pools', 'day', { day: '2026-11-25' }).some((c) => c.fish === 'pumpkincrab')).toBe(false);
    // Looks: about 1 in 100 shiny, hermit crabs always have a shell, a forced first catch, a monster is over its top weight.
    const rng = makeRng(99);
    let shiny = 0;
    for (let i = 0; i < 20000; i++) if (rollVariant(rng, 'snapper', { season: null, time: 'day', boost: false }) === 'shiny') shiny++;
    expect(shiny).toBeGreaterThan(130);
    expect(shiny).toBeLessThan(280);
    expect(rollVariant(rng, 'hermit', { season: null, time: 'day', boost: false })).toMatch(/^shell-/);
    expect(planTrip('force', 'harbour', 'day', 6, false, { force: 'chest' })[0].fish).toBe('chest');
    const monsters = Array.from({ length: 400 }, (_, i) => planTrip(`m${i}`, 'deep', 'day', 10, false)).flat().filter((b) => b.v === 'monster');
    expect(monsters.length).toBeGreaterThan(0);
    for (const b of monsters) expect(b.grams).toBeGreaterThan(FISH[b.fish].kg[1] * 1000);
    expect([seasonOn('2026-12-03'), seasonOn('2027-07-01'), seasonOn('2026-10-28'), seasonOn('2026-05-01')]).toEqual(['christmas', 'matariki', 'spooky', null]);
    expect(weatherFor('2026-12-18', 'day')).not.toBe('fog');
    const t = tideAt(Date.UTC(2026, 11, 18, 2, 0, 0));
    expect([t.tide, t.level]).toEqual(['low', 0]);
    expect(tideAt(t.nextHigh).tide).toBe('high');
    expect(pickNote('s', 0, [], 0) === 'map1' || !MAP_PIECES.includes(pickNote('s', 0, [], 0))).toBe(true);
    expect(raceOrder('x', 'paddlecrab', true)).toEqual(raceOrder('x', 'paddlecrab', true));

    // Rock Pools: shut at first; 10 kinds, reef boots or the tide map bottle each open them.
    const fresh = emptyProgress();
    expect(spotOpen(fresh, 'pools')).toBe(false);
    const tenKinds: Progress = { ...fresh, log: Object.fromEntries(FISH_IDS.slice(0, POOLS_KINDS).map((id) => [id, { n: 1, bestG: 100, medal: 'bronze' }])) };
    expect(poolsKey(tenKinds)).toBe('log');
    expect(poolsKey(buyItem({ ...fresh, coins: 300 }, 'boots') as Progress)).toBe('boots');
    const bottle = addTrip({ ...fresh, trips: 4 }, [{ fish: 'bottle', grams: 500, outcome: 'caught' }], '2026-12-01', 'day', { seed: '123456', spot: 'beach', serpent: false });
    expect([bottle.found.notes, bottle.found.pools, bottle.progress.pools]).toEqual([['tidemap'], 'bottle', 'bottle']);
    // Map pieces fill up to 4, and the chest pays and clears them; trash is recycled; Marina gives a pearl; a set pays once.
    const chest = addTrip({ ...fresh, mapPieces: 4 }, [{ fish: 'chest', grams: 5000, outcome: 'caught' }, { fish: 'can', grams: 20, outcome: 'caught' }, { fish: 'mermaid', grams: 0, outcome: 'caught' }], '2026-12-01', 'day', { seed: '1', spot: 'harbour', serpent: true });
    expect(chest.progress).toMatchObject({ mapPieces: 0, chests: 1, trash: 1, pearls: 3, mermaid: 1, serpent: 1 });
    expect(chest.found).toMatchObject({ chest: true, trash: 1, serpent: true });
    const junk = SETS.find((s) => s.id === 'junk')!;
    const setTrip = addTrip(fresh, junk.ids.map((fish) => ({ fish, grams: 100, outcome: 'caught' as const })), '2026-12-01', 'day', { seed: '2', spot: 'beach', serpent: false });
    expect(setTrip.found.sets).toContain('junk');
    expect(addTrip(setTrip.progress, [{ fish: 'duck', grams: 50, outcome: 'caught' }], '2026-12-01').found.sets).toEqual([]);
    // Old saves get every new field.
    expect(readProgress({ coins: 1 })).toMatchObject({ pearls: 0, notes: [], pools: '', tank: { fish: [], deco: [] }, look: '' });

    // Server: bait must be owned; a Rock Pools trip needs no fights; Clean Bay fills; the pot, tank, look and a crab race.
    const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
    const services = memoryServices({ now: () => clock.now, random: seededRandom('expansion') });
    const call = (body: Record<string, unknown>) => handleReel(services, 'kid', body);
    const give = (p: Partial<Progress>) => {
      const had = services.data.players.kid;
      services.data.players.kid = { version: (had?.version ?? 0) + 1, progress: { ...readProgress(had?.progress), ...p } };
    };
    give({ trips: 5, pools: 'boots', gear: { ...fresh.gear, boots: 1, pot: 1 } });
    expect((await call({ type: 'start', spot: 'wharf', time: 'day', bait: 'squid' })).body).toMatchObject({ code: 'locked' });
    const pool = (await call({ type: 'start', spot: 'pools', time: 'day' })).body as unknown as StartReply;
    expect(pool.bites.every((b) => isPoolCatch(b.fish) && noFight(b.fish))).toBe(true);
    expect(pool.bites.length).toBe(pool.tide.tide === 'low' ? 8 : 6);
    const kept = (await services.run('kid', pool.seed))!;
    if (kept === 'busy') throw new Error('busy');
    for (let slot = 0; slot < pool.bites.length; slot++) await call({ type: 'answer', seed: pool.seed, slot, value: markQuestion(kept.questions[slot])!.answer, ms: 1000 });
    clock.now += 1000;
    const pooled = (await call({ type: 'finish', seed: pool.seed, fights: [] })).body as unknown as FinishReply;
    expect(pooled.results.every((r) => r.outcome === 'caught')).toBe(true);
    expect(pooled.found.potSet).toBe(true);
    expect((await call({ type: 'pot' })).body).toMatchObject({ code: 'not-ready' });
    clock.now += 86_400_000;
    const load = (await call({ type: 'load' })).body as Record<string, any>;
    expect([load.potReady, load.cleanBay.goal, typeof load.moana.text]).toEqual([true, CLEAN_BAY_GOAL, 'string']);
    const pot = (await call({ type: 'pot' })).body as Record<string, any>;
    expect(pot.catches.length).toBeGreaterThanOrEqual(2);
    expect(pot.progress.pot).toBe('');
    const crab = pooled.results.find((r) => kindOf(r.fish) === 'crab')?.fish ?? pot.catches[0].fish;
    expect((await call({ type: 'tank', fish: [crab], deco: [] })).body).toMatchObject({ progress: { tank: { fish: [crab] } } });
    expect((await call({ type: 'tank', fish: ['mako'], deco: [] })).status).toBe(400);
    expect((await call({ type: 'look', look: 'lookGold' })).status).toBe(400);
    const asked = (await call({ type: 'shop', race: crab })).body as Record<string, any>;
    expect(asked.item).toBe(`race:${crab}`);
    const q = readProgress(services.data.players.kid.progress).ask!.question;
    const raced = (await call({ type: 'shop', answer: markQuestion(q)!.answer, ms: 1000 })).body as Record<string, any>;
    expect(raced.race).toMatchObject({ crab, boosted: true });
    expect(raced.progress.races.n).toBe(1);
    // Trash fills the class meter; a full meter turns the boost on for that NZ day.
    services.data.clean = { n: CLEAN_BAY_GOAL - 1, fullDay: '' };
    await services.addTrash!('kid', 1, 'once-a');
    await services.addTrash!('kid', 1, 'once-a');
    expect(services.data.clean).toMatchObject({ n: 0, fullDay: '2026-12-02' });
    expect(((await call({ type: 'load' })).body as Record<string, any>).boost).toBe(true);
    // A line trip with a fight still replays, and says if the sea serpent showed up.
    give({ gear: { ...readProgress(services.data.players.kid.progress).gear, boat: 2 } });
    const deep = (await call({ type: 'start', spot: 'wreck', time: 'day' })).body as unknown as StartReply;
    expect(typeof deep.serpent).toBe('boolean');
    const k2 = (await services.run('kid', deep.seed))!;
    if (k2 === 'busy') throw new Error('busy');
    for (let slot = 0; slot < deep.bites.length; slot++) await call({ type: 'answer', seed: deep.seed, slot, value: markQuestion(k2.questions[slot])!.answer, ms: 1000 });
    clock.now += 600_000;
    const fights = deep.bites.map((b) => (noFight(b.fish) ? '' : encodeInputs(botFight(b, deep.stats, { gentle: true, safe: false }, 6).inputs)));
    const fin = (await call({ type: 'finish', seed: deep.seed, fights })).body as unknown as FinishReply;
    expect(fin.valid).toBe(true);
    expect(fin.found.serpent).toBe(deep.serpent);
  });
});
