import { expect, it } from 'vitest';
import { COINS, KICKOFF_SLOTS, MATCH_SECONDS, MATCHES_A_DAY } from './config';
import { memoryServices } from './memoryServices';
import { addMatch, emptyProgress, nextStep, readProgress } from './progress';
import { handleBoostball } from './server';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/boostball/handler';

// Boost Ball's rules and server (docs/BOOSTBALL-PLAN.md): the progress sums, one whole match, the day's limit, the Garage.

function setup(options: { unlimited?: boolean; enabled?: boolean } = {}) {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.3;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({
    now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log,
    settings: () => ({ enabled: options.enabled ?? true, unlimited: options.unlimited ?? false }),
  });
  const send = async (body: object, who = 'pupil-a') => {
    const r = await handleBoostball(services, who, body as Record<string, unknown>);
    return { status: r.status, body: r.body as Record<string, any> };
  };
  return { send, services, log, wait: (s: number) => (clock += s * 1000) };
}

/** Answers the first `n` slots right (reading the kept answers, as a pupil who knew them). */
async function answerRight(t: ReturnType<typeof setup>, seed: string, n: number) {
  const kept = t.services.data.matches.find((m) => m.seed === seed)!.match.questions;
  for (let slot = 0; slot < n; slot++) await t.send({ action: 'answer', seed, slot, value: kept[slot].answer, ms: 2000 });
}

async function case0() { // a league win moves the round on, and the last round moves on a cup; coins are 20 for a win, 3 a goal and 2 a right answer; an old save is read
  let p = emptyProgress();
  expect(nextStep(p, 8)).toBe('Play round 1 of the Rookie Cup.');
  let r = addMatch(p, { kind: 'league', cup: 1, round: 0, goalsFor: 3, goalsAgainst: 1, right: 4 });
  expect(r.unlocks).toMatchObject({ result: 'win', roundWon: true, coins: COINS.win + 3 * COINS.goal + 4 * COINS.right, hattrick: true, newBestWin: true });
  expect(r.progress).toMatchObject({ cup: 1, round: 1, matches: 1, wins: 1, goals: 3, hattricks: 1, bestWinBy: 2, guideDone: true });
  // A loss, a draw, a quick win and a league win at an old round change nothing about the cup.
  p = r.progress;
  for (const m of [{ kind: 'league', cup: 1, round: 1, goalsFor: 0, goalsAgainst: 2 }, { kind: 'league', cup: 1, round: 1, goalsFor: 1, goalsAgainst: 1 },
    { kind: 'quick', goalsFor: 5, goalsAgainst: 0 }, { kind: 'league', cup: 1, round: 0, goalsFor: 2, goalsAgainst: 0 }] as const) {
    r = addMatch(p, { ...m, right: 0 });
    expect(r.progress).toMatchObject({ cup: 1, round: 1 });
    expect(r.unlocks.roundWon).toBe(false);
  }
  expect(addMatch(p, { kind: 'league', cup: 1, round: 1, goalsFor: 0, goalsAgainst: 2, right: 0 }).unlocks.coins).toBe(COINS.loss);
  const last = addMatch({ ...p, round: 2 }, { kind: 'league', cup: 1, round: 2, goalsFor: 1, goalsAgainst: 0, right: 0 });
  expect(last.unlocks.cupWon).toBe(1);
  expect(last.progress).toMatchObject({ cup: 2, round: 0, cupsWon: 1 });
  expect(addMatch({ ...p, cup: 4, round: 2 }, { kind: 'league', cup: 4, round: 2, goalsFor: 1, goalsAgainst: 0, right: 0 }).progress).toMatchObject({ cup: 5, cupsWon: 1 });
  expect(readProgress({ cup: 99, round: 7, coins: 'lots', owned: ['sports', 'bogus'], fitted: { car: 'suv' } })).toMatchObject({
    cup: 5, round: 0, coins: 0, owned: ['hatch', 'paint-blue', 'boost-fire', 'sports'], fitted: { car: 'hatch' },
  });
}

