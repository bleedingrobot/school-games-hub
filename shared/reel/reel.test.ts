// Reel Bay's rules and server (docs/plans/reel/CONTRACT.md). The bot fights fish at every spot with the starting gear (Gentle
// catches everything; the normal fight is easy for the Wharf, Beach and Rocks and needs better line for big fish at the Deep),
// the guided first trip always lands its fish, a replay of the encoded inputs gives the live result, and the server tests use
// memoryServices in place of the database.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botFight } from './bot';
import { chances, planTrip, rollGrams } from './bites';
import { addTrip, buyItem, emptyProgress, nextStep, readProgress, spotOpen, timeOpen } from './collection';
import { FIRST_TRIP, MAX_FIGHT_STEPS, POINT_TRIPS_A_DAY, SPOTS, TIMES } from './config';
import { decodeInputs, encodeInputs, newFight, replayFight, stepFight } from './fight';
import { FIRST_FISH, FISH, FISH_IDS, fishCoins, isGiant, sizeMedal } from './fish';
import { LEGENDS } from './extras';
import { emptyGear, fightStats } from './gear';
import { hashSeed, makeRng } from './rng';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleReel, makeAskQuestion, makeTripQuestions, noFight, type FinishReply, type StartReply } from './server';

const START = fightStats(emptyGear());
const bite = (fish: keyof typeof FISH, grams: number, fightSeed = 12345) => ({ fish, grams, waitSteps: 90, fightSeed });

