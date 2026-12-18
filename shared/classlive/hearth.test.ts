import { describe, expect, it } from 'vitest';
import { markQuestion } from '../maths/serverQuestions';
import { classLiveStep, type PlayerView, type RoomView } from './server';
import { PRETEND_CLASS, PRETEND_TEACHER, pretendClass, pretendClock } from './pretendClass';
import { BOON_COOL_MS, BOON_STACK, crewsFor, type HearthGame } from './hearth';
import type { HearthPlayer } from './hearthServer';
import { crewPad, DRIVE_MS, HearthRelay, type HlSock } from './hearthRelay';

describe('Hearthlight', () => {
  it('server: crews of about 4, sparks for right answers, boons for the crew\'s hero, points and trophies', async () => {
    expect([1, 4, 5, 8, 9, 30, 40].map(crewsFor)).toEqual([1, 1, 2, 2, 3, 8, 8]);
    const clock = pretendClock();
    const pc = pretendClass({ size: 9, seed: 5, clock, later: clock.later });
    const step = (who: string, body: Record<string, unknown>) => classLiveStep(pc.services, who, body);
    const room = (await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'hearth', length: 20 })).body.room as number;
    const [ana, ben, ...rest] = pc.ids;
    for (const id of pc.ids) await step(id, { action: 'join', room });
    await step(PRETEND_TEACHER, { action: 'start', room });
    const game = () => pc.db.rooms.get(room)!.session.game as HearthGame;
    expect(game().crews.map((c) => c.members.length).sort()).toEqual([3, 3, 3]);
    expect(rest.length).toBe(7);

    const answerOf = (who: string, slot: number) => markQuestion(pc.db.questions.get(`${room}:${who}`)!.find((x) => x.slot === slot)!.question)!.answer;
    const answer = async (who: string, right: boolean) => {
      await clock.run(clock.now() + 1200);
      const q = (await step(who, { action: 'ask', room })).body.question as { slot: number };
      const out = await step(who, { action: 'answer', room, slot: q.slot, answer: right ? answerOf(who, q.slot) : answerOf(who, q.slot) + 1, ms: 2000 });
      expect([out.status, out.body.right]).toEqual([200, right]);
      return (out.body.me as PlayerView).game as HearthPlayer;
    };
    expect((await answer(ana, true)).sparks).toBe(1);
    expect((await answer(ana, false)).sparks).toBe(1);
    // Not enough sparks for a shield; a heal is fine, then a wait before the next.
    expect((await step(ana, { action: 'play', room, boon: 'shield' })).status).toBe(409);
    expect((await step(ana, { action: 'play', room, boon: 'heal' })).status).toBe(200);
    await answer(ana, true);
    expect((await step(ana, { action: 'play', room, boon: 'dust' })).body.reason).toBe('cool');
    expect((await step(ana, { action: 'play', room, boon: 'nope' })).status).toBe(409);
    // The boon is on the big screen's game (with who sent it) but not on pupils' (no names, no senders).
    const pub = (await step(ben, { action: 'look', room })).body.view as RoomView;
    expect(JSON.stringify(pub.game)).not.toContain(ana);
    expect(game().sent).toMatchObject([{ id: 1, kind: 'heal', by: ana, crew: game().mine[ana].crew }]);
    // A crew's hero takes only so many boons at once.
    const crew = game().crews[game().mine[ana].crew];
    for (const id of crew.members) for (let i = 0; i < 3; i++) await answer(id, true);
    await clock.run(clock.now() + BOON_COOL_MS);
    const reasons: string[] = [];
    for (const id of crew.members) {
      const r = await step(id, { action: 'play', room, boon: 'heal' });
      reasons.push(r.status === 200 ? 'ok' : String(r.body.reason));
    }
    // Ana's heal is still inside the window, so the crew gets BOON_STACK - 1 more, then 'stack'.
    expect(reasons.filter((x) => x === 'ok').length).toBe(Math.min(crew.members.length, BOON_STACK - 1));
    if (crew.members.length >= BOON_STACK) expect(reasons).toContain('stack');
    expect(pc.db.answers.filter((a) => a.player === ana).length).toBe(6);

    await step(PRETEND_TEACHER, { action: 'end', room });
    const paid = [...pc.db.paid.values()][0];
    const of = (id: string) => paid.players.find((p) => p.player === id)!;
    expect([of(ana).points, of(ana).extra?.hearth_sparks, of(rest[6]).points]).toEqual([3, game().mine[ana].right, game().mine[rest[6]].right > 0 ? 3 : 1]);
  });

  it('relay: one steerer a crew speaks as the crew\'s phone, swaps every few minutes, only safe messages pass', () => {
    const out: { to: string; m: string }[] = [];
    const sock = (to: string): HlSock & { closed?: number } => {
      const s: HlSock & { closed?: number } = { send: (m) => void out.push({ to, m }), close: (code) => { s.closed = code; } };
      return s;
    };
    const watch = new Map<string, HlSock>();
    const pads = new Map<string, HlSock & { closed?: number }>();
    const host = sock('host');
    const r = new HearthRelay({ host: () => host, pad: (w) => pads.get(w) ?? null, watch: (w) => watch.get(w) ?? null, save: () => undefined });
    for (const w of ['a', 'b', 'c', 'x']) watch.set(w, sock(`watch:${w}`));
    r.applySync({ live: true, crews: [{ n: 0, name: 'Fox Crew', members: ['a', 'b', 'c'] }, { n: 1, name: 'Owl Crew', members: ['x', 'y'] }] }, 0);
    expect([r.drivers.get(0)?.who, r.drivers.get(1)?.who]).toEqual(['a', 'x']);
    // Only the steerer's pad gets in; it speaks as the crew, under the crew's name, with chat and names dropped.
    pads.set('b', sock('pad:b'));
    expect(r.padOpen('b')).toBe(false);
    pads.delete('b');
    pads.set('a', sock('pad:a'));
    expect(r.padOpen('a')).toBe(true);
    out.length = 0;
    r.padMessage('a', JSON.stringify({ t: 'hi', name: 'Real Name', look: { hat: 1 }, cls: 'mage', remote: true }), 1);
    r.padMessage('a', JSON.stringify({ t: 'say', text: 'hello' }), 2);
    r.padMessage('a', JSON.stringify({ t: 'name', name: 'x' }), 3);
    r.padMessage('a', JSON.stringify({ t: 'in', x: 1, y: 0 }), 4);
    expect(out.map((o) => JSON.parse(o.m))).toEqual([
      { t: 'msg', id: crewPad(0), d: { t: 'hi', name: 'Fox Crew', look: { hat: 1 }, cls: 'mage' } },
      { t: 'msg', id: crewPad(0), d: { t: 'in', x: 1, y: 0 } },
    ]);
    // The big screen's messages reach only the steerer's pad.
    out.length = 0;
    r.hostMessage(JSON.stringify({ t: 'send', id: crewPad(0), d: { t: 'ctx' } }));
    r.hostMessage(JSON.stringify({ t: 'kick', id: crewPad(0) }));
    expect(out).toEqual([{ to: 'pad:a', m: '{"t":"ctx"}' }]);
    // Time's up: the next crewmate here (b) steers; a's pad is closed and the game hears the phone left.
    out.length = 0;
    r.tick(DRIVE_MS + 5);
    expect([r.drivers.get(0)?.who, pads.get('a')!.closed]).toEqual(['b', 4001]);
    expect(out.some((o) => o.to === 'host' && o.m.includes('"leave"'))).toBe(true);
    expect(out.some((o) => o.to === 'watch:b' && JSON.parse(o.m).hl.you === true)).toBe(true);
    // A steerer who leaves (no socket at all) hands over at once, skipping crewmates who aren't here.
    watch.delete('b');
    r.tick(DRIVE_MS + 10);
    expect(r.drivers.get(0)?.who).toBe('c');
    // y never came: x keeps steering Owl Crew when the time is up.
    r.tick(2 * DRIVE_MS + 20);
    expect(r.drivers.get(1)?.who).toBe('x');
  });
});
