import { describe, expect, it, vi } from 'vitest';
import { showAnswer } from '../../../shared/century/choices';
import { BANK } from '../../../shared/literacy/bank';
import { AUTO_FOCUS } from '../../../shared/maths/focus';
import { newStats } from '../../../shared/maths/leitner';
import type { Question } from '../../../shared/maths/skillPack';
import { makeHandler, type Recorded, type Services, type StoredSet } from './handler';

const placed = { ...AUTO_FOCUS, ladder: { on: true, placed: 'done' as const, placement: 'tables-7', furthest: null } };

function services(over: Partial<Services> = {}) {
  const sets = new Map<string, StoredSet & { skills: string[] }>();
  const claimed = new Set<string>();
  const s: Services & { sets: typeof sets } = {
    sets,
    now: () => 1_792_000_000_000,
    randomHex: (bytes) => 'ab'.repeat(bytes),
    userIdFor: async (token) => (token === 'good' ? 'pupil-1' : token === 'other' ? 'pupil-2' : null),
    switchedOn: async () => true,
    countedToday: async () => 10,
    context: async () => ({ facts: [], focus: placed, settings: { enabledTables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], division: true } }),
    loadTiming: async () => {},
    storeSet: async (player, seed, mode, pick, skills, questions: Question[]) => {
      sets.set(`${player}:${seed}`, { mode, pick, skills, questions, answered: {} });
      return true;
    },
    loadSet: async (player, seed) => sets.get(`${player}:${seed}`) ?? null,
    record: vi.fn(async (player: string, seed: string, items: { slot: number }[]): Promise<Recorded> => {
      const fresh = items.filter((i) => !claimed.has(`${player}:${seed}:${i.slot}`)).map((i) => i.slot);
      fresh.forEach((slot) => claimed.add(`${player}:${seed}:${slot}`));
      return { claimed: fresh, reached: [], setDone: false, day: null };
    }),
    recordAnswers: vi.fn(async () => {}),
    ...over,
  };
  return s;
}

async function send(s: Services, body: unknown, token: string | null = 'good') {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await makeHandler(s)(new Request('http://x/century', { method: 'POST', headers, body: JSON.stringify(body) }));
  return { status: response.status, body: await response.json() };
}

