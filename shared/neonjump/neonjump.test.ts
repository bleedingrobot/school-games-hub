// Neon Jump's rules and server (docs/plans/neonjump/CONTRACT.md). The bot's runs are kept in medals.ts by the sim
// (npm run neonjump:sim -- --write-medals); replaying them here proves every level can be finished and the medals are
// up to date, without searching for a way through in the test.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botRun, packInputs, unpackInputs } from './bot';
import { addRun, buyLook, emptyProgress, levelOpen, opensTomorrow, wearLook, type Progress, type RunSummary } from './collection';
import { BITS_A_DAY, BUMP_PENALTY_STEPS, GOLD_SLACK, RIGHT, SILVER_SLACK } from './config';
import { bossAt, decodeInputs, encodeInputs, newRun, replayRun, scoreRun, stateKey, stepRun } from './engine';
import { buildCourse, LEVELS } from './levels';
import { BOT_RUNS } from './medals';
import { doorLabels, rightLanes, slotPlan } from './maths';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { kidReach } from './reach';
import { fitsSign, handleNeonJump, makeRunQuestions, type FinishReply, type StartReply } from './server';

const TABLE: Record<string, { stations: number; doors: number[] }> = {
  1: { stations: 2, doors: [] }, 2: { stations: 2, doors: [] }, 3: { stations: 3, doors: [2] }, 4: { stations: 3, doors: [2, 2] },
  5: { stations: 3, doors: [2, 3] }, 6: { stations: 3, doors: [3, 3] }, 7: { stations: 4, doors: [3, 3, 3] },
  8: { stations: 4, doors: [3, 3, 3] }, 9: { stations: 4, doors: [3, 3, 3] }, 10: { stations: 4, doors: [3, 3, 3, 3] },
};
const marks = (n: number, right: boolean) => Array.from({ length: n }, () => right);
const run = (id: string, kind: string) => unpackInputs(BOT_RUNS[id]?.[kind] ?? '') ?? [];

