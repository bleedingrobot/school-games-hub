// Bolt Brawlers' rules and server (docs/plans/brawl/CONTRACT.md). The bot fights every rival the contract names (a few hundred
// ms in all), so the tests prove each can be beaten with every Super right and every one wrong, and that a replay of the
// encoded inputs gives the same state. The server tests use memoryServices.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botFight } from './bot';
import { addFight, champOpen, champOpensTomorrow, emptyProgress, nextStep, opensTomorrow, readProgress, rivalOpen, type FightSummary, type Progress } from './collection';
import { BOLTS_A_DAY, BTN, FIRST_FIGHT_FLOOR, MAX_INPUT_TEXT, METER_MAX, SUPER_MISS_METER, SUPER_SLOTS } from './config';
import { decodeInputs, encodeInputs, medalFor, newFight, replayFight, resolveSuper, stateKey, stepFight, type FightState } from './engine';
import { buyPart, fitLook, FULL_LOADOUT, loadoutFrom, sellPart, START_LOADOUT, type Loadout } from './garage';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleBrawl, makeAskQuestion, makeRunQuestions, type FinishReply, type StartReply } from './server';
import { championOf, RIVALS } from './rivals';

const fight = (rival: string, extra: Partial<FightSummary> = {}): FightSummary => ({
  rival, gentle: false, maths: true, outcome: 'won', medal: 'bronze', hpLeftPct: 40, bolts: 150, hits: 20, bestCombo: 3, supersLanded: 1, flawlessRounds: 0, ...extra,
});

