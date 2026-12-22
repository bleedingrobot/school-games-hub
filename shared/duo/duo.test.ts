import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { AUTO_FOCUS } from '../maths/focus';
import { markQuestion } from '../maths/serverQuestions';
import { tug, type TugState, type TugView } from './example';
import { memoryServices } from './memoryServices';
import { AWAY_MS, DROPPED_MS, DuoRoom, HOLD, WAIT_MS, type RoomSaved } from './room';
import { handleDuo, makeQuestions, type AnswerReply, type JoinReply, type SetReply } from './server';
import { readNote, signNote } from './signed';
import type { DuoBoost, DuoEnd, DuoInfo, DuoTicket, Seat } from './types';

const about = (more: Partial<DuoTicket> = {}): DuoTicket => ({ m: 7, game: 'tug', seat: 0, names: ['Ana', 'Ben'], solo: false, seed: 5, setup: null, ...more });

const newest = (list: Record<string, unknown>[], key: string) => [...list].reverse().find((m) => key in m);

/** A room with its own clock and two pretend devices that answer every picture. */
function table(o: { ticket?: DuoTicket; saved?: RoomSaved; quiet?: Seat[] } = {}) {
  let now = 1_000_000;
  const got: [Record<string, unknown>[], Record<string, unknown>[]] = [[], []];
  const quiet = new Set<Seat>(o.quiet);
  const room = new DuoRoom(tug, o.ticket ?? about(), (seat, text) => got[seat].push(JSON.parse(text)), now, o.saved);
  const t = {
    room, got, quiet,
    now: () => now,
    say: (seat: Seat, m: object) => room.message(seat, JSON.stringify(m), now),
    run(ms: number) {
      for (let left = ms; left > 0; left -= 50) {
        now += 50;
        for (const s of [0, 1] as const) if (!quiet.has(s) && now % 500 < 50) t.say(s, { p: now, a: (newest(got[s], 'k')?.k as number) ?? 0 });
        room.tick(now);
      }
    },
    info: (seat: Seat = 0) => newest(got[seat], 'r')?.r as DuoInfo,
    view: (seat: Seat = 0) => newest(got[seat], 'g')?.g as TugView,
  };
  return t;
}
const started = () => {
  const t = table();
  t.room.join(0, t.now());
  t.room.join(1, t.now());
  t.say(0, { rd: 1 });
  t.say(1, { rd: 1 });
  t.run(50);
  return t;
};
const right = (id: string): DuoBoost => ({ id, right: true, quick: false });

