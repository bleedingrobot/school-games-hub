import { describe, expect, it } from 'vitest';
import { makeHandler, MAX_REQUESTS_PER_MINUTE } from '../../supabase/functions/scoundrel/handler';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { suggest } from './bot';
import { HIDEOUT, LEVELS, MIN_FINISH_MS, RULES, VISIT_POINTS, VISIT_QUESTIONS } from './config';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { apply, begin, dailySeed, replay, type Mode, type Setup, type State } from './rules';
import { handleScoundrel, makeVisitQuestions, type AnswerReply, type FinishReply, type LoadReply, type Settings, type VisitReply } from './server';

const setupOf = (floor: number, seed: number, over: Partial<Setup> = {}): Setup => ({ rules: RULES, mode: (floor ? 'floor' : 'deep') as Mode, floor, seed, hero: 0, home: HIDEOUT.map(() => 0), ...over });
/** Plays a go with the hint's own moves; it gives up after `rooms` rooms if asked to. */
function trip(setup: Setup, rooms = Infinity): { state: State; moves: string } {
  const s = begin(setup);
  const moves: string[] = [];
  while (s.phase !== 'won' && s.phase !== 'lost') {
    const m = s.cleared >= rooms || moves.length > 600 ? 'g' : suggest(s, () => true, 3);
    apply(s, m);
    moves.push(m);
  }
  return { state: s, moves: moves.join(' ') };
}
/** A won go at a floor: the first deck that the hint's moves win. */
const wins = new Map<number, { setup: Setup; moves: string }>();
function win(floor: number) {
  for (let seed = 1; !wins.has(floor); seed++) {
    if (seed > 40) throw new Error(`floor ${floor} was never won`);
    const setup = setupOf(floor, seed);
    const t = trip(setup);
    if (t.state.phase === 'won') wins.set(floor, { setup, moves: t.moves });
  }
  return wins.get(floor)!;
}