describe('the Century Club server function', () => {
  it("starts a Speed set on My step with no answers in it (only scrambled checks), and refuses what isn't allowed", async () => {
    const s = services();
    const r = await send(s, { action: 'start', mode: 'speed', pick: 'step' });
    expect(r.status).toBe(200);
    expect(r.body.skills).toEqual(['tables-7']);
    expect(r.body.questions).toHaveLength(10);
    expect(JSON.stringify(r.body.questions)).not.toMatch(/"answer"|factKey/);
    const kept = [...s.sets.values()][0];
    expect(showAnswer(r.body.seed, 0, r.body.checks[0])).toBe(kept.questions[0].answer);
    const chill = await send(s, { action: 'start', mode: 'chill', pick: 'past' });
    expect(chill.status).toBe(200);
    expect(chill.body.checks).toBeUndefined();
    // Refused: a signed-out pupil, a switched-off class, a full day and a pick that is not allowed.
    expect((await send(services(), { action: 'start', mode: 'speed', pick: 'step' }, null)).status).toBe(401);
    expect((await send(services({ switchedOn: async () => false }), { action: 'start', mode: 'speed', pick: 'step' })).body.code).toBe('off');
    expect((await send(services({ countedToday: async () => 200 }), { action: 'start', mode: 'chill', pick: 'step' })).body.code).toBe('full');
    expect((await send(services(), { action: 'start', mode: 'chill', pick: 'new', skill: 'bedmas' })).body.code).toBe('not-allowed');
    expect((await send(services(), { action: 'start', mode: 'fast', pick: 'step' })).status).toBe(400);
  });

  it("marks answers itself, counts each slot once, calls a very fast wrong answer a guess, and only for the pupil's own set", async () => {
    const s = services();
    const start = await send(s, { action: 'start', mode: 'speed', pick: 'step' });
    const q = [...s.sets.values()][0].questions;
    const items = [
      { slot: 0, value: q[0].answer, ms: 2000 },
      { slot: 1, value: q[1].answer + 1, ms: 300 },
    ];
    const r = await send(s, { action: 'answers', seed: start.body.seed, items, flame: 1 });
    expect(r.body.results).toEqual([
      { slot: 0, right: true, answer: q[0].answer, counted: true },
      { slot: 1, right: false, answer: q[1].answer, counted: false },
    ]);
    expect(s.recordAnswers).toHaveBeenCalledTimes(1);
    const again = await send(s, { action: 'answers', seed: start.body.seed, items, flame: 1 });
    expect(again.body.results.every((x: { counted: boolean }) => !x.counted)).toBe(true);
    expect(s.recordAnswers).toHaveBeenCalledTimes(1);
    // Another pupil's set, or a slot that doesn't exist, isn't marked.
    expect((await send(s, { action: 'answers', seed: start.body.seed, items: [{ slot: 0, value: 1, ms: 900 }] }, 'other')).status).toBe(400);
    expect((await send(s, { action: 'answers', seed: start.body.seed, items: [{ slot: 42, value: 1, ms: 900 }] })).status).toBe(400);
    // Past steps are practice only: a right answer there never counts to the 100.
    const past = await send(s, { action: 'start', mode: 'chill', pick: 'past' });
    const pq = s.sets.get(`pupil-1:${past.body.seed}`)!.questions;
    const practice = await send(s, { action: 'answers', seed: past.body.seed, items: [{ slot: 0, value: pq[0].answer, ms: 4000 }] });
    expect(practice.body.results[0]).toMatchObject({ right: true, counted: false });
  });

  it('asks literacy when that is the subject picked: never Speed, a skill from each ladder, Show me only for the question they are on', async () => {
    const key = (type: string) => ({ ...newStats(`lit:spell-cvc:${type}`), box: 2, attempts: 3, correct: 3 });
    const facts = BANK.get('spell-cvc')!.types.map((t) => key(t.id));
    const s = services({ context: async () => ({ literacy: { facts, focus: null } }) });
    expect((await send(s, { action: 'start', mode: 'speed', pick: 'step' })).body.code).toBe('not-allowed');
    const mix = (await send(s, { action: 'start', mode: 'chill', pick: 'step' })).body;
    expect(mix.skills).toHaveLength(7);
    expect(mix.skills[0]).toBe('lit-spell-sh-ch-th-ng');
    expect(mix.questions).toHaveLength(10);
    expect(JSON.stringify(mix.questions)).not.toMatch(/"answer"|"end"|factKey/);
    expect((await send(s, { action: 'start', mode: 'chill', pick: 'past' })).body.skills).toEqual(['lit-spell-cvc']);
    // A maths step, or a literacy skill that isn't theirs yet, is refused.
    for (const skill of ['tables-7', 'lit-homophones-y8']) expect((await send(s, { action: 'start', mode: 'chill', pick: 'step', skill })).body.code).toBe('not-allowed');

    const t = services({ context: async () => ({ literacy: { facts, focus: { source: 'teacher-class', skills: ['long-a'], onlyThese: false, endsAt: null } } }) });
    const set = (await send(t, { action: 'start', mode: 'chill', pick: 'step' })).body;
    expect(set.skills).toEqual(['lit-long-a']);
    const kept = t.sets.get(`pupil-1:${set.seed}`)!.questions;
    expect(kept.every((q) => q.factKey.startsWith('lit:long-a:'))).toBe(true);
    expect((await send(t, { action: 'show', seed: set.seed, slot: 0 })).body).toEqual(kept[0].end);
    expect((await send(t, { action: 'show', seed: set.seed, slot: 1 })).status).toBe(400);
    expect((await send(t, { action: 'show', seed: set.seed, slot: 0 }, 'other')).status).toBe(400);
    const wrong = await send(t, { action: 'answers', seed: set.seed, items: [{ slot: 0, value: kept[0].answer === 0 ? 1 : 0, ms: 4000 }] });
    expect(wrong.body.results[0]).toMatchObject({ right: false, counted: true, end: kept[0].end });
    expect(t.recordAnswers).toHaveBeenCalledWith('pupil-1', expect.any(String), [expect.objectContaining({ key: kept[0].factKey, correct: false })]);
  });
});