describe('Reel Bay', () => {
  const setup = (settings?: MemoryOptions['settings']) => {
    const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock.now, random: seededRandom('reel-server'), log, settings });
    const call = (player: string, body: Record<string, unknown>) => handleReel(services, player, body);
    return { clock, log, services, call };
  };

  it('rules and server (every fight replayed, every ladder skill markable): the bot lands every fish at every spot in Gentle mode, and the normal fight suits the starting gear at the Wharf, Beach and Rocks', async () => {
    for (const spot of SPOTS) {
      for (const time of TIMES) {
        for (const c of chances(spot.id, time)) {
          if (noFight(c.fish)) continue;
          const rng = makeRng(hashSeed(`${spot.id}-${time}-${c.fish}`));
          for (let i = 0; i < 6; i++) {
            const b = { fish: c.fish, grams: rollGrams(c.fish, rng), waitSteps: 90, fightSeed: 1 + i * 977 };
            expect(botFight(b, START, { gentle: true, safe: false }, 6).outcome, `${spot.id} ${time} ${c.fish} ${b.grams}`).toBe('caught');
          }
        }
      }
    }
    // Starting gear, normal fight, a player a fifth of a second slow: nine in ten fish are landed at the three starting spots.
    for (const spot of ['wharf', 'beach', 'rocks'] as const) {
      let caught = 0;
      let total = 0;
      for (let i = 0; i < 40; i++) {
        for (const b of planTrip(`balance-${i}`, spot, TIMES[i % 3], 6, false)) {
          total++;
          if (botFight(b, START, { gentle: false, safe: false }, 6).outcome === 'caught') caught++;
        }
      }
      expect(caught / total, spot).toBeGreaterThan(0.9);
    }
    // Legends (on their own bait at their own spot) are landed in Gentle with the shed's best line, reel and rod.
    const BEST = fightStats({ ...emptyGear(), line: 3, reel: 2, rod: 2 });
    for (const id of LEGENDS) {
      const rng = makeRng(hashSeed(`legend-${id}`));
      for (let i = 0; i < 6; i++) {
        const b = { fish: id, grams: rollGrams(id, rng), waitSteps: 90, fightSeed: 1 + i * 977 };
        expect(botFight(b, BEST, { gentle: true, safe: false }, 6).outcome, `${id} ${b.grams}`).toBe('caught');
      }
    }
    // The catch book: the first 22 fish first, then the expansion; English names, te reo where there is one, a plan that is the same every time.
    expect(FISH_IDS).toHaveLength(84);
    expect(FIRST_FISH[21]).toBe('gumboot');
    expect([FISH.snapper.reo, FISH.kingfish.reo, FISH.hapuku.reo, FISH.hapuku.name]).toEqual(['tāmure', 'haku', undefined, 'Hāpuku']);
    expect(planTrip('abc', 'harbour', 'evening', 8, false)).toEqual(planTrip('abc', 'harbour', 'evening', 8, false));
    expect(chances('deep', 'day').reduce((n, c) => n + c.share, 0)).toBeCloseTo(1);
    // rules: the guided first trip always lands its fish, even for a player who never lets go
    {
      for (let i = 0; i < 30; i++) {
        const bites = planTrip(`first-${i}`, 'wharf', 'morning', FIRST_TRIP.casts, true);
        expect(bites).toHaveLength(FIRST_TRIP.casts);
        for (const b of bites) {
          expect(b.grams).toBeLessThan(FISH[b.fish].kg[1] * 1000);
          expect(botFight(b, START, { gentle: false, safe: true }, 6).outcome).toBe('caught');
          const s = newFight(b, START, { gentle: false, safe: true });
          while (s.steps < MAX_FIGHT_STEPS && stepFight(s, true) === 'fighting');
          expect(s.state).toBe('caught');
        }
      }
      // rules: a 25 kg kingfish snaps 5 kg line, and 40 kg line lands it
      {
        for (let i = 0; i < 10; i++) {
          expect(botFight(bite('kingfish', 25_000, 100 + i * 13), START, { gentle: false, safe: false }, 6).outcome).toBe('snapped');
          expect(botFight(bite('kingfish', 25_000, 100 + i * 13), { ...START, lineKg: 40 }, { gentle: false, safe: false }, 6).outcome).toBe('caught');
        }
      }
    }
    // rules: replay gives the live result, and the inputs encode and decode
    {
      for (let i = 0; i < 40; i++) {
        const id = FISH_IDS[i % FISH_IDS.length];
        const b = bite(id, rollGrams(id, makeRng(i + 1)), 500 + i);
        const stats = { ...START, lineKg: i % 2 ? 10 : 5 };
        const opts = { gentle: i % 3 === 0, safe: false };
        // A live player who is clumsy: reels in bursts.
        const s = newFight(b, stats, opts);
        const reels: boolean[] = [];
        while (s.steps < MAX_FIGHT_STEPS) {
          const reel = (s.steps >> 3) % 3 !== 0 || s.tension < 0.4;
          reels.push(reel);
          if (stepFight(s, reel) !== 'fighting') break;
        }
        const text = encodeInputs(reels);
        const back = decodeInputs(text);
        expect(back).not.toBeNull();
        expect(replayFight(b, stats, opts, back!)).toEqual({ outcome: s.state === 'fighting' ? 'escaped' : s.state, steps: s.steps });
      }
      expect(encodeInputs([false, false, true, true, true, false, true])).toBe('2,5,6,7');
      expect(decodeInputs('2,5,6,7')).toEqual([false, false, true, true, true, false, true]);
      expect(decodeInputs(encodeInputs([true, true, false, true]))).toEqual([true, true, false, true]);
      expect([decodeInputs(''), decodeInputs('5,3'), decodeInputs('5'), decodeInputs('a,!'), decodeInputs('0,zzzzz'), decodeInputs(`0,${(MAX_FIGHT_STEPS + 1).toString(36)}`)])
        .toEqual([[], null, null, null, null, null]);
      // Past the end of the inputs the player is not reeling, so the fish gets away.
      expect(replayFight(bite('mullet', 400), START, { gentle: false, safe: false }, []).outcome).toBe('escaped');
    }
    // collection: the fish log, records, medals, coins, points, the shop and what opens
    {
      const D1 = '2026-12-01';
      let p = emptyProgress();
      expect([spotOpen(p, 'wharf'), spotOpen(p, 'rocks'), spotOpen(p, 'harbour'), timeOpen(p, 'night'), nextStep(p)]).toEqual([true, false, false, false, 'Go fishing at the Wharf']);
      const got = addTrip(p, [
        { fish: 'snapper', grams: 7000, outcome: 'caught' }, { fish: 'gumboot', grams: 1000, outcome: 'caught' },
        { fish: 'kingfish', grams: 5000, outcome: 'snapped' }, { fish: 'mullet', grams: 300, outcome: 'missed' },
      ], D1, 'night');
      p = got.progress;
      expect(got).toMatchObject({ newSpecies: ['snapper', 'gumboot'], records: [], coins: fishCoins('snapper', 7000), points: 2 + 2 });
      expect(p).toMatchObject({ fish: 2, trips: 1, night: 2, gumboot: 1, big: 0, golds: 1, coinsTotal: p.coins });
      expect(p.log.snapper).toEqual({ n: 1, bestG: 7000, medal: 'gold' });
      expect(sizeMedal('snapper', 7000)).toBe('gold');
      expect(sizeMedal('snapper', 2000)).toBe('bronze');
      expect(fishCoins('gumboot', 1000)).toBe(0);
      expect(fishCoins('sprat', 20)).toBe(1);
      expect(isGiant('kingfish', 27_000)).toBe(true);
      expect(isGiant('snapper', 8000)).toBe(false);
      const more = addTrip(p, [{ fish: 'snapper', grams: 7500, outcome: 'caught' }, { fish: 'hapuku', grams: 12_000, outcome: 'caught' }], D1);
      expect(more).toMatchObject({ newSpecies: ['hapuku'], records: ['snapper'] });
      expect(more.progress).toMatchObject({ big: 1, trips: 2, pointTrips: { day: D1, n: 2 } });
      // Only the day's first POINT_TRIPS_A_DAY trips give points.
      let q = emptyProgress();
      const paid = Array.from({ length: POINT_TRIPS_A_DAY + 1 }, () => {
        const t = addTrip(q, [], D1);
        q = t.progress;
        return t.points;
      });
      expect([paid[0], paid[POINT_TRIPS_A_DAY - 1], paid[POINT_TRIPS_A_DAY]]).toEqual([2, 2, 0]);
      // The shop: level by level, the price comes out of the coins, the boat opens the spots in order.
      let s = { ...emptyProgress(), coins: 3000, trips: 1 };
      for (const item of ['line', 'line', 'line', 'boat', 'boat', 'lantern', 'finder', 'bait', 'rod', 'reel']) {
        const r = buyItem(s, item);
        if ('refused' in r) throw new Error(r.refused);
        s = r;
      }
      expect(s.gear).toEqual({ ...emptyGear(), line: 3, reel: 1, rod: 1, bait: 1, boat: 2, lantern: 1, finder: 1 });
      expect(s.coins).toBe(3000 - (60 + 200 + 500) - (250 + 800) - 150 - 200 - 120 - 80 - 90);
      expect([spotOpen(s, 'rocks'), spotOpen(s, 'harbour'), spotOpen(s, 'deep'), timeOpen(s, 'night')]).toEqual([true, true, true, true]);
      expect([buyItem(s, 'boat'), buyItem(emptyProgress(), 'line'), buyItem(s, 'nope')]).toEqual([{ refused: 'maxed' }, { refused: 'coins' }, { refused: 'unknown' }]);
      expect(nextStep({ ...emptyProgress(), trips: 1, coins: 260 })).toBe('Buy the Dinghy for 250 coins to fish the Harbour');
      // An old or empty save gets every field.
      expect(readProgress({ coins: 5, gear: { line: 9 }, log: { snapper: { n: 2, bestG: 900, medal: 'gold' }, nonsense: {} } })).toMatchObject({
        coins: 5, fish: 0, gear: { line: 3, boat: 0 }, golds: 1, log: { snapper: { n: 2, bestG: 900, medal: 'gold' } },
      });
      expect(Object.keys(readProgress(null).log)).toEqual([]);
    }
    // server: load, start (the first trip is the Wharf), a right answer hooks and a wrong one misses, finish saves once and sells the bin
    {
      const { clock, log, services, call } = setup();
      const loaded = (await call('amy', { type: 'load' })).body as Record<string, any>;
      expect(loaded).toMatchObject({ enabled: true, maths: true, gentle: false, today: '2026-12-01', nextStep: 'Go fishing at the Wharf', pointTripsLeft: POINT_TRIPS_A_DAY });
      expect(loaded.progress.ask).toBeUndefined();

      const started = await call('amy', { type: 'start', spot: 'deep', time: 'night' });
      expect(started.status).toBe(200);
      const trip = started.body as unknown as StartReply;
      expect(trip).toMatchObject({ spot: 'wharf', time: 'morning', firstTrip: true, maths: true });
      expect([trip.bites.length, trip.questions.length]).toEqual([FIRST_TRIP.casts, FIRST_TRIP.casts]);
      expect(JSON.stringify(trip.questions)).not.toContain('"answer"');
      expect(trip.bites).toEqual(planTrip(trip.seed, 'wharf', 'morning', FIRST_TRIP.casts, true));

      const kept = (await services.run('amy', trip.seed)) as NonNullable<Awaited<ReturnType<typeof services.run>>> & object;
      const answerOf = (slot: number) => markQuestion(kept.questions[slot])!.answer;
      const send = (slot: number, value: number) => call('amy', { type: 'answer', seed: trip.seed, slot, value, ms: 2000 });
      expect((await send(0, answerOf(0))).body).toEqual({ correct: true, answer: answerOf(0) });
      expect((await send(1, answerOf(1))).body).toEqual({ correct: true, answer: answerOf(1) });
      expect((await send(2, answerOf(2) + 1)).body).toEqual({ correct: false, answer: answerOf(2) });
      // Sent twice: the first mark stands and nothing is recorded again.
      expect((await send(2, answerOf(2))).body).toEqual({ correct: false, answer: answerOf(2), again: true });
      expect((await send(9, 1)).status).toBe(400);
      expect(log.answers.map((a) => a.once)).toEqual([`${trip.seed}:0`, `${trip.seed}:1`, `${trip.seed}:2`]);

      const fights = trip.bites.map((b, slot) => (slot < 2 ? encodeInputs(botFight(b, trip.stats, { gentle: false, safe: true }, 6).inputs) : ''));
      // Too fast: the clock has not moved.
      expect((await call('amy', { type: 'finish', seed: trip.seed, fights })).body).toMatchObject({ code: 'too-fast' });
      clock.now += 120_000;
      expect((await call('amy', { type: 'finish', seed: trip.seed, fights: ['nonsense'] })).status).toBe(400);
      const done = await call('amy', { type: 'finish', seed: trip.seed, fights });
      expect(done.status).toBe(200);
      const fin = done.body as unknown as FinishReply;
      expect(fin.results.map((r) => r.outcome)).toEqual(['caught', 'caught', 'missed', 'missed']);
      expect(fin.coins).toBe(fin.results.reduce((n, r) => n + r.coins, 0));
      expect(fin.progress).toMatchObject({ trips: 1, fish: 2, coins: fin.coins, guideDone: true });
      expect(fin.points).toBe(2 + fin.newSpecies.length);
      expect(log.points).toEqual([{ player: 'amy', points: fin.points, once: `reel:${trip.seed}` }]);
      // Finish twice counts once.
      expect((await call('amy', { type: 'finish', seed: trip.seed, fights })).body).toMatchObject({ code: 'ended' });
      expect(((await call('amy', { type: 'load' })).body as any).progress).toMatchObject({ trips: 1, fish: 2 });
      // Someone else's trip is not yours.
      expect((await call('ben', { type: 'finish', seed: trip.seed, fights })).status).toBe(404);

      // Second trip: the Rocks are open now, the Harbour and night are not; 6 casts; every answer wrong means nothing is caught.
      expect((await call('amy', { type: 'start', spot: 'harbour', time: 'day' })).body).toMatchObject({ code: 'locked' });
      expect((await call('amy', { type: 'start', spot: 'rocks', time: 'night' })).body).toMatchObject({ code: 'locked' });
      expect((await call('amy', { type: 'start', spot: 'rocks', time: 'sunset' })).status).toBe(400);
      const second = (await call('amy', { type: 'start', spot: 'rocks', time: 'day', gentle: true })).body as unknown as StartReply;
      expect([second.spot, second.firstTrip, second.gentle, second.bites.length]).toEqual(['rocks', false, true, 6]);
      clock.now += 1000;
      const nothing = (await call('amy', { type: 'finish', seed: second.seed, fights: [] })).body as unknown as FinishReply;
      expect(nothing.results.every((r) => r.outcome === 'missed') && nothing.coins === 0).toBe(true);
      // Switched off for the class.
      const off = setup(() => ({ enabled: false, maths: true }));
      expect((await off.call('amy', { type: 'start', spot: 'wharf', time: 'day' })).body).toMatchObject({ code: 'off' });
      // server: the tackle shed asks one question, a right answer buys once, a wrong one buys nothing, and maths off buys straight away
      {
        const { services, log, call, clock } = setup();
        const give = (player: string, coins: number) => {
          const had = services.data.players[player];
          services.data.players[player] = { version: (had?.version ?? 0) + 1, progress: { ...readProgress(had?.progress), coins, trips: 1 } };
        };
        give('amy', 300);
        expect((await call('amy', { type: 'shop', ask: 'nope' })).body).toMatchObject({ code: 'unknown' });
        expect((await call('amy', { type: 'shop', ask: 'reel' })).status).toBe(200);
        give('amy', 300);
        const asked = (await call('amy', { type: 'shop', ask: 'boat' })).body as Record<string, any>;
        expect(asked.item).toBe('boat');
        expect(asked.ask).toBeDefined();
        expect(asked.progress.ask).toBeUndefined();
        const stored = readProgress(services.data.players.amy.progress).ask!;
        const answer = markQuestion(stored.question)!.answer;
        const wrong = (await call('amy', { type: 'shop', answer: answer + 1, ms: 3000 })).body;
        expect(wrong).toMatchObject({ correct: false, bought: false, answer });
        expect(readProgress(services.data.players.amy.progress)).toMatchObject({ coins: 300, gear: { boat: 0 } });
        expect((await call('amy', { type: 'shop', answer, ms: 3000 })).body).toMatchObject({ code: 'no-ask' });
        clock.now += 60_000;
        await call('amy', { type: 'shop', ask: 'boat' });
        const right = markQuestion(readProgress(services.data.players.amy.progress).ask!.question)!.answer;
        expect((await call('amy', { type: 'shop', answer: right, ms: 3000 })).body).toMatchObject({ correct: true, bought: true, item: 'boat', progress: { coins: 50, gear: { boat: 1 } } });
        expect(log.answers.filter((a) => a.once.endsWith(':boat')).map((a) => a.answers[0].correct)).toEqual([false, true]);
        expect((await call('amy', { type: 'shop', ask: 'rod' })).body).toMatchObject({ code: 'coins' });
        // Maths off: bought straight away, and every bite hooks.
        const off = setup(() => ({ enabled: true, maths: false }));
        off.services.data.players.zed = { version: 1, progress: { ...emptyProgress(), coins: 100, trips: 1 } };
        expect((await off.call('zed', { type: 'shop', ask: 'line' })).body).toMatchObject({ bought: true, progress: { coins: 40, gear: { line: 1 } } });
        const trip = (await off.call('zed', { type: 'start', spot: 'beach', time: 'day' })).body as unknown as StartReply;
        expect(trip.questions).toEqual([]);
        expect((await off.call('zed', { type: 'answer', seed: trip.seed, slot: 0, value: 1 })).status).toBe(400);
        off.clock.now += 200_000;
        const stats = trip.stats;
        const fights = trip.bites.map((b) => encodeInputs(botFight(b, stats, { gentle: false, safe: false }, 6).inputs));
        const fin = (await off.call('zed', { type: 'finish', seed: trip.seed, fights })).body as unknown as FinishReply;
        expect(fin.results.every((r) => r.outcome !== 'missed')).toBe(true);
        expect(fin.progress.fish).toBeGreaterThan(0);
        expect((await off.call('zed', { type: 'guide' })).body).toMatchObject({ progress: { guideDone: true } });
      }
      // server: every ladder skill makes bite and shop questions the server can mark
      {
        for (const skill of LADDER) {
          const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
          const context = { facts: [], settings: {}, focus };
          const qs = makeTripQuestions(context, 6, seededRandom(`seed-${skill.id}`));
          expect(qs.length, skill.id).toBe(6);
          for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
          expect(markQuestion(makeAskQuestion(context, seededRandom(`ask-${skill.id}`))), skill.id).not.toBeNull();
        }
        const all = makeTripQuestions({ facts: [], settings: {}, focus: null }, 10, seededRandom('all'));
        expect([all.length, all.every((q) => markQuestion(q) !== null)]).toEqual([10, true]);
      }
    }
  });
});