// Dungeon Scoundrel's tests (docs/TESTING.md): every floor can be won, the server's own look at a go, floors a day, marking, saves.
describe('scoundrel', () => {
  const start = Date.UTC(2026, 11, 1);
  const game = (settings: Settings = { enabled: true }) => {
    let at = start;
    const services = memoryServices({ now: () => at, random: seededRandom('scoundrel'), settings: () => settings });
    const call = (body: Record<string, unknown>, player = 'amy') => handleScoundrel(services, player, body);
    const send = async (go: { setup: Setup; moves: string }) => {
      at += MIN_FINISH_MS;
      return call({ type: 'finish', ...go });
    };
    const load = async () => (await call({ type: 'load' })).body as unknown as LoadReply;
    return { services, call, send, clear: (floor: number) => send(win(floor)), load, wait: (ms: number) => { at += ms; } };
  };

  it('can be won on every floor, and the same moves always give the same go', () => {
    for (let floor = 1; floor <= LEVELS; floor++) {
      const { setup, moves } = win(floor);
      const again = replay(setup, moves.split(' '))!;
      expect([floor, again.phase, again.hearts > 0]).toEqual([floor, 'won', true]);
      expect(replay(setup, moves.split(' '))).toEqual(again);
    }
    expect(replay(setupOf(1, 1), ['n'])).toBeNull();
    expect(replay({ ...setupOf(1, 1), rules: 0 }, [])).toBeNull();
  });

  it('decides itself what a go was worth: refuses made-up ones, counts each once, keeps the bests', async () => {
    const g = game();
    const { setup, moves } = win(1);
    for (const body of [{ setup, moves: 'm1 k0' }, { setup, moves: 'zz' }, { setup, moves: 7 }]) expect((await g.call({ type: 'finish', ...body })).status).toBe(400);
    expect((await g.call({ type: 'finish', setup: { ...setup, floor: 99 }, moves })).status).toBe(409);
    // Not open yet: the Deep, a later hero, another day's deck.
    for (const over of [{ mode: 'deep' as const, floor: 0 }, { hero: 1 }, { mode: 'daily' as const, floor: 0, seed: 5 }]) expect((await g.send({ setup: { ...setup, ...over }, moves: 'g' })).status).toBe(400);
    const first = (await g.send({ setup, moves })).body as unknown as FinishReply;
    expect(first).toMatchObject({ counted: true, won: true, level: 1, leftToday: 2 });
    expect(first.stars & 1).toBe(1);
    expect(((await g.send({ setup, moves })).body as unknown as FinishReply).tallies.finishes).toBe(1);
    const daily = trip(setupOf(0, dailySeed('2026-12-01'), { mode: 'daily' }));
    const scored = (await g.send({ setup: daily.state.setup, moves: daily.moves })).body as unknown as FinishReply;
    expect(scored.tallies).toMatchObject({ finishes: 2, daily: scored.score });
    for (const floor of [2, 3]) await g.clear(floor);
    const deep = trip(setupOf(0, 3), 5);
    expect((await g.send({ setup: deep.state.setup, moves: deep.moves })).body).toMatchObject({ counted: true, won: false, rooms: 5, tallies: { deep: 5, finishes: 5 } });
    // Given up straight away, and too soon after the last one: nothing changes.
    expect((await g.send({ setup: setupOf(1, 9), moves: 'g' })).body).toMatchObject({ counted: false, tallies: { finishes: 5 } });
    const other = win(2);
    await g.send({ setup, moves });
    expect((await g.call({ type: 'finish', ...other })).body).toMatchObject({ counted: false, tallies: { finishes: 6 } });
  });

  it('opens floors in order: 3 on the first day, then 1 a day, 2 on a Double Turns Day, any number when unlimited', async () => {
    const g = game();
    expect((await g.clear(2)).body.code).toBe('order');
    for (let floor = 1; floor <= 3; floor++) expect((await g.clear(floor)).body).toMatchObject({ counted: true, level: floor, leftToday: 3 - floor });
    const fourth = await g.clear(4);
    expect([fourth.status, fourth.body.code, fourth.body.level, fourth.body.leftToday]).toEqual([409, 'today', 3, 0]);
    g.wait(86_400_000);
    expect((await g.load()).leftToday).toBe(1);
    expect((await g.clear(4)).body).toMatchObject({ counted: true, level: 4, leftToday: 0 });
    const double = game({ enabled: true, double: true });
    for (let floor = 1; floor <= 3; floor++) await double.clear(floor);
    double.wait(86_400_000);
    expect((await double.load()).leftToday).toBe(2);
    const unlimited = game({ enabled: true, unlimited: true });
    for (let floor = 1; floor <= 5; floor++) expect((await unlimited.clear(floor)).body).toMatchObject({ counted: true, level: floor, leftToday: null });
  });

  it('makes markable questions for every ladder skill and marks each once, in order, with points for the set', async () => {
    for (const skill of LADDER) {
      const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
      const qs = makeVisitQuestions({ facts: [], settings: {}, focus }, seededRandom(`scoundrel-${skill.id}`));
      expect(qs.length, skill.id).toBe(VISIT_QUESTIONS);
      for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
    }
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ random: seededRandom('scoundrel-marks'), log });
    const call = (body: Record<string, unknown>, player = 'amy') => handleScoundrel(services, player, body);
    const visit = (await call({ type: 'start' })).body as unknown as VisitReply;
    expect(JSON.stringify(visit)).not.toContain('"answer"');
    const kept = services.data.visits[0].questions;
    const answer = (slot: number, over: Record<string, unknown> = {}, player = 'amy') =>
      call({ type: 'answer', seed: visit.seed, slot, value: markQuestion(kept[slot])!.answer, ms: 900, activity: 'upgrade', ...over }, player);
    expect((await answer(1)).status).toBe(409);
    expect((await answer(0, {}, 'ben')).status).toBe(409);
    expect((await answer(0, { activity: 'gem' })).status).toBe(400);
    expect((await answer(0)).body).toMatchObject({ correct: true, finished: false });
    expect((await answer(0, { value: -1 })).body).toMatchObject({ correct: true, again: true });
    let last: AnswerReply | null = null;
    for (let n = 1; n < VISIT_QUESTIONS; n++) last = (await answer(n)).body as unknown as AnswerReply;
    expect([last?.finished, last?.points]).toEqual([true, VISIT_POINTS + VISIT_QUESTIONS]);
    expect([log.points.length, log.answers.length]).toEqual([1, VISIT_QUESTIONS]);
    expect(((await call({ type: 'load' })).body as unknown as LoadReply).tallies).toMatchObject({ upgrade: VISIT_QUESTIONS, visits: 1 });
  });

  it('saves by version, obeys the switch and checks requests', async () => {
    const g = game();
    expect((await g.call({ type: 'save', version: 0, stash: { v: 1, coins: 3 } })).body).toEqual({ version: 1 });
    const stale = await g.call({ type: 'save', version: 0, stash: { v: 1 } });
    expect([stale.status, stale.body.version]).toEqual([409, 1]);
    for (const stash of [{ v: 1, x: 'x'.repeat(60_000) }, [1, 2], { coins: 1 }]) expect((await g.call({ type: 'save', version: 1, stash })).status).toBe(400);
    expect((await g.load()).stash).toEqual({ v: 1, coins: 3 });

    const off = game({ enabled: false });
    expect((await off.load()).enabled).toBe(false);
    expect((await off.clear(1)).status).toBe(403);

    const handler = makeHandler({ ...memoryServices(), userIdFor: async (t) => (t.startsWith('pupil-') ? t : null) });
    const post = (who: string | null, raw: string, method = 'POST') =>
      handler(new Request('https://x/scoundrel', { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, body: method === 'POST' ? raw : undefined }));
    expect((await post(null, '{"type":"load"}')).status).toBe(401);
    expect((await post('pupil-a', '', 'GET')).status).toBe(405);
    expect((await post('pupil-a', 'not json')).status).toBe(400);
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await post('pupil-b', '{"type":"load"}');
    expect((await post('pupil-b', '{"type":"load"}')).status).toBe(429);
  });
});