describe('Bolt Brawlers rules and server', () => {
  const setup = (settings?: MemoryOptions['settings']) => {
    const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock.now, random: seededRandom('brawl-server'), log, settings });
    const call = (player: string, body: Record<string, unknown>) => handleBrawl(services, player, body);
    return { clock, log, services, call };
  };

  it('fights: the bot beats every rival the contract names (Supers right or wrong), replays are the same fight, a Super pauses for its answer, the first fight keeps 20 power, and inputs are sent as changes and refused when bad', async () => {
    // Every rival in Gentle with the starting loadout, rivals 1-4 normal with it, all 12 normal with everything bought.
    const plans: Array<[Loadout, boolean, number]> = [[START_LOADOUT, true, 12], [START_LOADOUT, false, 4], [FULL_LOADOUT, false, 12]];
    for (const rival of RIVALS) {
      for (const [loadout, gentle, upTo] of plans) {
        if (rival.n > upTo) continue;
        for (const right of [true, false]) {
          const label = `rival ${rival.n} ${gentle ? 'gentle' : 'normal'} armour ${loadout.armour} supers ${right ? 'right' : 'wrong'}`;
          const run = botFight(rival.n, loadout, { gentle, superRight: right, seed: rival.n * 7 });
          expect(run.state.outcome, label).toBe('won');
          expect(run.state.supers.every((x) => x === right), label).toBe(true);
          // Sent as text and replayed: the same fight (the server's check).
          const replay = replayFight(rival.n, loadout, decodeInputs(encodeInputs(run.masks)) ?? [], run.superRight, { gentle, seed: rival.n * 7 });
          expect([replay.valid, stateKey(replay.state)], label).toEqual([true, stateKey(run.state)]);
        }
      }
    }
    // Champion rematches: tougher rivals (1.3× damage, faster, more blocking, a Super each), still beaten by the bot in Gentle with
    // everything bought, Supers right or wrong; the replay is the same fight, and a champion win pays 1.5× bolts.
    for (const rival of RIVALS) {
      const c = championOf(rival);
      expect([c.damage, c.usesSuper, c.cpu.react <= rival.cpu.react, c.cpu.block > rival.cpu.block, c.look.trim]).toEqual([Math.round(rival.damage * 1.3 * 100) / 100, true, true, true, '#f5c518']);
      for (const right of [true, false]) {
        const label = `champion ${rival.n} supers ${right ? 'right' : 'wrong'}`;
        const run = botFight(rival.n, FULL_LOADOUT, { gentle: true, champion: true, superRight: right, seed: rival.n * 11 });
        expect([run.state.outcome, run.state.champion], label).toEqual(['won', true]);
        const replay = replayFight(rival.n, FULL_LOADOUT, decodeInputs(encodeInputs(run.masks)) ?? [], run.superRight, { gentle: true, champion: true, seed: rival.n * 11 });
        expect([replay.valid, stateKey(replay.state)], label).toEqual([true, stateKey(run.state)]);
        expect(replayFight(rival.n, FULL_LOADOUT, run.masks, run.superRight, { gentle: true, seed: rival.n * 11 }).state.champion, label).toBe(false);
      }
    }
    {
      const c = botFight(3, FULL_LOADOUT, { gentle: true, champion: true, seed: 5 }).state;
      const base = c.hitsLanded * 2 + c.roundsWon * 20 + c.supersLanded * 10 + 60;
      expect(c.boltsGot).toBe(Math.round(base * 1.5));
    }

    // A lost replay of the same inputs against the wrong seed is a different fight; a cut-short one is not valid.
    const one = botFight(1, START_LOADOUT, { seed: 3 });
    expect(medalFor(one.state)).toBe('gold');
    expect(replayFight(1, START_LOADOUT, one.masks.slice(0, -5), one.superRight, { seed: 3 }).valid).toBe(false);
    expect(medalFor(botFight(1, START_LOADOUT, { seed: 3, gentle: true }).state)).toBe('silver');

    // A Super: the step that asks leaves it pending and nothing moves until it's answered; right rushes in, wrong halves the bar.
    const toSuper = (): FightState => {
      const s = newFight(2, START_LOADOUT, { seed: 9 });
      while (s.phase !== 'fight') stepFight(s, 0);
      s.fighters[0].meter = METER_MAX;
      stepFight(s, BTN.SUPER);
      return s;
    };
    const ask = toSuper();
    expect(ask.pendingSuper).toEqual({ index: 0 });
    const frozen = stateKey(ask);
    expect(stepFight(ask, BTN.PUNCH)).toEqual([]);
    expect(stateKey(ask)).toBe(frozen);
    expect(resolveSuper(ask, true).map((e) => e.type)).toEqual(['super-go']);
    expect([ask.pendingSuper, ask.fighters[0].move, ask.fighters[0].meter, ask.supers]).toEqual([null, 'super', 0, [true]]);
    const wrong = toSuper();
    expect(resolveSuper(wrong, false).map((e) => e.type)).toEqual(['super-miss']);
    expect([wrong.fighters[0].move, wrong.fighters[0].meter]).toEqual([null, SUPER_MISS_METER]);
    // Maths off: the Super goes at once, nothing pending; past SUPER_SLOTS asks count right too.
    const off = newFight(2, START_LOADOUT, { seed: 9, maths: false });
    while (off.phase !== 'fight') stepFight(off, 0);
    off.fighters[0].meter = METER_MAX;
    expect(stepFight(off, BTN.SUPER).map((e) => e.type)).toContain('super-go');
    expect(off.pendingSuper).toBeNull();
    const late = toSuper();
    resolveSuper(late, true);
    late.superAsks = SUPER_SLOTS;
    while (late.fighters[0].move) stepFight(late, 0);
    late.fighters[0].meter = METER_MAX;
    stepFight(late, BTN.SUPER);
    expect(late.pendingSuper).toBeNull();

    // The first fight: a robot that never moves is hit but keeps 20 power; it isn't KO'd.
    const idle = newFight(4, START_LOADOUT, { seed: 5, firstFight: true });
    let minHp = 100;
    while (!idle.finished) {
      stepFight(idle, 0);
      minHp = Math.min(minHp, idle.fighters[0].hp);
    }
    expect(minHp).toBe(FIRST_FIGHT_FLOOR);

    // Inputs: changes only, refused when malformed, too long or too big.
    const masks = [0, 0, BTN.RIGHT, BTN.RIGHT | BTN.PUNCH, 0];
    expect(encodeInputs(masks)).toBe('0:0,2:2,3:i,4:0,5:-');
    expect(decodeInputs(encodeInputs(masks))).toEqual(masks);
    for (const badText of ['', '0:0', '1:0,2:-', '0:zzzz,1:-', `0:0,${(6 * 3600 + 1).toString(36)}:-`, 'x'.repeat(MAX_INPUT_TEXT + 1)]) expect(decodeInputs(badText), badText).toBeNull();
    // Server.
    {
    {
      const D1 = '2026-12-01';
      const D2 = '2026-12-02';
      let p = emptyProgress();
      expect([rivalOpen(p, 1, D1), rivalOpen(p, 2, D1)]).toEqual([true, false]);
      const first = addFight(p, fight('1', { medal: 'silver', flawlessRounds: 1 }), D1);
      expect(first.unlocks).toMatchObject({ firstWin: true, newRival: false, rivalTomorrow: true, boltsBanked: 150 });
      p = first.progress;
      expect([rivalOpen(p, 2, D1), opensTomorrow(p, D1), rivalOpen(p, 2, D2), rivalOpen(p, 2, D1, true)]).toEqual([false, true, true, true]);
      p = addFight(p, fight('2'), D2).progress;
      expect([rivalOpen(p, 3, D2), rivalOpen(p, 3, D2, false, true), rivalOpen(p, 3, '2026-12-03')]).toEqual([false, true, true]);
      // Rematches (and losses) bank at most BOLTS_A_DAY a day; a first win always pays in full.
      for (let i = 0; i < 5; i++) p = addFight(p, fight('1', { bolts: 200 }), D2).progress;
      expect(p.boltsBanked).toEqual({ day: D2, n: BOLTS_A_DAY });
      expect(addFight(p, fight('2', { outcome: 'lost', medal: null }), D2).unlocks).toMatchObject({ lost: true, boltsBanked: 0, capped: true });
      expect(addFight(p, fight('3', { bolts: 900 }), '2026-12-03').unlocks).toMatchObject({ firstWin: true, boltsBanked: 900 });
      // The database's achievement counts read these fields.
      expect(p.rivals['1']).toEqual({ wins: 6, losses: 0, medal: 'silver', bestHp: 40, firstWinDay: D1 });
      expect([p.wins, p.supersLanded, p.flawless, p.bestCombo, p.champions, p.guideDone, p.bolts, p.boltsTotal]).toEqual([7, 7, 1, 3, 0, true, 150 + 150 + 500, 800]);
      expect(addFight({ ...p, rivals: { ...p.rivals, '3': { wins: 1, losses: 0, medal: 'bronze', bestHp: 1, firstWinDay: D1 } } }, fight('4'), D2).progress.champions).toBe(1);
      expect(Object.keys(p.gear)).toEqual(['armour', 'core', 'charger', 'uppercut', 'spin', 'paints', 'tops', 'paint', 'top']);

      // The Garage: prices from the plan, half back when sold (not the free levels or the Spark Ball), looks fitted free.
      let g: Progress = { ...emptyProgress(), bolts: 10_000 };
      const step = (r: ReturnType<typeof buyPart<Progress>>): Progress => {
        if ('refused' in r) throw new Error(r.refused);
        return r;
      };
      for (const id of ['uppercut', 'spin', 'armour', 'armour', 'armour', 'core', 'core', 'charger', 'charger', 'paint-teal', 'top-crown']) g = step(buyPart(g, id));
      expect(g.bolts).toBe(10_000 - 250 - 400 - (150 + 400 + 800) - (300 + 700) - (250 + 600) - 80 - 120);
      expect(loadoutFrom(g.gear)).toEqual(FULL_LOADOUT);
      expect([buyPart(g, 'armour'), buyPart(g, 'nope'), buyPart({ ...g, bolts: 10 }, 'paint-red')]).toEqual([{ refused: 'maxed' }, { refused: 'unknown' }, { refused: 'bolts' }]);
      const sold = step(sellPart(g, 'armour'));
      expect([sold.bolts - g.bolts, sold.gear.armour]).toEqual([400, 3]);
      expect([sellPart(g, 'spark'), sellPart(emptyProgress(), 'core')]).toEqual([{ refused: 'nothing' }, { refused: 'nothing' }]);
      expect(step(sellPart(g, 'paint-teal')).gear).toMatchObject({ paint: 'orange', paints: ['orange'] });
      // Next step: one action in a pupil's words.
      expect(nextStep(emptyProgress(), D1)).toBe('Fight rival 1: Rusty');
      const won = addFight(emptyProgress(), fight('1', { bolts: 260 }), D1).progress;
      expect(nextStep(won, D1)).toBe('Buy Rocket Uppercut for 250 bolts');
      expect(nextStep({ ...won, bolts: 0 }, D1)).toBe('A new rival opens tomorrow. Gold on Rusty needs a 2-0 win with half your power left.');
      expect(nextStep({ ...won, bolts: 0 }, D2)).toBe('Fight rival 2: Clank');
    }
    {
      // Champion mode: shut until Mega Bolt is beaten, then one Champion rematch a day in ladder order (Unlimited / Double Turns as
      // rivals); its own medals; a first champion win pays in full, unlocks that rival's paint (fitted free) and counts by league.
      const D1 = '2026-12-01';
      const D2 = '2026-12-02';
      const all: Progress['rivals'] = {};
      for (const r of RIVALS) all[r.id] = { wins: 1, losses: 0, medal: 'bronze', bestHp: 10, firstWinDay: D1 };
      expect(champOpen({ ...emptyProgress(), rivals: { ...all, '12': { ...all['12'], wins: 0 } } }, 1, D1)).toBe(false);
      let c: Progress = { ...emptyProgress(), rivals: all };
      expect([champOpen(c, 1, D1), champOpen(c, 2, D1), champOpensTomorrow(c, D1), nextStep({ ...c, bolts: 0 }, D1)]).toEqual([true, false, false, 'Champion rematch 1: Rusty']);
      const w = addFight(c, fight('1', { champion: true, medal: 'silver', bolts: 300 }), D1);
      expect(w.unlocks).toMatchObject({ champion: true, champFirstWin: true, firstWin: false, champTomorrow: true, newPaint: 'rival-1', boltsBanked: 300 });
      c = w.progress;
      expect([c.champ['1'], c.rivals['1'].medal, c.champWins, c.champYard, c.paintsRival, c.gear.paints.includes('rival-1')]).toEqual([
        { wins: 1, medal: 'silver', firstWinDay: D1 }, 'bronze', 1, 1, ['rival-1'], true,
      ]);
      expect([champOpen(c, 2, D1), champOpensTomorrow(c, D1), champOpen(c, 2, D2), champOpen(c, 2, D1, true), champOpen(c, 2, D1, false, true)]).toEqual([false, true, true, true, true]);
      expect(nextStep({ ...c, bolts: 0 }, D1)).toBe('A new Champion rematch opens tomorrow. Fight again for more bolts!');
      const again2 = addFight({ ...c, boltsBanked: { day: D1, n: BOLTS_A_DAY - 10 } }, fight('1', { champion: true, bolts: 300 }), D1);
      expect([again2.unlocks.boltsBanked, again2.unlocks.newPaint, again2.progress.champWins, again2.progress.paintsRival]).toEqual([10, null, 2, ['rival-1']]);
      expect(addFight(c, fight('1', { champion: true, outcome: 'lost', medal: null }), D1).progress.champ['1'].wins).toBe(1);
      const fitted = fitLook(c, { paint: 'rival-1' });
      expect('refused' in fitted ? fitted : fitted.gear.paint).toBe('rival-1');
      expect(fitLook(emptyProgress(), { paint: 'rival-1' })).toEqual({ refused: 'not-owned' });
      expect(readProgress({ ...emptyProgress(), gear: { ...emptyProgress().gear, paints: ['orange'] }, paintsRival: ['rival-5'] }).gear.paints).toEqual(['orange', 'rival-5']);
    }
    // Every ladder skill makes Super questions the server can mark (Garage questions come from the same picker).
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeRunQuestions({ facts: [], settings: {}, focus }, seededRandom(`seed-${skill.id}`));
      expect(qs.length, skill.id).toBe(SUPER_SLOTS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
    expect(markQuestion(makeAskQuestion({ facts: [], settings: {}, focus: null }, seededRandom('ask')))).not.toBeNull();

    const { clock, log, services, call } = setup();
    expect((await call('amy', { type: 'start', rival: '2' })).body.code).toBe('locked');
    const start = await call('amy', { type: 'start', rival: '1', gentle: false });
    expect(start.status).toBe(200);
    const s = start.body as unknown as StartReply;
    expect([s.supers.length, s.firstFight, s.loadout, s.gentle]).toEqual([SUPER_SLOTS, true, START_LOADOUT, false]);
    expect(JSON.stringify(s)).not.toMatch(/"answer"|factKey/);
    const kept = services.data.runs[0].run.questions;
    // Right, again (the first mark stands, recorded once), a wrong one, a slot that doesn't exist, another pupil's seed.
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toEqual({ correct: true, answer: kept[0].answer });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 1, value: kept[1].answer + 1, ms: 3000 })).body).toMatchObject({ correct: false });
    expect(log.answers.map((a) => a.once)).toEqual([`${s.seed}:0`, `${s.seed}:1`]);
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: SUPER_SLOTS, value: 1, ms: 1 })).status).toBe(400);
    expect((await call('ben', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 1 })).status).toBe(404);

    // The browser plays with the seed text; the server replays with its marks (slot 0 right, 1 wrong, the rest unanswered: wrong).
    const marks = [true, false, false, false, false, false];
    const bot = botFight(1, s.loadout, { seed: s.seed, firstFight: true, superRight: true });
    const played = replayFight(1, s.loadout, bot.masks, marks, { seed: s.seed, firstFight: true });
    expect(played.valid).toBe(true);
    const inputs = encodeInputs(bot.masks);
    expect((await call('ben', { type: 'finish', seed: s.seed, inputs })).status).toBe(404);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('too-fast');
    clock.now += 400_000;
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs: encodeInputs(bot.masks.slice(0, -5)) })).body.code).toBe('not-done');
    const done = await call('amy', { type: 'finish', seed: s.seed, inputs });
    expect(done.status).toBe(200);
    const f = done.body as unknown as FinishReply;
    expect([f.outcome, f.medal, f.bolts, f.supers, f.roundsWon]).toEqual(['won', medalFor(played.state), played.state.boltsGot, played.state.supers, 2]);
    expect(f.unlocks).toMatchObject({ firstWin: true, rivalTomorrow: true, boltsBanked: f.bolts });
    expect(f.progress).toMatchObject({ bolts: f.bolts, guideDone: true, fights: 1, wins: 1, rivals: { '1': { wins: 1 } } });
    expect(log.points).toEqual([{ player: 'amy', points: 2 + 5 + (f.medal === 'gold' ? 3 : 0), once: `brawl:${s.seed}` }]);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('ended');

    // Rival 2 opens the next NZ day; the class's gentle switch makes every fight Gentle; switched off says so.
    expect((await call('amy', { type: 'start', rival: 2 })).body.code).toBe('locked');
    expect((await call('amy', { type: 'load' })).body).toMatchObject({ opensTomorrow: true, pointRunsLeft: 9, goesLeft: 9 });
    clock.now += 24 * 3600_000;
    expect((await call('amy', { type: 'start', rival: 2 })).status).toBe(200);
    expect(((await setup(() => ({ enabled: true, maths: true, gentle: true })).call('dan', { type: 'start', rival: '1' })).body as unknown as StartReply).gentle).toBe(true);
    expect((await setup(() => ({ enabled: false, maths: true })).call('eve', { type: 'start', rival: '1' })).body.code).toBe('off');

    // The Garage: a question first; wrong buys nothing and shows the answer; right buys at the price; sell half back; fit free.
    services.data.players.amy.progress.bolts = 300;
    expect((await call('amy', { type: 'shop', ask: 'spin' })).body.code).toBe('bolts');
    expect((await call('amy', { type: 'shop', answer: 5, ms: 1000 })).body.code).toBe('no-ask');
    const asked = await call('amy', { type: 'shop', ask: 'uppercut' });
    expect(asked.body).toMatchObject({ item: 'uppercut' });
    expect(JSON.stringify(asked.body)).not.toMatch(/"answer"|factKey/);
    const ask = services.data.players.amy.progress.ask!;
    expect(JSON.stringify((await call('amy', { type: 'load' })).body)).not.toContain(String(ask.at));
    const answer = markQuestion(ask.question)!.answer;
    expect((await call('amy', { type: 'shop', answer: answer + 1, ms: 2000 })).body).toMatchObject({ correct: false, answer, bought: false, progress: { bolts: 300, gear: { uppercut: false } } });
    clock.now += 5000;
    await call('amy', { type: 'shop', ask: 'uppercut' });
    const second = services.data.players.amy.progress.ask!;
    expect((await call('amy', { type: 'shop', answer: markQuestion(second.question)!.answer, ms: 2500 })).body).toMatchObject({ correct: true, bought: true, progress: { bolts: 50, gear: { uppercut: true } } });
    expect(log.answers.slice(-2).map((a) => [a.once, a.answers[0].correct])).toEqual([[`${ask.at}:uppercut`, false], [`${second.at}:uppercut`, true]]);
    expect((await call('amy', { type: 'shop', sell: 'uppercut' })).body).toMatchObject({ progress: { bolts: 175, gear: { uppercut: false } } });
    expect((await call('amy', { type: 'shop', fit: { paint: 'teal' } })).body.code).toBe('not-owned');
    expect((await call('amy', { type: 'shop', fit: { top: null, paint: 'orange' } })).status).toBe(200);
    // Maths off: buys straight away, and fights have no Super questions.
    const off = setup(() => ({ enabled: true, maths: false }));
    off.services.data.players.ben = { version: 1, progress: { ...emptyProgress(), guideDone: true, bolts: 200 } };
    expect((await off.call('ben', { type: 'shop', ask: 'paint-red' })).body).toMatchObject({ bought: true, progress: { bolts: 120, gear: { paint: 'red' } } });
    expect(((await off.call('ben', { type: 'start', rival: '1' })).body as unknown as StartReply).supers).toEqual([]);
    // A Champion rematch through the server: refused until Mega Bolt is beaten, kept with the fight, replayed as a champion fight.
    expect((await off.call('ben', { type: 'start', rival: '1', champion: true })).body.code).toBe('locked');
    const beaten: Progress['rivals'] = {};
    for (const r of RIVALS) beaten[r.id] = { wins: 1, losses: 0, medal: 'bronze', bestHp: 10, firstWinDay: '2026-11-01' };
    off.services.data.players.ben = { version: 2, progress: { ...off.services.data.players.ben.progress, rivals: beaten, gear: { armour: 4, core: 3, charger: 3, uppercut: true, spin: true, paints: ['orange', 'teal'], tops: ['crown'], paint: 'teal', top: 'crown' } } };
    expect((await off.call('ben', { type: 'load' })).body).toMatchObject({ champion: { open: true, rivals: ['1'], opensTomorrow: false } });
    expect((await off.call('ben', { type: 'start', rival: '2', champion: true })).body.code).toBe('locked');
    const cs = (await off.call('ben', { type: 'start', rival: '1', champion: true, gentle: true })).body as unknown as StartReply;
    expect([cs.champion, cs.loadout]).toEqual([true, FULL_LOADOUT]);
    const cbot = botFight(1, cs.loadout, { seed: cs.seed, gentle: true, champion: true, maths: false });
    off.clock.now += 400_000;
    const cf = (await off.call('ben', { type: 'finish', seed: cs.seed, inputs: encodeInputs(cbot.masks) })).body as unknown as FinishReply;
    expect([cf.outcome, cf.bolts, cf.unlocks.champFirstWin, cf.unlocks.newPaint, cf.progress.champ['1']?.wins]).toEqual(['won', cbot.state.boltsGot, true, 'rival-1', 1]);
    expect((await off.call('ben', { type: 'shop', fit: { paint: 'rival-1' } })).body).toMatchObject({ progress: { gear: { paint: 'rival-1' } } });
    }
  });
});