describe('the match room', () => {
  it('waits for both, then plays a round to a result nobody can change, and again', () => {
    const t = table();
    t.room.join(0, t.now());
    t.say(0, { rd: 1 });
    t.run(5000);
    expect(t.info().phase).toBe('wait');
    t.room.join(1, t.now());
    t.say(1, { pick: 'blue', rd: 1 });
    t.run(50);
    expect(t.info()).toMatchObject({ phase: 'play', n: 1, seats: [{ name: 'Ana', computer: false }, { pick: 'blue' }] });
    // Both answer at the same moment; a question counts once, and the break ends as soon as both are done.
    t.room.boost(0, right('a:0'), t.now());
    t.room.boost(0, right('a:0'), t.now());
    t.room.boost(0, right('a:1'), t.now());
    t.room.boost(1, { id: 'b:0', right: false, quick: false }, t.now());
    expect((t.room.state as TugState).pause?.right).toEqual([2, 0]);
    t.room.boost(1, right('b:1'), t.now());
    t.run(100);
    expect(t.view()).toMatchObject({ pause: null, strength: [3, 2] });
    for (let i = 0; i < 25; i++) t.say(0, { i: 'pull' });
    t.run(50);
    expect(t.room.unsigned).toMatchObject({ m: 7, n: 1, winner: 0, add: [{ taps: 25 }, { taps: 0 }], computer: [0, 0], solo: false });
    t.room.settle('signed');
    expect(t.got[1].at(-1)).toMatchObject({ fin: 'signed', end: { winner: 0 } });
    t.say(0, { again: 1 });
    t.run(200);
    expect(t.info().phase).toBe('over');
    t.say(1, { again: 1 });
    t.run(50);
    expect(t.info()).toMatchObject({ phase: 'play', n: 2 });
    // Yesterday's answer can't be used again in the next round.
    t.room.boost(0, right('a:0'), t.now());
    expect((t.room.state as TugState).pause?.answered).toEqual([0, 0]);
  });

  it('lets the computer play for a pupil whose wifi drops, and gives the seat straight back', () => {
    const t = started();
    t.quiet.add(1);
    t.room.drop(1, t.now());
    t.run(DROPPED_MS - 100);
    expect(t.info().seats[1].computer).toBe(false);
    t.run(20_000);
    expect(t.info().seats[1]).toMatchObject({ computer: true, gone: false });
    expect((t.room.state as TugState).pause?.answered[1]).toBe(2);
    t.quiet.delete(1);
    t.room.join(1, t.now());
    expect(t.info(1).seats[1].computer).toBe(false);
    expect((t.room.state as TugState).computer[1]).toBe(false);
    // A device that goes quiet without closing is away too.
    t.quiet.add(0);
    t.run(AWAY_MS + 100);
    expect(t.info(1).seats[0].computer).toBe(true);
    // With both gone the round waits, just as it was.
    t.quiet.add(1);
    t.run(AWAY_MS + 100);
    const kept = JSON.stringify(t.room.state);
    t.run(60_000);
    expect(JSON.stringify(t.room.state)).toBe(kept);
    // Leaving for good: the friend plays on against the computer and can go again without them.
    t.quiet.delete(0);
    t.say(0, { p: 1 });
    t.say(1, { bye: 1 });
    t.run(200);
    expect(t.info().seats[1]).toMatchObject({ computer: true, gone: true });
  });

  it('starts without a friend who never comes, and carries on from its save after a restart', () => {
    const t = table({ quiet: [1] });
    t.room.join(0, t.now());
    t.say(0, { rd: 1 });
    t.run(WAIT_MS - 100);
    expect(t.info().startsIn).toBeGreaterThan(0);
    expect(t.info().phase).toBe('wait');
    t.run(200);
    expect(t.info()).toMatchObject({ phase: 'play' });
    expect(t.info().seats[1].computer).toBe(true);
    const saved = JSON.parse(JSON.stringify(t.room.saved())) as RoomSaved;
    const after = table({ saved });
    after.room.join(0, after.now());
    after.room.join(1, after.now());
    expect(after.info(1)).toMatchObject({ phase: 'play', seat: 1, seats: [{ computer: false }, { computer: false }] });
    expect(after.view(1)).toEqual(t.view());
  });

  it('never piles old pictures up for a slow device, and shrugs off junk', () => {
    const t = started();
    for (const s of ['a:0', 'a:1']) t.room.boost(0, right(s), t.now());
    for (const s of ['b:0', 'b:1']) t.room.boost(1, right(s), t.now());
    t.run(50);
    t.quiet.add(1);
    const before = t.got[1].filter((m) => 'k' in m).length;
    for (let i = 0; i < 40; i++) {
      t.say(0, { i: 'pull' });
      t.say(1, { i: i % 2 ? 'pull' : { junk: true } });
      t.run(50);
    }
    expect(t.got[1].filter((m) => 'k' in m).length - before).toBeLessThanOrEqual(HOLD + 3);
    for (const junk of ['', '[]', 'null', '{"i"', '{"ch":99}', `{"i":"${'x'.repeat(5000)}"}`]) expect(t.room.message(1, junk, t.now())).toBeNull();
    // Flooding is cut off rather than passed on.
    const at = (t.room.state as TugState).taps[1];
    for (let i = 0; i < 500; i++) t.say(1, { i: 'pull' });
    expect((t.room.state as TugState).taps[1] - at).toBeLessThan(50);
  });
});

describe('the match room on slow wifi', () => {
  it('keeps pictures coming to a pupil whose messages take 0.45 seconds each way', () => {
    // Its own small world: the rules change every tick, and seat 1 hears and answers late.
    const rules = { ...tug, view: (s: unknown, seat: Seat) => ({ ...(tug.view(s as never, seat) as object), now }) };
    let now = 1_000_000;
    let sent = 0;
    const late: { at: number; k: number }[] = [];
    const room = new DuoRoom(rules, about(), (seat, text) => {
      const k = (JSON.parse(text) as { k?: number }).k;
      if (!k) return;
      if (seat === 0) room.message(0, JSON.stringify({ a: k }), now);
      else late.push({ at: now + 900, k });
      if (seat === 1) sent++;
    }, now);
    for (const s of [0, 1] as const) {
      room.join(s, now);
      room.message(s, '{"rd":1}', now);
    }
    for (let i = 0; i < 200; i++) {
      now += 50;
      while (late.length && late[0].at <= now) room.message(1, JSON.stringify({ a: late.shift()?.k }), now);
      room.tick(now);
    }
    // Ten seconds: about 13 a second, where a count shared by both seats gave 1.
    expect(sent).toBeGreaterThan(90);
  });
});

