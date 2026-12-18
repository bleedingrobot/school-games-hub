// Tiny Town's rules and server (docs/TINYTOWN-PLAN.md): bricks are counted from a real Little City town, carts give bricks
// for right answers only, and a saved town can never use more bricks than were earned. The server runs on memoryServices.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { AUTO_FOCUS } from '../maths/focus';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { key } from '../../vendor/littlecity/src/core/grid';
import type { Edit, World } from '../../vendor/littlecity/src/core/world';
import { generateTerrain, initialWorld, NEW_ISLAND_GEN } from '../../vendor/littlecity/src/terrain/terrain';
import { applyEdit, canApply } from '../../vendor/littlecity/src/world/world';
import { encodeTown } from '../../vendor/littlecity/src/world/save';
import { budgetGuard, bricksUsed, readTown } from './bricks';
import { BRICKS_PER_RIGHT, CART_QUESTIONS, CARTS_A_DAY, PERFECT_BONUS, POINT_CARTS_A_DAY, POINTS, START_BRICKS } from './config';
import { memoryServices } from './memoryServices';
import { addCart, emptyProgress, nextStep, readProgress } from './progress';
import { makeHandler, MAX_BODY_BYTES, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/tinytown/handler';
import { handleTinyTown, makeCartQuestions, type CartReply, type FinishReply, type LoadReply } from './server';

/** A fresh island and n houses put down on its grass (as a pupil would, through canApply). */
function townWith(houses: number, seed = 7): World {
  const terrain = generateTerrain(seed, NEW_ISLAND_GEN);
  let w = initialWorld(seed, terrain, NEW_ISLAND_GEN);
  let placed = 0;
  for (let x = 4; x < 44 && placed < houses; x++) {
    for (let z = 4; z < 44 && placed < houses; z++) {
      const h = terrain.height[x + z * 48];
      if (!h) continue;
      const e: Edit = { type: 'placeBlock', cell: key(x, h, z), kind: 'house', color: 'auto', from: null };
      if (!canApply(w, terrain, e).ok) continue;
      w = applyEdit(w, terrain, e);
      placed++;
    }
  }
  expect(placed).toBe(houses);
  return w;
}

describe('Tiny Town rules', () => {
  it('counts bricks: a fresh island (trees only) is free, each house is one brick, a code reads back the same, and the guard stops a build past the bricks but never an erase', () => {
    const fresh = townWith(0);
    expect(fresh.blocks.size).toBeGreaterThan(0);
    expect(bricksUsed(fresh)).toBe(0);
    const town = townWith(12);
    expect(bricksUsed(town)).toBe(12);
    expect(readTown(encodeTown(town))?.used).toBe(12);
    expect(readTown('not a town')).toBeNull();
    expect(readTown(42)).toBeNull();
    const guard = budgetGuard(() => 10);
    expect(guard(townWith(10), townWith(9)).ok).toBe(true);
    expect(guard(town, townWith(10)).ok).toBe(false);
    // Already over (an old save): taking pieces away is always allowed.
    expect(guard(townWith(11), town).ok).toBe(true);
    // Gives bricks only for right answers, a bonus for all right, and a full cart with maths off; old saves read back whole.
    expect(addCart(emptyProgress(), 3, true).bricks).toBe(3 * BRICKS_PER_RIGHT);
    const all = addCart(emptyProgress(), CART_QUESTIONS, true);
    expect(all.bricks).toBe(CART_QUESTIONS * BRICKS_PER_RIGHT + PERFECT_BONUS);
    expect(all.progress).toMatchObject({ bricksEarned: START_BRICKS + all.bricks, carts: 1, perfect: 1, right: CART_QUESTIONS, guideDone: true });
    expect(addCart(emptyProgress(), 0, false).bricks).toBe(CART_QUESTIONS * BRICKS_PER_RIGHT);
    expect(readProgress({ carts: 'x', bricksEarned: -4 })).toEqual(emptyProgress());
    expect(nextStep(emptyProgress(), 0, 6)).toMatch(/house/);
    expect(nextStep(emptyProgress(), 38, 6)).toMatch(/Get bricks/);
    expect(nextStep(emptyProgress(), 38, 0)).toMatch(/No brick carts/);
    // Can make and mark a cart for every ladder skill.
    const random = seededRandom('tinytown');
    for (const skill of LADDER) {
      const qs = makeCartQuestions({ facts: [], focus: { ...AUTO_FOCUS, source: 'teacher-student', skills: [skill.id], onlyThese: true }, settings: {} }, random);
      expect(qs, skill.id).toHaveLength(CART_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  });
});

describe('Tiny Town server', () => {
  function setup(opts: { maths?: boolean; unlimited?: boolean } = {}) {
    const log = { answers: [], points: [] } as { answers: never[]; points: { player: string; points: number; once: string }[] };
    let r = 0.3;
    const services = memoryServices({ settings: () => ({ enabled: true, maths: opts.maths ?? true, unlimited: opts.unlimited }), random: () => (r = (r * 9301 + 0.4927) % 1), log: log as never, now: () => Date.UTC(2026, 11, 1, 1) });
    const send = async (body: Record<string, unknown>) => handleTinyTown(services, 'p1', body);
    return { services, send, log };
  }

  it('runs a cart (marks each answer once, bricks for right ones, points), keeps carts to the day’s allowance, and saves a town only within the bricks', async () => {
    const { services, send, log } = setup();
    const loaded = (await send({ type: 'load' })).body as unknown as LoadReply;
    expect(loaded).toMatchObject({ enabled: true, used: 0, cartsLeft: CARTS_A_DAY, town: null });
    expect(loaded.progress.bricksEarned).toBe(START_BRICKS);

    // A town over the start bricks is refused; within them it saves.
    expect((await send({ type: 'save', code: encodeTown(townWith(START_BRICKS + 1)) })).body.code).toBe('bricks');
    expect((await send({ type: 'save', code: 'junk' })).status).toBe(400);
    const ok = await send({ type: 'save', code: encodeTown(townWith(30)) });
    expect(ok.body).toMatchObject({ used: 30 });

    const cart = (await send({ type: 'cart' })).body as unknown as CartReply;
    expect(cart.questions).toHaveLength(CART_QUESTIONS);
    const kept = await services.cart('p1', cart.seed);
    if (kept === 'busy') throw new Error('busy');
    for (const [slot, q] of (kept?.questions ?? []).entries()) {
      const answer = markQuestion(q)!.answer;
      const value = slot < 3 ? answer : answer + 1;
      expect((await send({ type: 'answer', seed: cart.seed, slot, value, ms: 2000 })).body.correct).toBe(slot < 3);
    }
    // Sent twice: the first mark stands.
    const first = markQuestion(kept!.questions[3])!.answer;
    expect((await send({ type: 'answer', seed: cart.seed, slot: 3, value: first, ms: 1 })).body).toMatchObject({ correct: false, again: true });
    const done = (await send({ type: 'finish', seed: cart.seed })).body as unknown as FinishReply;
    expect(done).toMatchObject({ right: 3, bricks: 3 * BRICKS_PER_RIGHT, perfect: false, points: POINTS.cart, cartsLeft: CARTS_A_DAY - 1 });
    expect((await send({ type: 'finish', seed: cart.seed })).body.code).toBe('ended');
    expect(log.points).toHaveLength(1);

    // Now a bigger town fits.
    expect((await send({ type: 'save', code: encodeTown(townWith(START_BRICKS + 10)) })).body).toMatchObject({ used: START_BRICKS + 10 });

    // A cart left open is unloaded at the next load (its right answers count, no points), then the day runs out.
    for (let i = 1; i < CARTS_A_DAY; i++) {
      const c = (await send({ type: 'cart' })).body as unknown as CartReply;
      if (i === 1) {
        const kc = await services.cart('p1', c.seed);
        if (!kc || kc === 'busy') throw new Error('no cart');
        const q = kc.questions[0];
        await send({ type: 'answer', seed: c.seed, slot: 0, value: markQuestion(q)!.answer, ms: 1 });
        const before = (await send({ type: 'load' })).body as unknown as LoadReply;
        expect(before.progress.bricksEarned).toBe(START_BRICKS + 3 * BRICKS_PER_RIGHT + BRICKS_PER_RIGHT);
      } else await send({ type: 'finish', seed: c.seed });
    }
    expect((await send({ type: 'cart' })).body.code).toBe('turns');
    expect(log.points.length).toBeLessThanOrEqual(POINT_CARTS_A_DAY);
    // With maths off a cart has no questions and gives a full load; Unlimited today has no cart limit; a switched-off class is refused.
    {
    const { send } = setup({ maths: false, unlimited: true });
    for (let i = 0; i < CARTS_A_DAY + 2; i++) {
      const c = (await send({ type: 'cart' })).body as unknown as CartReply;
      expect(c.questions).toEqual([]);
      expect(((await send({ type: 'finish', seed: c.seed })).body as unknown as FinishReply).bricks).toBe(CART_QUESTIONS * BRICKS_PER_RIGHT);
    }
    const off = memoryServices({ settings: () => ({ enabled: false, maths: true }) });
    expect((await handleTinyTown(off, 'p', { type: 'cart' })).status).toBe(403);
    expect(((await handleTinyTown(off, 'p', { type: 'load' })).body as unknown as LoadReply).enabled).toBe(false);
    }
    // The server function checks each request: sign-in, POST, a readable body within the town limit, too many asks.
    {
  const services = memoryServices({ now: () => Date.UTC(2026, 11, 1, 1) });
  const handler = makeHandler({ ...services, userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
  const post = (who: string | null, raw: string, method = 'POST') =>
    handler(new Request('https://x/tinytown', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
  const send = async (who: string | null, body: object) => {
    const res = await post(who, JSON.stringify(body));
    return { status: res.status, body: (await res.json()) as Record<string, unknown> };
  };
  expect((await send(null, { action: 'load' })).status).toBe(401);
  expect((await send('nobody', { action: 'load' })).status).toBe(401);
  expect((await post('pupil-a', '', 'GET')).status).toBe(405);
  expect((await post('pupil-a', 'not json')).status).toBe(400);
  expect((await post('pupil-a', '[1]')).status).toBe(400);
  expect((await send('pupil-a', { action: 'load' })).status).toBe(200);
  // Bigger than the shared 64 KB limit is fine for a town; past the town limit is refused.
  expect((await send('pupil-a', { action: 'save', code: 'x'.repeat(70 * 1024) })).body.error).not.toBe('That couldn’t be read.');
  expect((await post('pupil-a', JSON.stringify({ action: 'load', pad: 'x'.repeat(MAX_BODY_BYTES) }))).status).toBe(400);
  for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await send('pupil-b', { action: 'load' });
  expect((await send('pupil-b', { action: 'load' })).status).toBe(429);
    }
  });
});

describe('Tiny Town maps', () => {
  it('opens each map from pieces on the one before, keeps maps locked till then, and shares the bricks across every map', async () => {
    const services = memoryServices({ settings: () => ({ enabled: true, maths: true }), now: () => Date.UTC(2026, 11, 1, 1) });
    const send = async (body: Record<string, unknown>) => handleTinyTown(services, 'p1', body);
    const first = (await send({ type: 'load', map: 2 })).body as unknown as LoadReply;
    expect(first).toMatchObject({ map: 1, othersUsed: 0 });
    expect(first.maps.map((m) => m.open)).toEqual([true, false, false, false, false]);
    expect((await send({ type: 'save', code: encodeTown(townWith(5, 3)), map: 2 })).body.code).toBe('locked');
    expect((await send({ type: 'save', code: encodeTown(townWith(5, 3)), map: 9 })).status).toBe(400);

    // 30 pieces on Home Island opens map 2 (once); the 40 start bricks are shared, so map 2 has 10 left.
    expect((await send({ type: 'save', code: encodeTown(townWith(30)) })).body).toMatchObject({ used: 30, unlocked: 2 });
    expect((await send({ type: 'save', code: encodeTown(townWith(30)), map: 1 })).body.unlocked).toBeUndefined();
    expect((await send({ type: 'save', code: encodeTown(townWith(START_BRICKS - 29, 3)), map: 2 })).body.code).toBe('bricks');
    expect((await send({ type: 'save', code: encodeTown(townWith(START_BRICKS - 30, 3)), map: 2 })).body).toMatchObject({ used: 10, othersUsed: 30 });
    const two = (await send({ type: 'load', map: 2 })).body as unknown as LoadReply;
    expect(two).toMatchObject({ map: 2, used: 10, othersUsed: 30 });
    expect(two.town).not.toBeNull();
    expect(two.maps.map((m) => m.used)).toEqual([30, 10, 0, 0, 0]);
    expect(((await send({ type: 'load' })).body as unknown as LoadReply).used).toBe(30);

    // With more bricks, 50 pieces on map 2 opens map 3; building on Home Island never opens map 3.
    services.data.players.p1!.progress.bricksEarned = 500;
    expect((await send({ type: 'save', code: encodeTown(townWith(60)), map: 1 })).body.unlocked).toBeUndefined();
    expect((await send({ type: 'save', code: encodeTown(townWith(50, 3)), map: 2 })).body).toMatchObject({ unlocked: 3, othersUsed: 60 });
    expect(((await send({ type: 'load', map: 3 })).body as unknown as LoadReply).progress.maps).toBe(3);
    // Start over: a fresh island (no pieces) always saves, gives every brick back, and keeps the maps open.
    expect((await send({ type: 'save', code: encodeTown(townWith(0, 3)), map: 2 })).body).toMatchObject({ used: 0, othersUsed: 60 });
    expect(((await send({ type: 'load', map: 2 })).body as unknown as LoadReply).progress.maps).toBe(3);
  });
});
