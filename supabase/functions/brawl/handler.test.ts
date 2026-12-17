import { expect, it } from 'vitest';
import { botFight } from '../../../shared/brawl/bot';
import { encodeInputs } from '../../../shared/brawl/engine';
import { memoryServices } from '../../../shared/brawl/memoryServices';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Bolt Brawlers' server tests: the request checks, then one whole fight (the rules have their own tests in shared/brawl).

function setup() {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/brawl', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { send, post, log, services, wait: (s: number) => (clock += s * 1000) };
}

it('checks each request (sign-in, POST, readable body, too many asks), then runs one whole fight: start, mark a Super once, replay the inputs, save once with points', async () => {
  {
    const { send, post } = setup();
    expect((await send(null, { action: 'load' })).status).toBe(401);
    expect((await send('nobody', { action: 'load' })).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '[1]')).status).toBe(400);
    expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');
    expect((await post('pupil-a', JSON.stringify({ action: 'load', pad: 'x'.repeat(230 * 1024) }))).status).toBe(400);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
    expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
  }
  {
    const { send, log, services, wait } = setup();
    expect((await send('pupil-a', { action: 'start', rival: '2' })).body.code).toBe('locked'); // rival 2 opens after rival 1

    const start = (await send('pupil-a', { action: 'start', rival: '1' })).body;
    expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
    const seed = start.seed as string;
    const bot = botFight(1, start.loadout, { seed, firstFight: true, superRight: true });
    const inputs = encodeInputs(bot.masks);

    const kept = services.data.runs[0].run.questions;
    expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toMatchObject({ correct: true });
    expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
    expect(log.answers).toHaveLength(1);
    expect((await send('pupil-b', { action: 'answer', seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');

    expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('too-fast'); // quicker than fighting it could take
    wait(400);
    const done = (await send('pupil-a', { action: 'finish', seed, inputs })).body;
    expect(done).toMatchObject({ valid: true, outcome: 'won', unlocks: { firstWin: true } });
    expect(done.progress.rivals['1'].wins).toBe(1);
    expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('ended'); // saved once
    expect(log.points).toHaveLength(1);
    expect((await send('pupil-a', { action: 'load' })).body.progress.rivals['1'].wins).toBe(1);
  }
});
