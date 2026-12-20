// Thrill Park's rules and server (docs/THRILL-PLAN.md): grants give park money for right answers only, a saved park's header
// is read for achievements, and the server function checks every request. The server runs on memoryServices.
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { AUTO_FOCUS } from '../maths/focus';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { CASH_PER_RIGHT, GRANT_QUESTIONS, GRANTS_A_DAY, NO_MATHS_GRANT, PERFECT_BONUS, POINT_GRANTS_A_DAY, POINTS } from './config';
import { memoryServices } from './memoryServices';
import { addGrant, emptyProgress, nextStep, readProgress } from './progress';
import { readParkText, SAVE_MAGIC } from './park';
import { makeHandler, MAX_BODY_BYTES, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/thrill/handler';
import { handleThrill, makeGrantQuestions, type FinishReply, type GrantReply, type LoadReply, type SaveReply } from './server';

/** A park as the game sends it: an OpenCoaster save header (gzipped, base64) with these counts. */
function parkText(rides: number, guests: number, won = false): string {
  const header = Buffer.from(JSON.stringify({
    version: 59, stores: { rides: { count: rides }, guests: { count: guests } },
    economy: { cash: 500000, parkRating: 600, parkValue: 1000000 }, scenario: { status: won ? 1 : 0 },
  }));
  const bytes = Buffer.alloc(8 + header.length + 64);
  bytes.writeUInt32LE(SAVE_MAGIC, 0);
  bytes.writeUInt32LE(header.length, 4);
  header.copy(bytes, 8);
  return gzipSync(bytes).toString('base64');
}

describe('Thrill Park rules', () => {
  it('gives park money only for right answers (a bonus for all right, a full grant with maths off), reads a park header, and can make a grant for every ladder skill', async () => {
    expect(addGrant(emptyProgress(), 3, true).cash).toBe(3 * CASH_PER_RIGHT);
    const all = addGrant(emptyProgress(), GRANT_QUESTIONS, true);
    expect(all.cash).toBe(GRANT_QUESTIONS * CASH_PER_RIGHT + PERFECT_BONUS);
    expect(all.progress).toMatchObject({ grants: 1, perfect: 1, right: GRANT_QUESTIONS, cashGiven: all.cash, guideDone: true });
    expect(addGrant(emptyProgress(), 0, false).cash).toBe(NO_MATHS_GRANT);
    expect(readProgress({ grants: 'x', wins: ['ok-park', 'BAD!', 3] })).toEqual({ ...emptyProgress(), wins: ['ok-park'] });
    expect(nextStep(emptyProgress(), null, 6)).toMatch(/New park/);
    expect(nextStep(emptyProgress(), 0, 6)).toMatch(/first ride/);
    expect(nextStep(emptyProgress(), 3, 0)).toMatch(/No park grants/);
    expect(await readParkText(parkText(4, 120, true), 1e6)).toMatchObject({ rides: 4, guests: 120, rating: 600, won: true });
    expect(await readParkText('bm90IGEgcGFyaw==', 1e6)).toBeNull();
    expect(await readParkText(parkText(1, 1), 10)).toBeNull();
    const random = seededRandom('thrill');
    for (const skill of LADDER) {
      const qs = makeGrantQuestions({ facts: [], focus: { ...AUTO_FOCUS, source: 'teacher-student', skills: [skill.id], onlyThese: true }, settings: {} }, random);
      expect(qs, skill.id).toHaveLength(GRANT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  });
});

describe('Thrill Park server', () => {
  it('runs a grant (each answer marked once, money for right ones, points), keeps grants to the day, saves a park and counts a win once', async () => {
    const log = { answers: [], points: [] } as { answers: never[]; points: { player: string; points: number; once: string }[] };
    let r = 0.3;
    const services = memoryServices({ settings: () => ({ enabled: true, maths: true }), random: () => (r = (r * 9301 + 0.4927) % 1), log: log as never, now: () => Date.UTC(2026, 11, 1, 1) });
    const send = async (body: Record<string, unknown>) => handleThrill(services, 'p1', body);
    const loaded = (await send({ type: 'load' })).body as unknown as LoadReply;
    expect(loaded).toMatchObject({ enabled: true, park: null, grantsLeft: GRANTS_A_DAY, owed: 0 });

    const grant = (await send({ type: 'grant' })).body as unknown as GrantReply;
    expect(grant.questions).toHaveLength(GRANT_QUESTIONS);
    const kept = await services.grant('p1', grant.seed);
    if (!kept || kept === 'busy') throw new Error('no grant');
    for (const [slot, q] of kept.questions.entries()) {
      const answer = markQuestion(q)!.answer;
      expect((await send({ type: 'answer', seed: grant.seed, slot, value: slot < 3 ? answer : answer + 1, ms: 2000 })).body.correct).toBe(slot < 3);
    }
    const first = markQuestion(kept.questions[3])!.answer;
    expect((await send({ type: 'answer', seed: grant.seed, slot: 3, value: first, ms: 1 })).body).toMatchObject({ correct: false, again: true });
    const done = (await send({ type: 'finish', seed: grant.seed })).body as unknown as FinishReply;
    expect(done).toMatchObject({ right: 3, cash: 3 * CASH_PER_RIGHT, perfect: false, points: POINTS.grant, grantsLeft: GRANTS_A_DAY - 1 });
    expect((await send({ type: 'finish', seed: grant.seed })).body.code).toBe('ended');

    // A park saves; its header gives bests, and a won scenario counts once.
    expect((await send({ type: 'save', park: 'junk', scenario: 'starter-park' })).status).toBe(400);
    expect((await send({ type: 'save', park: parkText(2, 50), scenario: 'Bad Id' })).status).toBe(400);
    expect((await send({ type: 'save', park: parkText(5, 300), scenario: 'starter-park', name: 'Starter Park' })).body).toMatchObject({ rides: 5 });
    const won = (await send({ type: 'save', park: parkText(3, 100, true), scenario: 'starter-park' })).body as unknown as SaveReply;
    expect(won).toMatchObject({ won: true, progress: { ridesBest: 5, guestsBest: 300, wins: ['starter-park'] } });
    expect(((await send({ type: 'save', park: parkText(3, 100, true), scenario: 'starter-park' })).body as unknown as SaveReply).won).toBeUndefined();
    expect((await send({ type: 'load' })).body).toMatchObject({ scenario: 'starter-park', rides: 3, name: 'My park' });

    // A grant left open is paid at the next load (no points), then the day runs out.
    for (let i = 1; i < GRANTS_A_DAY; i++) {
      const g = (await send({ type: 'grant' })).body as unknown as GrantReply;
      if (i === 1) {
        const kg = await services.grant('p1', g.seed);
        if (!kg || kg === 'busy') throw new Error('no grant');
        await send({ type: 'answer', seed: g.seed, slot: 0, value: markQuestion(kg.questions[0])!.answer, ms: 1 });
        expect(((await send({ type: 'load' })).body as unknown as LoadReply).owed).toBe(CASH_PER_RIGHT);
      } else await send({ type: 'finish', seed: g.seed });
    }
    expect((await send({ type: 'grant' })).body.code).toBe('turns');
    expect(log.points.length).toBeLessThanOrEqual(POINT_GRANTS_A_DAY);

    // Maths off: no questions, a full grant; Unlimited today has no limit; a switched-off class is refused.
    const easy = memoryServices({ settings: () => ({ enabled: true, maths: false, unlimited: true }) });
    for (let i = 0; i < GRANTS_A_DAY + 1; i++) {
      const g = (await handleThrill(easy, 'p', { type: 'grant' })).body as unknown as GrantReply;
      expect(g.questions).toEqual([]);
      expect(((await handleThrill(easy, 'p', { type: 'finish', seed: g.seed })).body as unknown as FinishReply).cash).toBe(NO_MATHS_GRANT);
    }
    const off = memoryServices({ settings: () => ({ enabled: false, maths: true }) });
    expect((await handleThrill(off, 'p', { type: 'grant' })).status).toBe(403);
    expect(((await handleThrill(off, 'p', { type: 'load' })).body as unknown as LoadReply).enabled).toBe(false);
  });

  it('checks each request: sign-in, POST, a readable body within the park limit, too many asks', async () => {
    const services = memoryServices({ now: () => Date.UTC(2026, 11, 1, 1) });
    const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/thrill', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    const send = async (who: string | null, body: object) => {
      const res = await post(who, JSON.stringify(body));
      return { status: res.status, body: (await res.json()) as Record<string, unknown> };
    };
    expect((await send(null, { action: 'load' })).status).toBe(401);
    expect((await send('nobody', { action: 'load' })).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await send('pupil-a', { action: 'load' })).status).toBe(200);
    expect((await send('pupil-a', { action: 'save', park: parkText(1, 1), scenario: 'starter-park' })).status).toBe(200);
    expect((await post('pupil-a', JSON.stringify({ action: 'load', pad: 'x'.repeat(MAX_BODY_BYTES) }))).status).toBe(400);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
    expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
  });
});
