import { expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/claw/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { readFileSync } from 'node:fs';
import { COINS_RIGHT, COINS_WRONG, CRATE_POINTS, CRATE_QUESTIONS, DAILY_COINS, EVERYDAY, LEGENDARIES, MACHINES, TOYS, VISITORS, nextVisit, toyDef, visitorOn } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleClaw, makeCrateQuestions, type AnswerReply, type CatchReply, type LoadReply, type VisitReply } from './server';

// The Claw Machine's one server test (docs/TESTING.md): questions, the wallet, catches, crates, the switch and the request checks.
it('makes markable crates for every ladder skill, keeps the wallet and album, marks in order and once, obeys the switch and checks requests', async () => {
  for (const skill of LADDER) {
    const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
    const qs = makeCrateQuestions({ facts: [], settings: {}, focus }, seededRandom(`claw-${skill.id}`));
    expect(qs.length, skill.id).toBe(CRATE_QUESTIONS);
    for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
  }
  {
    let clock = Date.UTC(2026, 11, 1);
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock, random: seededRandom('claw-server'), log });
    const call = (player: string, body: Record<string, unknown>) => handleClaw(services, player, body);

    const first = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect([first.enabled, first.visit, first.tallies.coins]).toEqual([true, null, DAILY_COINS]);

    // The wallet: a coin a go, one catch a go, only real toys, none when empty, filled again the next day.
    expect((await call('amy', { type: 'catch', toy: 'kiwi' })).status).toBe(409);
    expect((await call('amy', { type: 'spend' })).body).toEqual({ coins: DAILY_COINS - 1 });
    expect((await call('amy', { type: 'catch', toy: 'gryphon' })).status).toBe(400);
    // Machines open with different toys, and a visitor only counts in its week.
    expect((await call('amy', { type: 'catch', toy: 'fish' })).body.code).toBe('locked');
    expect((await call('amy', { type: 'catch', toy: 'pig' })).body.code).toBe('gone');
    const caught = (await call('amy', { type: 'catch', toy: 'kea' })).body as unknown as CatchReply;
    expect([caught.tallies.album.kea, caught.tallies.stars, caught.tallies.catches]).toEqual([1, toyDef('kea').stars, 1]);
    expect((await call('amy', { type: 'catch', toy: 'kea' })).status).toBe(409);
    for (let i = 1; i < DAILY_COINS; i++) await call('amy', { type: 'spend' });
    expect((await call('amy', { type: 'spend' })).status).toBe(409);
    clock += 24 * 3600_000;
    expect(((await call('amy', { type: 'load' })).body as unknown as LoadReply).tallies.coins).toBe(DAILY_COINS);

    const visit = (await call('amy', { type: 'start' })).body as unknown as VisitReply;
    expect(visit.questions).toHaveLength(CRATE_QUESTIONS);
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    expect(((await call('amy', { type: 'start' })).body as unknown as VisitReply).seed).toBe(visit.seed);

    const kept = services.data.visits[0].questions;
    const right = (n: number) => markQuestion(kept[n])!.answer;
    // Out of order, another pupil, unknown moment: refused.
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1), ms: 900, activity: 'coins' })).status).toBe(409);
    expect((await call('ben', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'coins' })).status).toBe(409);
    expect((await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'shop' })).status).toBe(400);

    const a0 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: right(0), ms: 900, activity: 'coins' })).body as unknown as AnswerReply;
    expect([a0.correct, a0.finished, a0.coins]).toEqual([true, false, DAILY_COINS + COINS_RIGHT]);
    const twice = (await call('amy', { type: 'answer', seed: visit.seed, slot: 0, value: -1, ms: 900, activity: 'coins' })).body as unknown as AnswerReply;
    expect([twice.correct, twice.again, twice.coins]).toEqual([true, true, DAILY_COINS + COINS_RIGHT]);
    const wrong = (await call('amy', { type: 'answer', seed: visit.seed, slot: 1, value: right(1) + 1, ms: 900, activity: 'coins' })).body as unknown as AnswerReply;
    expect([wrong.correct, wrong.answer, wrong.coins]).toEqual([false, right(1), DAILY_COINS + COINS_RIGHT + COINS_WRONG]);
    // Double stars: the last catch's stars once.
    const d1 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 2, value: right(2), ms: 900, activity: 'double' })).body as unknown as AnswerReply;
    expect(d1.stars).toBe(toyDef('kea').stars * 2);
    const d2 = (await call('amy', { type: 'answer', seed: visit.seed, slot: 3, value: right(3), ms: 900, activity: 'double' })).body as unknown as AnswerReply;
    expect(d2.stars).toBe(toyDef('kea').stars * 2);
    const last = (await call('amy', { type: 'answer', seed: visit.seed, slot: 4, value: right(4), ms: 900, activity: 'grip' })).body as unknown as AnswerReply;
    expect([last.finished, last.points]).toEqual([true, CRATE_POINTS + CRATE_QUESTIONS - 1]);
    expect(log.points).toEqual([{ player: 'amy', points: CRATE_POINTS + CRATE_QUESTIONS - 1, once: `claw:${visit.seed}` }]);
    expect(log.answers).toHaveLength(CRATE_QUESTIONS);
    expect(log.answers[1].answers[0]).toMatchObject({ correct: false, given: right(1) + 1 });

    const after = (await call('amy', { type: 'load' })).body as unknown as LoadReply;
    expect(after.tallies).toMatchObject({ coinsRight: 1, grip: 1, double: 1, visits: 1, days: 1, catches: 1, grabs: DAILY_COINS });
    expect(after.visit).toBeNull();
  }
  {
    // The database's key lists (achievements, the Legend Hunter trophy) and machine thresholds match the toy list.
    // The Toy Book's dates: every visitor's next arrival really is the first day of a week of theirs, after today's week.
    for (const day of ['2026-12-21', '2026-12-27', '2027-02-10', '2027-03-01'])
      for (const v of VISITORS) {
        const next = nextVisit(v.key, day);
        expect(next > day && visitorOn(next).toy.key === v.key && visitorOn(next).daysLeft === 7, `${v.key} after ${day}`).toBe(true);
      }
    const sql = readFileSync('supabase/migrations/20261222083248_claw_machines.sql', 'utf8');
    const keys = (kind: string) => [...(sql.match(new RegExp(`when '${kind}' then array\\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
    expect(keys('everyday')).toEqual(EVERYDAY.map((t) => t.key));
    expect(keys('rare')).toEqual(TOYS.filter((t) => t.rarity === 'rare').map((t) => t.key));
    expect(keys('ultra')).toEqual(TOYS.filter((t) => t.rarity === 'ultra').map((t) => t.key));
    expect(keys('legendary')).toEqual(LEGENDARIES.map((t) => t.key));
    expect(keys('visitor')).toEqual(VISITORS.map((t) => t.key));
    for (const m of MACHINES.slice(1)) expect(sql).toContain(`>= ${m.unlock} then 1`);
  }
  {
    const services = memoryServices({ settings: () => ({ enabled: false }) });
    expect((await handleClaw(services, 'amy', { type: 'load' })).body.enabled).toBe(false);
    expect((await handleClaw(services, 'amy', { type: 'spend' })).status).toBe(403);
    expect((await handleClaw(services, 'amy', { type: 'start' })).status).toBe(403);
  }
  {
    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/claw', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('nobody', '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    expect((await post('pupil-a', '{"type":"start"}')).status).toBe(200);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  }
});
