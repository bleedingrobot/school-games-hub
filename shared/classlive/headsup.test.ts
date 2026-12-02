import { describe, expect, it } from 'vitest';
import { markQuestion } from '../maths/serverQuestions';
import { rewardsOf } from './rewards';
import { classLiveStep, type RoomView } from './server';
import { PRETEND_CLASS, PRETEND_TEACHER, pretendClass, pretendClock } from './pretendClass';
import { cluesFor, ladderClue, SWAP_MS, teamCountFor, type HeadsUpGame } from './headsup';
import type { HeadsUpKid, HeadsUpPublic } from './headsupServer';

describe('Heads Up Numbers', () => {
  it('server: join, Make teams of about 4, one device a team, one number a turn, 10 s swap, late joiner, clues, points', async () => {
    // Clues: never the number itself; seniors get squares and "4 nines"; the ladder question reads as a clue.
    const fixed = () => 0.4;
    const senior = cluesFor(36, 'senior', fixed, 12);
    expect(senior).toContain('6 squared');
    expect(senior.some((c) => / × /.test(c) || /^(four nines|nine fours|three twelves)$/.test(c))).toBe(true);
    expect(senior.every((c) => c !== '36')).toBe(true);
    expect(senior.some((c) => /^1 (more|less) than/.test(c))).toBe(false);
    expect(cluesFor(14, 'junior', fixed, 12).some((c) => /squared|×|÷/.test(c))).toBe(false);
    expect([ladderClue({ parts: ['7', '×', '8', '=', '?'] }), ladderClue({ parts: ['?', '×', '8', '=', '56'] }), ladderClue({ parts: ['1', '+', '1'], choices: [1, 2] })]).toEqual(['7 × 8', '? × 8 = 56', null]);
    // Teams of about 4, never a team of 1.
    expect([2, 3, 5, 6, 9, 12, 30].map(teamCountFor)).toEqual([1, 1, 1, 2, 2, 3, 8]);

    const clock = pretendClock();
    const pc = pretendClass({ size: 10, seed: 11, clock, later: clock.later });
    const step = (who: string, body: Record<string, unknown>) => classLiveStep(pc.services, who, body);
    // A lobby game needs the name pupils call the teacher.
    expect((await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'headsup', where: 'lobby' })).status).toBe(400);
    const room = (await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'headsup', level: 'senior', length: 2 })).body.room as number;
    const game = () => pc.db.rooms.get(room)!.session.game as HeadsUpGame;
    // Kids join; Start waits for Make teams; Make teams uses whoever joined (9 of 10: 2 teams, 5 and 4).
    for (const id of pc.ids.slice(0, 9)) await step(id, { action: 'join', room });
    expect((await step(PRETEND_TEACHER, { action: 'start', room })).status).toBe(409);
    expect((await step(PRETEND_TEACHER, { action: 'huteams', room })).status).toBe(200);
    expect(game().teams.map((t) => t.order.length).sort()).toEqual([4, 5]);
    expect(game().teams.every((t) => t.device === t.order[0])).toBe(true);
    const before = JSON.stringify(game().teams.map((t) => t.order));
    await step(PRETEND_TEACHER, { action: 'huteams', room });
    expect(JSON.stringify(game().teams.map((t) => t.order))).toBe(before);
    await step(PRETEND_TEACHER, { action: 'start', room });
    expect(pc.db.rooms.get(room)!.session.lengthMin).toBe(2);

    const tm = game().teams.findIndex((t) => t.order.length === 4);
    const [first, second, third, fourth] = game().teams[tm].order;
    const device = first;
    expect(game().teams[tm].holder).toBe(first);
    // Only the team's device plays for the team.
    expect((await step(second, { action: 'ask', room, team: tm, as: first })).status).toBe(403);
    let r = await step(device, { action: 'ask', room, team: tm, as: first });
    let kid = r.body.kid as HeadsUpKid;
    expect([r.status, kid.holding, kid.passTo?.id]).toEqual([200, true, second]);
    // The card is the answer to the holder's own question, sent only to the team's device.
    const q1 = pc.db.questions.get(`${room}:${first}`)!.find((q) => q.slot === game().teams[tm].card!.slot) ?? null;
    if (q1) expect(kid.card!.number).toBe(markQuestion(q1.question)!.answer);
    expect(kid.card!.clues.length).toBeGreaterThan(0);
    const pub = (await step(pc.ids[9 - 1], { action: 'look', room })).body.view as RoomView;
    expect(JSON.stringify(pub.game)).not.toContain('"clues"');

    // Got it: a point, and that's the turn: a 10 s hand-over to the next holder. An old card's tap is refused.
    await clock.run(clock.now() + 2000);
    const card1 = kid.card!.n;
    r = await step(device, { action: 'play', room, team: tm, do: 'got', as: first, card: card1 });
    expect([r.status, game().teams[tm].score, game().teams[tm].holder, game().teams[tm].last]).toEqual([200, 1, null, { id: first, got: true }]);
    expect((r.body.view as RoomView & { game: HeadsUpPublic }).game.teams[tm]).toMatchObject({ holding: false, holder: { id: second } });
    expect((await step(device, { action: 'play', room, team: tm, do: 'got', as: first, card: card1 })).status).toBe(409);
    // Not before the 10 s are up; then the next holder's number comes up by itself.
    await step(device, { action: 'ask', room, team: tm, as: second });
    expect(game().teams[tm].holder).toBe(null);
    await clock.run(clock.now() + SWAP_MS);
    r = await step(device, { action: 'ask', room, team: tm, as: second });
    kid = r.body.kid as HeadsUpKid;
    expect([game().teams[tm].holder, kid.holding, !!kid.card]).toEqual([second, true, true]);
    // Pass: no point, still the end of the turn. "Not here?" during the hand-over skips to the one after.
    await clock.run(clock.now() + 1000);
    await step(device, { action: 'play', room, team: tm, do: 'pass', as: second, card: kid.card!.n });
    expect([game().teams[tm].score, game().mine[second].passes, game().teams[tm].order[game().teams[tm].at]]).toEqual([1, 1, third]);
    expect((await step(device, { action: 'play', room, team: tm, do: 'skip', as: third })).status).toBe(200);
    expect(game().teams[tm].order[game().teams[tm].at]).toBe(fourth);

    // A late joiner goes on the smallest team, last in its turn order (after everyone else has had a go).
    const late = pc.ids[9];
    await step(late, { action: 'join', room });
    const order = game().teams[tm].order;
    expect([order.length, order.indexOf(late) === game().teams[tm].at - 1]).toEqual([5, true]);

    // Time up (2 min): the game ends; points for holders, the bonus for the team with most numbers.
    await clock.run(clock.now() + 2 * 60_000);
    await step(PRETEND_TEACHER, { action: 'view', room });
    expect(pc.db.rooms.get(room)!.session.state).toBe('over');
    const rewards = rewardsOf(pc.db.rooms.get(room)!.session);
    const of = (id: string) => rewards.players.find((p) => p.player === id)!;
    expect(of(first).extra).toMatchObject({ headsup_got: 1 });
    expect(of(first).points).toBeGreaterThanOrEqual(3);
  });
});
