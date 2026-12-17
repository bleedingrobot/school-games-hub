import { expect, it } from 'vitest';
import { markQuestion } from '../../../shared/maths/serverQuestions';
import { memoryServices, type MemoryLog } from '../../../shared/cinderwatch/memoryServices';
import type { KeptBattle } from '../../../shared/cinderwatch/server';
import { LANDS, MAX_FLAMES, MIN_SECONDS_PER_WAVE, POINTS, QUESTIONS_PER_BATTLE } from '../../../shared/cinderwatch/config';
import { addBattle, emptyProgress, furthestOpen, landOpen, landsWon, nextStep, opensTomorrow, readProgress } from '../../../shared/cinderwatch/progress';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Cinderwatch's server tests: the request checks, then whole battles (the progress rules have their own test in shared/cinderwatch).

function setup(enabled = true) {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.1;
  const log: MemoryLog = { answers: [], points: [], finished: [] };
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log, settings: { enabled } });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/cinderwatch', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  const answerOf = async (who: string, seed: string, slot: number) => markQuestion(((await services.battle(who, seed)) as KeptBattle).questions[slot])!.answer;
  return { send, post, log, answerOf, wait: (s: number) => (clock += s * 1000) };
}

it('checks each request (sign-in, POST, body, too many asks, teacher switch) and plays a battle through', async () => {
  const { send, post } = setup();
  expect((await send(null, { type: 'load' })).status).toBe(401);
  expect((await send('nobody', { type: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await send('pupil-a', { type: 'nope' })).body.code).toBe('bad');
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { type: 'load' });
  expect((await send('pupil-b', { type: 'load' })).status).toBe(429);
  const off = setup(false);
  expect((await off.send('pupil-a', { type: 'load' })).body.enabled).toBe(false);
  expect((await off.send('pupil-a', { type: 'start', land: 1 })).body.code).toBe('off');

  // A battle: locked lands refused, answers marked once and recorded, a win checked, saved once with points, next land opens.
  const { send: play, log, answerOf, wait } = setup();
  expect((await play('pupil-a', { type: 'start', land: 2 })).body.code).toBe('locked');
  const start = await play('pupil-a', { type: 'start', land: 1 });
  expect(start.status).toBe(200);
  const { seed, questions, firstBattle } = start.body;
  expect(firstBattle).toBe(true);
  expect(questions).toHaveLength(QUESTIONS_PER_BATTLE);
  expect(JSON.stringify(questions)).not.toMatch(/"answer"|factKey/);
  // Another pupil can't use this battle.
  expect((await play('pupil-z', { type: 'answer', seed, slot: 0, value: 1, ms: 900 })).body.code).toBe('not-yours');

  // One right answer, then a win is refused (no towers, no win)...
  const a0 = await answerOf('pupil-a', seed, 0);
  expect((await play('pupil-a', { type: 'answer', seed, slot: 0, value: a0, ms: 2000 })).body).toEqual({ correct: true, answer: a0 });
  expect((await play('pupil-a', { type: 'answer', seed, slot: 0, value: a0 + 1, ms: 2000 })).body).toMatchObject({ correct: true, again: true });
  expect((await play('pupil-a', { type: 'answer', seed, slot: 1, value: (await answerOf('pupil-a', seed, 1)) + 1, ms: 3000 })).body.correct).toBe(false);
  expect(log.answers.map((a) => a.answers[0].correct)).toEqual([true, false]);
  expect(log.answers[1].answers[0].given).toBeDefined();
  wait(5 * MIN_SECONDS_PER_WAVE + 1);
  const win = { type: 'finish', seed, won: true, waves: 5, flames: 20, slain: 90 };
  expect((await play('pupil-a', win)).body.code).toBe('not-done');
  // ...a second right answer makes it count. Odd claims are refused.
  await play('pupil-a', { type: 'answer', seed, slot: 2, value: await answerOf('pupil-a', seed, 2), ms: 1000 });
  expect((await play('pupil-a', { ...win, waves: 4 })).body.code).toBe('bad');
  expect((await play('pupil-a', { ...win, flames: 0 })).body.code).toBe('bad');
  const done = await play('pupil-a', win);
  expect(done.body).toMatchObject({ won: true, right: 2, firstWin: true, opened: 2, nextOpen: false, points: 5 * POINTS.wave + POINTS.win + POINTS.firstWin });
  expect(done.body.progress).toMatchObject({ battles: 1, wins: 1, builds: 2, flawless: 1, guideDone: true });
  expect((await play('pupil-a', win)).body.code).toBe('ended');
  expect(log.points).toEqual([{ player: 'pupil-a', points: 13, once: `cinderwatch:${seed}` }]);

  // One new land a day: land 2 opens tomorrow (NZ), and the map says so.
  expect((await play('pupil-a', { type: 'start', land: 2 })).body.code).toBe('locked');
  expect((await play('pupil-a', { type: 'load' })).body.nextStep).toMatch(/^Frostfall opens tomorrow/);
  wait(24 * 60 * 60);
  // Land 2 is open now; a battle finished too fast for its waves is refused, a loss is saved with points for its waves.
  const s2 = (await play('pupil-a', { type: 'start', land: 2 })).body.seed;
  expect((await play('pupil-a', { type: 'finish', seed: s2, won: false, waves: 3, flames: 0, slain: 40 })).body.code).toBe('too-fast');
  wait(3 * MIN_SECONDS_PER_WAVE);
  const lost = await play('pupil-a', { type: 'finish', seed: s2, won: false, waves: 3, flames: 0, slain: 40 });
  expect(lost.body).toMatchObject({ won: false, firstWin: false, opened: null, points: 3 });
  const load = await play('pupil-a', { type: 'load' });
  expect(load.body.progress.lands).toEqual({ 1: { plays: 1, wins: 1, best: 5, bestFlames: 20, wonOn: '2026-12-01' }, 2: { plays: 1, wins: 0, best: 3, bestFlames: 0 } });
  expect(load.body.nextStep).toMatch(/Frost Jotun in Frostfall/);

  // Progress: lands open in order, records kept, odd saves read safely, always a next step.
  const D1 = '2027-02-01', D2 = '2027-02-02';
  let p = emptyProgress();
  expect(LANDS.map((l) => landOpen(p, l.n, D1))).toEqual(LANDS.map((l) => l.n === 1));
  expect(landOpen(p, 6, D1)).toBe(false);
  expect(nextStep(p, D1)).toMatch(/Ashen Pass/);
  p = addBattle(p, { land: 1, won: false, waves: 2, flames: 0, slain: 30, builds: 4 }, D1).progress;
  expect(landOpen(p, 2, D1)).toBe(false);
  const won = addBattle(p, { land: 1, won: true, waves: 5, flames: 12, slain: 80, builds: 9 }, D1);
  expect(won).toMatchObject({ firstWin: true, opened: 2 });
  p = won.progress;
  expect(p.lands['1']).toEqual({ plays: 2, wins: 1, best: 5, bestFlames: 12, wonOn: D1 });
  // The next land opens the day after the first win; a later win never moves that day.
  expect([landOpen(p, 2, D1), opensTomorrow(p, 2, D1), landOpen(p, 2, D2), furthestOpen(p, D2)]).toEqual([false, true, true, 2]);
  // Unlimited today opens it straight away; a Double Turns Day allows two new lands today, not three.
  expect([landOpen(p, 2, D1, true), opensTomorrow(p, 2, D1, true), landOpen(p, 2, D1, false, true)]).toEqual([true, false, true]);
  const two = addBattle(p, { land: 2, won: true, waves: 5, flames: 9, slain: 80, builds: 9 }, D1).progress;
  expect([landOpen(two, 3, D1, false, true), landOpen(two, 3, D1, true), nextStep(two, D1, false, true)]).toEqual([false, true, expect.stringMatching(/^Mirefen opens tomorrow/)]);
  expect(nextStep(p, D1)).toMatch(/^Frostfall opens tomorrow/);
  expect(addBattle(p, { land: 1, won: true, waves: 5, flames: 3, slain: 1, builds: 1 }, D2)).toMatchObject({ firstWin: false, progress: { lands: { 1: { wonOn: D1 } } } });
  // An old save (no day kept) leaves its next land open.
  expect(landOpen(readProgress({ lands: { 1: { plays: 1, wins: 1 } } }), 2, D1)).toBe(true);
  for (const l of LANDS) p = addBattle(p, { land: l.n, won: true, waves: 5, flames: MAX_FLAMES, slain: 1, builds: 2 }, D1).progress;
  expect([landsWon(p), furthestOpen(p, D2), p.flawless, p.builds]).toEqual([LANDS.length, LANDS.length, LANDS.length, 13 + 2 * LANDS.length]);
  expect(nextStep(p, D2)).toMatch(/perfectly/);
  expect(addBattle(p, { land: 5, won: true, waves: 5, flames: 20, slain: 1, builds: 2 }, D2).opened).toBeNull();
  // A broken or old save never breaks the game.
  expect(readProgress(null)).toEqual(emptyProgress());
  expect(readProgress({ battles: -3, wins: 'x', lands: { 1: { plays: 2, best: 99 }, 99: { plays: 1 } }, guideDone: 1 })).toEqual({
    ...emptyProgress(), lands: { 1: { plays: 2, wins: 0, best: 5, bestFlames: 0 } },
  });
});
