import { expect, it } from 'vitest';
import { botRun } from '../../../shared/deepglow/bot';
import { emptyProgress } from '../../../shared/deepglow/collection';
import { encodeInputs } from '../../../shared/deepglow/engine';
import { memoryServices } from '../../../shared/deepglow/memoryServices';
import { buildCourse, DEEPER, FLOORS } from '../../../shared/deepglow/floors';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from './handler';

// Deepglow's server tests: the request checks, then one whole floor (the rules have their own tests in shared/deepglow).

function setup() {
  let clock = Date.UTC(2026, 11, 1, 1);
  let seed = 0.1;
  const log = { answers: [], points: [] } as NonNullable<Parameters<typeof memoryServices>[0]>['log'] & object;
  const services = memoryServices({ now: () => clock, random: () => (seed = (seed * 9301 + 0.4927) % 1), log });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/deepglow', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, any> };
  };
  return { send, post, log, services, wait: (s: number) => (clock += s * 1000) };
}

it('checks each request (sign-in, POST, readable body, a long run, too many asks), then runs one whole floor: start, mark a question once, replay the inputs, save once with points; and a deeper floor after floor 12', async () => {
  {
  const { send, post } = setup();
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'nope' })).body.code).toBe('bad');
  // Over the shared 64 KB limit but within a ten minute run: read, then refused by the rules as an unknown run (not as too big).
  const long = encodeInputs(Array.from({ length: 12000 }, (_, i) => [i + 1, i % 2 ? 5001 : 1 + (i % 40) + 3 * 64] as [number, number]));
  expect(long.length).toBeGreaterThan(64 * 1024);
  expect((await send('pupil-a', { action: 'finish', seed: '123456', inputs: long })).body.code).toBe('not-yours');
  expect((await post('pupil-a', JSON.stringify({ action: 'load', pad: 'x'.repeat(220 * 1024) }))).status).toBe(400);
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
  expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
  }
  {
  const { send, log, services, wait } = setup();
  expect((await send('pupil-a', { action: 'start', floor: '2' })).body.code).toBe('locked'); // floor 2 opens after floor 1

  const start = (await send('pupil-a', { action: 'start', floor: '1' })).body;
  expect(JSON.stringify(start)).not.toContain('"answer"'); // the browser never sees an answer
  const seed = start.seed as string;
  const course = buildCourse(FLOORS[0], false);
  const bot = botRun(course, start.loadout, { seed, firstRun: true });
  const inputs = encodeInputs(bot.cmds);

  const kept = services.data.runs[0].run.questions;
  expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toMatchObject({ correct: true });
  for (let slot = 1; slot < kept.length; slot++) await send('pupil-a', { action: 'answer', seed, slot, value: kept[slot].answer, ms: 3000 }); // every slot right, as the bot played
  expect((await send('pupil-a', { action: 'answer', seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
  expect(log.answers).toHaveLength(kept.length); // each marked once
  expect((await send('pupil-b', { action: 'answer', seed, slot: 0, value: 1, ms: 1 })).body.code).toBe('not-yours');

  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('too-fast'); // quicker than playing it could take
  wait(700);
  const done = (await send('pupil-a', { action: 'finish', seed, inputs })).body;
  expect(done).toMatchObject({ valid: true, outcome: 'cleared', unlocks: { firstClear: true } });
  expect(done.progress.floors['1'].clears).toBe(1);
  expect((await send('pupil-a', { action: 'finish', seed, inputs })).body.code).toBe('ended'); // saved once
  expect(log.points).toHaveLength(1);
  expect((await send('pupil-a', { action: 'load' })).body.progress.floors['1'].clears).toBe(1);
  }
  {
  // A deeper floor: locked until floor 12 is cleared, then the server replays it like any other (an old save, floors 1 to 12).
  const { send, services, wait } = setup();
  expect((await send('pupil-d', { action: 'start', floor: '13' })).body.code).toBe('locked');
  const floors = Object.fromEntries(FLOORS.map((f) => [f.id, { clears: 1, best: 1, medal: 'gold' as const, bestGems: 50 }]));
  const firstClearDay = Object.fromEntries(FLOORS.map((f) => [f.id, '2026-11-01']));
  const camp = { hero: 'knight', heroesPicked: true, power: 5, health: 5, lantern: 2, potions: 0, equipped: { weapon: null, armour: null, charm: null } } as const;
  services.data.players['pupil-d'] = { version: 3, progress: { ...emptyProgress(), floors, firstClearDay, guideDone: true, runs: 12, camp } };
  const loaded = (await send('pupil-d', { action: 'load' })).body;
  expect(loaded.nextStep).toBe('Go deeper: Deeper 1, First Light');
  expect((await send('pupil-d', { action: 'start', floor: '14' })).body.code).toBe('locked');
  const start = (await send('pupil-d', { action: 'start', floor: 13 })).body;
  expect([start.floor, start.loadout.power]).toEqual(['13', 5]);
  const course = buildCourse(DEEPER[0], false);
  expect(start.questions).toHaveLength(course.slots.total);
  const bot = botRun(course, start.loadout, { seed: start.seed, right: false }); // nothing answered: every slot counts wrong
  expect(bot.state.outcome).toBe('cleared');
  wait(600);
  const done = (await send('pupil-d', { action: 'finish', seed: start.seed, inputs: encodeInputs(bot.cmds) })).body;
  expect(done).toMatchObject({ valid: true, outcome: 'cleared', gems: bot.state.gems, unlocks: { firstClear: true, floorTomorrow: true } });
  expect([done.progress.floors['13'].clears, done.progress.floors['12'].medal]).toEqual([1, 'gold']);
  }
});