async function case1() { // plays one whole match: questions kept on the server, each answered once, a match too soon or with goals nobody kicked off for is refused, then saved once with coins, points and the next round
  const t = setup();
  expect((await t.send({ action: 'start', kind: 'quick', size: 1, level: 'hard' })).body.code).toBe('locked'); // Hard opens at the City Cup
  expect((await t.send({ action: 'start', kind: 'nope' })).body.code).toBe('bad');
  const start = (await t.send({ action: 'start', kind: 'league' })).body;
  expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
  expect(start).toMatchObject({ kind: 'league', cup: 1, round: 0, size: 1, firstMatch: true });
  expect(start.questions).toHaveLength(24);
  const seed = start.seed as string;
  const kept = t.services.data.matches[0].match.questions;
  expect((await t.send({ action: 'answer', seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toMatchObject({ correct: true });
  expect((await t.send({ action: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
  expect((await t.send({ action: 'answer', seed, slot: 1, value: kept[1].answer + 1, ms: 3000 })).body).toMatchObject({ correct: false });
  expect(t.log.answers).toHaveLength(2);
  expect(t.log.answers[1].answers[0]).toMatchObject({ correct: false, given: kept[1].answer + 1 });
  expect((await t.send({ action: 'answer', seed, slot: 0, value: 1, ms: 1 }, 'pupil-b')).body.code).toBe('not-yours');

  expect((await t.send({ action: 'finish', seed, goalsFor: 1, goalsAgainst: 0 })).body.code).toBe('too-fast');
  t.wait(MATCH_SECONDS);
  expect((await t.send({ action: 'finish', seed, goalsFor: 99, goalsAgainst: 0 })).body.code).toBe('bad');
  expect((await t.send({ action: 'finish', seed, goalsFor: 3, goalsAgainst: 0 })).body.code).toBe('not-done'); // only two kickoffs answered
  await answerRight(t, seed, 4);
  const done = (await t.send({ action: 'finish', seed, goalsFor: 3, goalsAgainst: 1 })).body;
  expect(done).toMatchObject({ result: 'win', goalsFor: 3, goalsAgainst: 1, right: 3, coins: COINS.win + 9 + 6, unlocks: { roundWon: true } });
  expect(done.progress).toMatchObject({ cup: 1, round: 1, matches: 1, goals: 3, coins: 35 });
  expect((await t.send({ action: 'finish', seed, goalsFor: 3, goalsAgainst: 1 })).body.code).toBe('ended'); // saved once
  expect(t.log.points).toEqual([{ player: 'pupil-a', points: 5, once: `boostball:${seed}` }]);
  expect((await t.send({ action: 'load' })).body).toMatchObject({ goesLeft: MATCHES_A_DAY - 1, pointMatchesLeft: MATCHES_A_DAY - 1, nextStep: 'Play round 2 of the Rookie Cup.' });
  // A match left unfinished closes without a result.
  const second = (await t.send({ action: 'start', kind: 'quick', size: 2, level: 'easy' })).body.seed as string;
  expect((await t.send({ action: 'quit', seed: second })).body.progress).toMatchObject({ matches: 1 });
  expect((await t.send({ action: 'answer', seed: second, slot: 0, value: 1, ms: 1 })).body.again).toBe(true);
  expect(KICKOFF_SLOTS).toBe(16);
}

async function case2() { // allows 8 matches started a day (quitting still counts), then asks the pupil to come back tomorrow; Unlimited today lifts it; a switched-off class gets nothing but a load
  const t = setup();
  for (let i = 0; i < MATCHES_A_DAY; i++) expect((await t.send({ action: 'start', kind: 'quick', size: 1, level: 'easy' })).status).toBe(200);
  const refused = await t.send({ action: 'start', kind: 'league' });
  expect(refused).toMatchObject({ status: 409, body: { code: 'turns', error: 'That’s your 8 matches for today. Come back tomorrow!' } });
  expect((await t.send({ action: 'load' })).body.goesLeft).toBe(0);
  t.wait(24 * 3600);
  expect((await t.send({ action: 'start', kind: 'league' })).status).toBe(200);
  const open = setup({ unlimited: true });
  for (let i = 0; i < MATCHES_A_DAY + 2; i++) expect((await open.send({ action: 'start', kind: 'quick', size: 3, level: 'easy' })).status).toBe(200);
  expect((await open.send({ action: 'load' })).body).toMatchObject({ unlimited: true, goesLeft: null });
  const off = setup({ enabled: false });
  expect((await off.send({ action: 'load' })).body.enabled).toBe(false);
  for (const action of ['start', 'answer', 'finish', 'quit', 'shop', 'guide']) {
    expect(await off.send({ action, kind: 'league' })).toMatchObject({ status: 403, body: { code: 'off', error: 'Boost Ball isn’t switched on for your class yet.' } });
  }
}

async function case3() { // the Garage: one question per purchase (right buys if the coins are still there, wrong keeps the coins), fitting needs an owned item of the right kind, and the guide is remembered
  const t = setup();
  expect((await t.send({ action: 'shop', ask: 'sports' })).body.code).toBe('coins');
  expect((await t.send({ action: 'shop', ask: 'nothing' })).body.code).toBe('unknown');
  expect((await t.send({ action: 'shop', ask: 'hatch' })).body.code).toBe('have');
  t.services.data.players['pupil-a'] = { progress: { ...emptyProgress(), coins: 130 }, version: 1 };
  const ask = (await t.send({ action: 'shop', ask: 'sports' })).body;
  expect(JSON.stringify(ask)).not.toContain('"answer"');
  expect(ask.progress.ask).toBeUndefined(); // the kept question never leaves the server
  const question = t.services.data.players['pupil-a'].progress.ask!.question;
  const wrong = (await t.send({ action: 'shop', answer: question.answer + 1, ms: 2000 })).body;
  expect(wrong).toMatchObject({ correct: false, bought: false, progress: { coins: 130 } });
  expect((await t.send({ action: 'shop', answer: question.answer, ms: 2000 })).body.code).toBe('no-ask'); // each question once
  await t.send({ action: 'shop', ask: 'sports' });
  const right = (await t.send({ action: 'shop', answer: t.services.data.players['pupil-a'].progress.ask!.question.answer, ms: 2000 })).body;
  expect(right).toMatchObject({ correct: true, bought: true, progress: { coins: 10 } });
  expect(right.progress.owned).toContain('sports');
  expect((await t.send({ action: 'shop', fit: 'sports' })).body.progress.fitted.car).toBe('sports');
  expect((await t.send({ action: 'shop', fit: 'suv' })).body.code).toBe('not-owned');
  expect((await t.send({ action: 'shop', fit: 'nothing' })).body.code).toBe('unknown');
  expect((await t.send({ action: 'guide' })).body.progress.guideDone).toBe(true);
}

async function case4() { // the server function: checks each request (sign-in, POST, readable body, too many asks), then runs a start and an answer
  let clock = Date.UTC(2026, 11, 1, 1);
  const services = memoryServices({ now: () => clock });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/boostball', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', '', 'OPTIONS')).status).toBe(204);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');

  const start = (await send('pupil-a', { action: 'start', kind: 'league' })).body;
  expect(start).toMatchObject({ kind: 'league', cup: 1, round: 0 });
  expect(JSON.stringify(start)).not.toContain('"answer"');
  const kept = services.data.matches[0].match.questions[0];
  expect((await send('pupil-a', { action: 'answer', seed: start.seed, slot: 0, value: kept.answer, ms: 2500 })).body).toMatchObject({ correct: true });
  expect((await send('pupil-b', { action: 'answer', seed: start.seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-c', { action: 'load' });
  expect((await send('pupil-c', { action: 'load' })).status).toBe(429);
}

it('Boost Ball rules: progress sums, one whole match, the day\'s limit, the Garage and the server function\'s request checks', async () => {
  await case0();
  await case1();
  await case2();
  await case3();
  await case4();
});