describe('the duo server function', () => {
  it('makes, marks and counts everything itself, whatever a device says', async () => {
    let now = Date.UTC(2026, 11, 22, 1);
    const log = { answers: [] as { key: string }[], points: [] as number[] };
    const services = memoryServices({ secret: 's', rooms: 'https://rooms.example/', now: () => now, log: log as never });
    services.data.matches.push({ match: 7, game: 'tug', seats: ['ana', 'ben'], names: ['Ana', 'Ben'], seed: 5, setup: null });
    const ask = async <T>(player: string, body: object) => (await handleDuo(services, player, { game: 'tug', ...body })) as { status: number; body: T & { code?: string } };

    // The way in: only for the two in it.
    expect((await ask('cat', { type: 'join', match: 7 })).status).toBe(409);
    const join = (await ask<JoinReply>('ben', { type: 'join', match: 7 })).body;
    const ticket = new URL(join.url).searchParams.get('ticket');
    expect(join.url).toMatch(/^wss:\/\/rooms\.example\/duo\/tug\/7\/ws\?/);
    expect(await readNote('s', 'ticket', ticket, now)).toMatchObject({ m: 7, seat: 1, solo: false, p: 'ben' });
    expect(await readNote('s', 'end', ticket, now)).toBeNull();
    expect(await readNote('other', 'ticket', ticket, now)).toBeNull();

    // Questions come without answers, in order, and each is marked and recorded once; the note says so to the room.
    const set = (await ask<SetReply>('ana', { type: 'questions' })).body;
    expect(JSON.stringify(set)).not.toMatch(/"answer"|factKey/);
    const answers = services.data.sets[0].questions.map((q) => markQuestion(q)?.answer ?? 0);
    const answer = (slot: number, value: number) => ask<AnswerReply>('ana', { type: 'answer', set: set.set, slot, value, ms: 2000, activity: 'snack', match: 7 });
    expect((await answer(1, answers[1])).body.code).toBe('order');
    const first = (await answer(0, answers[0])).body;
    expect(first).toMatchObject({ correct: true, quick: true, finished: false });
    expect(await readNote('s', 'boost', first.note, now)).toMatchObject({ m: 7, p: 'ana', id: `${set.set}:0`, right: true });
    expect((await answer(0, answers[0] + 1)).body).toMatchObject({ correct: true, again: true });
    expect((await answer(1, answers[1] + 1)).body).toMatchObject({ correct: false, answer: answers[1] });
    for (const slot of [2, 3]) await answer(slot, answers[slot]);
    expect((await answer(4, answers[4])).body).toMatchObject({ finished: true, points: 6 });
    expect(log.answers).toHaveLength(5);
    expect(log.points).toEqual([6]);

    // A friends' round counts from the room's signed result, once, and only for a pupil who played it.
    const end: DuoEnd = { m: 7, game: 'tug', n: 1, winner: 0, computer: [0, 0.8], solo: false, secs: 60, add: [{ taps: 9, 'Bad Name': 1 }, { taps: 4 }], best: [{ pull: 3 }, {}] };
    const fin = await signNote('s', 'end', end, now);
    expect((await ask('ana', { type: 'finish', end: fin })).body).toEqual({ counted: true });
    expect((await ask('ana', { type: 'finish', end: fin })).body).toEqual({ counted: false });
    expect((await ask('ben', { type: 'finish', end: fin })).body).toEqual({ counted: false });
    expect((await ask('ana', { type: 'finish', end: `${fin}x` })).status).toBe(400);
    // The computer: at most one every 30 seconds.
    expect((await ask('ana', { type: 'finish' })).body).toEqual({ counted: false });
    now += 31_000;
    expect((await ask('ana', { type: 'finish' })).body).toEqual({ counted: true });
    expect(services.data.players['ana|tug'].tallies).toMatchObject({ sets: 1, right: 4, won: { snack: 4 }, finishes: 2, friends: 1, friendWins: 1, sums: { taps: 9 }, bests: { pull: 3 } });
  });

  it('can ask and mark every skill on the ladder', () => {
    let n = 1;
    const random = () => (n = (n * 48271) % 2147483647) / 2147483647;
    for (const skill of LADDER) {
      const made = makeQuestions({ facts: [], focus: { ...AUTO_FOCUS, source: 'teacher-class', skills: [skill.id], onlyThese: true }, settings: {} }, random, 3);
      for (const q of made) expect(markQuestion(q), skill.id).not.toBeNull();
    }
  });
});