describe('Neon Jump rules', () => {
  it('every level can be finished (normal and Gentle, every answer right or wrong, maths off, kid-sized jumps) and its medals are the bot’s', () => {
    for (const def of LEVELS) {
      const course = buildCourse(def);
      const gentle = buildCourse(def, true);
      const slots = course.boss?.slots ?? 0;
      // The plan's table: stations, door groups and lanes, 3 chips and a gear, about 100 bits, bosses on 5 and 10.
      expect([course.stations.length, course.doors.map((d) => d.lanes.length)], def.id).toEqual([TABLE[def.id].stations, TABLE[def.id].doors]);
      expect([course.chipsOf, course.items.filter((i) => i.kind === 'gear').length, !!course.boss], def.id).toEqual([3, 1, def.n === 5 || def.n === 10]);
      expect(course.bitsOf, def.id).toBeGreaterThan(80);
      expect(course.bitsOf, def.id).toBeLessThan(130);
      const normal = replayRun(course, run(def.id, 'normal'), marks(slots, true));
      expect(normal.valid, `${def.id} normal`).toBe(true);
      expect(replayRun(gentle, run(def.id, 'gentle'), marks(slots, true)).valid, `${def.id} gentle`).toBe(true);
      const wrongKind = course.boss ? 'wrong' : 'normal';
      expect(replayRun(course, run(def.id, wrongKind), marks(slots, false)).valid, `${def.id} all wrong`).toBe(true);
      expect(replayRun(gentle, run(def.id, course.boss ? 'gentleWrong' : 'gentle'), marks(slots, false)).valid, `${def.id} gentle all wrong`).toBe(true);
      const plain = replayRun(course, run(def.id, 'plain'), [], { maths: false });
      expect(plain.valid, `${def.id} maths off`).toBe(true);
      // Medals: gold is the bot's time (every station and door right) + 15%, silver + 40%.
      const best = scoreRun(normal.state, { stationsRight: course.stations.length, doorsRight: course.doors.length }).seconds;
      const plainSeconds = plain.state.t / 60;
      expect(course.medals, def.id).toEqual({ gold: Math.ceil(best * GOLD_SLACK), silver: Math.ceil(best * SILVER_SLACK), goldPlain: Math.ceil(plainSeconds * GOLD_SLACK), silverPlain: Math.ceil(plainSeconds * SILVER_SLACK) });
    }
    // Every bit, chip, gear, core, floating platform and the portal is reachable with ordinary (not perfect) jumps.
    for (const def of LEVELS) expect(kidReach(def).unreachable, `level ${def.id}`).toEqual([]);
    // It does catch a ledge that's too high (level 4's side ledge was 7 tiles up, 3 Dec 2026) and passes one 5 up.
    const ledge = (row: number) => ({ ...LEVELS[3], map: Array.from({ length: 14 }, (_, r) =>
      r >= 12 ? '#'.repeat(20) : r === 11 ? '.@.............P....' : r === row ? '......===...........' : '.'.repeat(20)) });
    expect(kidReach(ledge(5)).unreachable).toEqual([{ t: '=', c: 6, r: 5 }]);
    expect(kidReach(ledge(7)).unreachable).toEqual([]);
    // The bot is what made those runs: playing level 1 again gives the same inputs.
    const again = botRun(buildCourse(LEVELS[0]));
    expect(again && packInputs(again.masks)).toBe(BOT_RUNS['1'].normal);
  });

  it('replays a run exactly, refuses changed inputs, and a bump costs 3 s but never ends the run', () => {
    const course = buildCourse(LEVELS[0]);
    const masks = run('1', 'normal');
    const live = newRun(course);
    for (const m of masks) stepRun(course, live, m, { maths: true, bossRight: [] });
    const sent = decodeInputs(encodeInputs(masks));
    expect(sent).toEqual(masks);
    const replay = replayRun(course, sent ?? []);
    expect([replay.valid, stateKey(replay.state)]).toEqual([true, stateKey(live)]);
    expect(replay.state.docked).toEqual([true, true]);
    // Changed inputs don't reach the portal on their last step; bad text can't be read.
    expect(replayRun(course, masks.slice(0, -20)).valid).toBe(false);
    expect(replayRun(course, [...masks, RIGHT]).valid).toBe(false);
    expect(replayRun(course, masks.map((m, i) => (i > 300 && i < 360 ? 0 : m))).valid).toBe(false);
    for (const text of ['', '1:2,5:-', '0:9,5:-', '0:2,3:1,2:4,9:-', 'nonsense']) expect(decodeInputs(text), text).toBeNull();
    // A boss only falls to right answers: the level 5 run with every boss answer marked wrong doesn't finish.
    const factory = buildCourse(LEVELS[4]);
    expect(replayRun(factory, run('5', 'normal'), marks(8, false)).valid).toBe(false);
    // Hold right and never jump: a fall into the first gap is a bump, back at the start, still running.
    const s = newRun(course);
    let events: string[] = [];
    for (let i = 0; i < 600 && !events.includes('bump'); i++) events = stepRun(course, s, RIGHT, { maths: true, bossRight: [] }).map((e) => e.type);
    expect(s).toMatchObject({ bumps: 1, outcome: 'running', x: course.start.x });
    expect(scoreRun(s, { stationsRight: 0, doorsRight: 0 }).steps).toBe(s.t + BUMP_PENALTY_STEPS);
    // A bump in a boss arena before the first dock beams back to the pad, inside the arena the camera is locked to
    // (it used to go back to the last station, off the left of the screen: "Bit Bot vanished at the boss").
    for (const n of [5, 10]) {
      const c = buildCourse(LEVELS[n - 1]);
      const b = newRun(c);
      b.mode = 'run';
      b.t = 1;
      const at = bossAt(c, b, 2)!;
      b.x = at.x;
      b.y = at.bottom - 0.2;
      b.safeUntil = 0;
      b.docked.fill(true);
      const ev = stepRun(c, b, 0, { maths: true, bossRight: [] }).map((e) => e.type);
      expect(ev, `level ${n}`).toContain('bump');
      expect(b.x, `level ${n}`).toBeGreaterThanOrEqual(c.boss!.arena);
      expect(b.respawn, `level ${n}`).toBe(-2);
    }
  });

  it('opens one new level a day (Unlimited today opens it now), caps replay bits, and the Workshop sells looks only', () => {
    const finish = (level: string, extra: Partial<RunSummary> = {}): RunSummary => ({ level, maths: true, gentle: false, seconds: 40, medal: 'bronze', bumps: 1, stationsRight: 1, doorsRight: 0, bitsGot: 90, stomps: 2, chips: [true, false, false], gear: false, ...extra });
    const D1 = '2026-12-01';
    const D2 = '2026-12-02';
    let p: Progress = emptyProgress();
    expect([levelOpen(p, 1, D1), levelOpen(p, 2, D1)]).toEqual([true, false]);
    let r = addRun(p, finish('1'), D1);
    expect(r.unlocks).toMatchObject({ firstFinish: true, newLevel: false, levelTomorrow: true, newChips: 1, bitsEarned: 100, bitsBanked: 100 });
    p = r.progress;
    expect([levelOpen(p, 2, D1), opensTomorrow(p, D1), levelOpen(p, 2, D2), levelOpen(p, 2, D1, true)]).toEqual([false, true, true, true]);
    expect(addRun(emptyProgress(), finish('1'), D1, true).unlocks.newLevel).toBe(true);
    // Finishing level 2 tomorrow opens level 3 the day after, not the same day.
    p = addRun(p, finish('2'), D2).progress;
    expect([levelOpen(p, 3, D2), levelOpen(p, 3, '2026-12-03')]).toEqual([false, true]);
    // Replays bank at most BITS_A_DAY bits a day; a first finish always pays.
    for (let i = 0; i < 5; i++) p = addRun(p, finish('1'), D2).progress;
    expect(p.replayBits).toEqual({ day: D2, bits: BITS_A_DAY });
    expect(addRun(p, finish('1'), D2).unlocks).toMatchObject({ bitsBanked: 0, capped: true });
    expect(addRun(p, finish('1'), '2026-12-03').unlocks.bitsBanked).toBe(100);
    // The database's achievement counts read these fields.
    expect(p.levels['1']).toMatchObject({ finishes: 6, medal: 'bronze', chips: [true, false, false], gear: false });
    expect([p.stomps, p.clean, p.doorsRight, p.bitsTotal]).toEqual([14, 0, 0, p.bits]);
    // Workshop: buy with bits (and gears), wear only what you own; Glitch Bot comes with all 30 chips.
    const rich = { ...p, bits: 1000, gears: 1 };
    expect(buyLook(rich, 'visor-magenta')).toMatchObject({ bits: 850, owned: expect.arrayContaining(['visor-magenta']) });
    expect([buyLook(rich, 'shell-neon'), buyLook(rich, 'shell-glitch'), buyLook(rich, 'nope')]).toEqual([{ refused: 'gears' }, { refused: 'locked' }, { refused: 'unknown' }]);
    expect(wearLook(rich, 'trail', 'trail-line')).toEqual({ refused: 'not-owned' });
    expect(wearLook(rich, 'visor', null)).toMatchObject({ wearing: { visor: 'visor-cyan' } });
    let all = emptyProgress();
    for (const def of LEVELS) all = addRun(all, finish(def.id, { chips: [true, true, true] }), D1, true).progress;
    expect(all.owned).toContain('shell-glitch');
  });

  it('every ladder skill makes questions the server can mark, and door signs show a short sum with the answer on one door', () => {
    // Level 4 has stations and doors; boss questions come from the pack the same way as stations (checked on level 10).
    const lasers = buildCourse(LEVELS[3]);
    const plan = slotPlan(lasers);
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeRunQuestions({ facts: [], settings: {}, focus }, lasers, seededRandom(`seed-${skill.id}`));
      expect(qs.length, skill.id).toBe(plan.total);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
      for (let g = 0; g < plan.doors; g++) expect(fitsSign(qs[plan.stations + g]), skill.id).toBe(true);
    }
    const core = buildCourse(LEVELS[9]);
    const all = makeRunQuestions({ facts: [], settings: {}, focus: null }, core, seededRandom('core'));
    expect([all.length, all.every((q) => markQuestion(q) !== null)]).toEqual([slotPlan(core).total, true]);
    const lanes = rightLanes(core, '123456789012');
    expect(lanes).toEqual(rightLanes(core, '123456789012'));
    const labels = doorLabels(42, 3, lanes[0], '123456789012', [42, 48, 36]);
    expect([labels.filter((l) => l === 42).length, labels[lanes[0]], new Set(labels).size]).toEqual([1, 42, 3]);
  });
});

