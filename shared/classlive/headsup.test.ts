import { describe, expect, it } from 'vitest';
import { markQuestion } from '../maths/serverQuestions';
import { rewardsOf } from './rewards';
import { classLiveStep, type RoomView } from './server';
import { PRETEND_CLASS, PRETEND_TEACHER, pretendClass, pretendClock } from './pretendClass';
import { cluesFor, ladderClue, READY_MS, type HeadsUpGame } from './headsup';
import type { HeadsUpKid, HeadsUpPublic } from './headsupServer';

describe('Heads Up Numbers', () => {
  it('server: teams from the class list, a turn, cards from the holder\'s own question, Got it and Pass, pass-to, clues, points', async () => {
    // Clues: never the number itself; seniors get squares and "4 nines"; the ladder question reads as a clue.
    const fixed = () => 0.4;
    const senior = cluesFor(36, 'senior', fixed, 12);
    expect(senior).toContain('6 squared');
    expect(senior.some((c) => /^(four nines|nine fours|9 × 4|4 × 9|6 × 6|three twelves|12 × 3|3 × 12|two eighteens)$/.test(c) || / × /.test(c))).toBe(true);
    expect(senior.every((c) => c !== '36')).toBe(true);
    expect(senior.some((c) => /^1 (more|less) than/.test(c))).toBe(false);
    expect(cluesFor(14, 'junior', fixed, 12).some((c) => /squared|×|÷/.test(c))).toBe(false);
    expect([ladderClue({ parts: ['7', '×', '8', '=', '?'] }), ladderClue({ parts: ['?', '×', '8', '=', '56'] }), ladderClue({ parts: ['1', '+', '1'], choices: [1, 2] })]).toEqual(['7 × 8', '? × 8 = 56', null]);

    const clock = pretendClock();
    const pc = pretendClass({ size: 6, seed: 11, clock, later: clock.later });
    const [station] = pc.ids;
    const step = (who: string, body: Record<string, unknown>) => classLiveStep(pc.services, who, body);
    // A lobby game needs the name pupils call the teacher.
    expect((await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'headsup', where: 'lobby' })).status).toBe(400);
    const room = (await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'headsup', teams: 2, turn: 45, level: 'senior', length: 5 })).body.room as number;
    await step(station, { action: 'join', room });
    await step(PRETEND_TEACHER, { action: 'start', room });
    const game = () => pc.db.rooms.get(room)!.session.game as HeadsUpGame;
    expect([game().teams.map((t) => t.order.length), game().turnSec]).toEqual([[3, 3], 45]);

    const [first, second, third] = game().teams[0].order;
    // Only whoever is up next can start, on their own team.
    expect((await step(station, { action: 'play', room, team: 0, do: 'start', as: second })).status).toBe(409);
    expect((await step(station, { action: 'play', room, team: 1, do: 'start', as: first })).status).toBe(400);
    let r = await step(station, { action: 'play', room, team: 0, do: 'start', as: first });
    let kid = r.body.kid as HeadsUpKid;
    expect([r.status, kid.holding, kid.passTo?.id]).toEqual([200, true, second]);
    // The card is the answer to the holder's own question, sent only to the team's iPad.
    const kept = () => pc.db.questions.get(`${room}:${first}`)!;
    const card1 = kid.card!;
    const q1 = kept().find((q) => q.slot === game().teams[0].card!.slot) ?? null;
    if (q1) expect(card1.number).toBe(markQuestion(q1.question)!.answer);
    expect(card1.clues.length).toBeGreaterThan(0);
    const pub = (await step(pc.ids[1], { action: 'look', room })).body.view as RoomView;
    expect(JSON.stringify(pub.game)).not.toContain('"clues"');
    expect((pub.game as HeadsUpPublic).teams[0]).toMatchObject({ holding: true, holder: { id: first }, passTo: { id: second } });

    // Got it: a point, a new card; an old card's tap is refused; Pass: a new card, no point.
    await clock.run(clock.now() + READY_MS + 2000);
    r = await step(station, { action: 'play', room, team: 0, do: 'got', as: first, card: card1.n });
    kid = r.body.kid as HeadsUpKid;
    expect([r.status, game().teams[0].score, kid.card!.n]).toEqual([200, 1, card1.n + 1]);
    expect((await step(station, { action: 'play', room, team: 0, do: 'got', as: first, card: card1.n })).status).toBe(409);
    await clock.run(clock.now() + 1000);
    r = await step(station, { action: 'play', room, team: 0, do: 'pass', as: first, card: kid.card!.n });
    expect([r.status, game().teams[0].score, game().mine[first].passes]).toEqual([200, 1, 1]);
    // Clues on the big screen: the iPad gets the number only.
    expect(game().cluesOn).toBe('ipad');

    // Time up: the turn ends on the clock; the iPad says pass to the next; a late Got it is refused.
    const left = (r.body.kid as HeadsUpKid).card!.n;
    await clock.run(clock.now() + 46_000);
    expect((await step(station, { action: 'play', room, team: 0, do: 'got', as: first, card: left })).status).toBe(409);
    expect([game().teams[0].holder, game().teams[0].score, game().teams[0].last]).toEqual([null, 1, { id: first, got: 1 }]);
    // "Not here today?" skips the next holder.
    expect((await step(station, { action: 'play', room, team: 0, do: 'skip', as: second })).status).toBe(200);
    r = await step(station, { action: 'play', room, team: 0, do: 'start', as: third });
    expect([r.status, game().teams[0].holder]).toEqual([200, third]);

    // Points: holders who took a turn did the maths; the team with most numbers gets the bonus.
    await step(PRETEND_TEACHER, { action: 'end', room });
    const rewards = rewardsOf(pc.db.rooms.get(room)!.session);
    const of = (id: string) => rewards.players.find((p) => p.player === id)!;
    expect([of(first).points, of(first).extra, of(third).points > 1]).toEqual([3 + 2, { headsup_got: 1, headsup_wins: 1 }, true]);
  });
});