describe('Neon Jump server', () => {
  it('starts, marks each answer once, refuses other pupils and bad slots, and saves a finished run once', async () => {
    let clock = Date.UTC(2026, 11, 1, 0, 0, 0);
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock, random: seededRandom('server-test'), log });
    const call = (player: string, body: Record<string, unknown>) => handleNeonJump(services, player, body);

    expect((await call('amy', { type: 'start', level: '2' })).body.code).toBe('locked');
    const start = await call('amy', { type: 'start', level: '1', gentle: false });
    expect(start.status).toBe(200);
    const s = start.body as unknown as StartReply;
    expect([s.stations.length, s.doors.length, s.bossCount]).toEqual([2, 0, 0]);
    expect(JSON.stringify(s)).not.toMatch(/"answer"|factKey/);
    const kept = services.data.runs[0].run.questions;
    // Right, then the same slot again (the first mark stands, recorded once), then a wrong one.
    const right = await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 3000 });
    expect(right.body).toEqual({ correct: true, answer: kept[0].answer });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 1, value: kept[1].answer + 1, ms: 3000 })).body).toMatchObject({ correct: false });
    expect(log.answers.map((a) => a.once)).toEqual([`${s.seed}:0`, `${s.seed}:1`]);
    // A slot that doesn't exist, and another pupil's seed.
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 7, value: 1, ms: 1 })).status).toBe(400);
    expect((await call('ben', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 1 })).status).toBe(404);
    expect((await call('ben', { type: 'finish', seed: s.seed, inputs: encodeInputs(run('1', 'normal')) })).status).toBe(404);

    // Finishing: too quick for real time is refused; the replay sets the time, items and medal; sent twice saves once.
    const inputs = encodeInputs(run('1', 'normal'));
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('too-fast');
    clock += 120_000;
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs: encodeInputs(run('1', 'normal').slice(0, -5)) })).body.code).toBe('not-done');
    // The guided first go saving at the same moment (a version clash) doesn't lose the run.
    const realFinish = services.finish;
    let clash = true;
    services.finish = async (...args: Parameters<typeof realFinish>) => {
      if (clash) {
        clash = false;
        expect((await call('amy', { type: 'guide' })).status).toBe(200);
      }
      return realFinish(...args);
    };
    const done = await call('amy', { type: 'finish', seed: s.seed, inputs });
    services.finish = realFinish;
    expect(done.status).toBe(200);
    expect((done.body as unknown as FinishReply).progress.guideDone).toBe(true);
    const f = done.body as unknown as FinishReply;
    expect(f.stations).toEqual([true, false]);
    expect(f.score.stationBonus).toBe(180);
    expect(f.items.bits).toBe(replayRun(buildCourse(LEVELS[0]), run('1', 'normal')).state.bits);
    expect(f.progress.levels['1'].finishes).toBe(1);
    expect(f.unlocks).toMatchObject({ firstFinish: true, levelTomorrow: true });
    expect(log.points).toEqual([{ player: 'amy', points: 2 + 5 + (f.medal === 'gold' ? 3 : 0), once: `neonjump:${s.seed}` }]);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('ended');
    expect(services.data.players.amy.version).toBe(2);

    // Ten goes a day; Unlimited today lifts it.
    for (let k = services.data.runs.filter((r) => r.player === 'cat').length; k < 10; k++) {
      expect((await call('cat', { type: 'start', level: '1' })).status).toBe(200);
    }
    expect((await call('cat', { type: 'load' })).body.goesLeft).toBe(0);
    expect((await call('cat', { type: 'start', level: '1' })).body.code).toBe('turns');

    // Level 2 opens the next NZ day. A boss level asks its boss questions in order only, and doors aren't answered here.
    expect((await call('amy', { type: 'start', level: '2' })).status).toBe(409);
    clock += 24 * 3600_000;
    expect((await call('amy', { type: 'start', level: '2' })).status).toBe(200);
    services.data.players.amy.progress.levels['4'] = { finishes: 1, best: 50, bestPlain: null, medal: 'bronze', chips: [false, false, false], gear: false, bestBits: 0 };
    services.data.players.amy.progress.firstFinishDay['4'] = '2026-11-01';
    services.data.players.amy.progress.bits = 400;
    const boss = (await call('amy', { type: 'start', level: 5 })).body as unknown as StartReply;
    expect([boss.bossBase, boss.bossCount, boss.boss.length, boss.doors.map((d) => d.labels.length)]).toEqual([5, 8, 8, [2, 3]]);
    expect((await call('amy', { type: 'answer', seed: boss.seed, slot: 6, value: 1, ms: 1 })).body.code).toBe('order');
    expect((await call('amy', { type: 'answer', seed: boss.seed, slot: 3, value: 1, ms: 1 })).status).toBe(400);
    // Doors are marked by the door action once (slot 3 here); a second lane for the same group gets the first mark.
    const lane0 = rightLanes(buildCourse(LEVELS[4]), boss.seed)[0];
    expect((await call('amy', { type: 'door', seed: boss.seed, group: 0, lane: lane0 })).body).toEqual({ correct: true, answer: expect.any(Number) });
    expect((await call('amy', { type: 'door', seed: boss.seed, group: 0, lane: 1 - lane0 })).body).toMatchObject({ correct: true, again: true });
    expect((await call('amy', { type: 'door', seed: boss.seed, group: 9, lane: 0 })).status).toBe(400);
    expect(log.answers.filter((a) => a.once === `${boss.seed}:3`).map((a) => a.answers[0].correct)).toEqual([true]);
    // Workshop: buys are checked and saved with the version.
    expect((await call('amy', { type: 'workshop', buy: 'shell-neon' })).body.code).toBe('bits');
    expect((await call('amy', { type: 'workshop', buy: 'visor-magenta' })).status).toBe(200);
    expect(services.data.players.amy.progress.owned).toContain('visor-magenta');
    // The guided first go is saved as done.
    expect((await call('amy', { type: 'guide' })).body).toMatchObject({ progress: { guideDone: true } });
    expect(services.data.players.amy.progress.guideDone).toBe(true);
  });
});
