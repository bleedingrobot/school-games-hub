import { describe, expect, it } from 'vitest';
import { markQuestion } from '../maths/serverQuestions';
import { rewardsOf } from './rewards';
import { classLiveStationStep, classLiveStep, type RoomView } from './server';
import { stationCode } from './jail';
import { PRETEND_CLASS, PRETEND_TEACHER, pretendClass, pretendClock } from './pretendClass';
import { addHunter, compassWay, HUNT_POSTERS, makeHuntTeams, makeRoutes, newHunt, openChest, posterOfCode, qrText, scanHunt, squareAt, type HuntGame } from './hunt';
import type { HuntKid, HuntPublic } from './huntServer';

describe('Code Hunt', () => {
  it('server: posters, fair routes, Make teams, solve then find the square, wrong poster, finish, points; compass clues; chest code; start with my class', async () => {
    // Every poster sits in the square it says, no two in one square, and its QR text reads back to it.
    expect(HUNT_POSTERS.map((p) => squareAt(p.x, p.y))).toEqual(HUNT_POSTERS.map((p) => p.square));
    expect(new Set(HUNT_POSTERS.map((p) => p.square)).size).toBe(HUNT_POSTERS.length);
    expect(HUNT_POSTERS.map((p, i) => posterOfCode(qrText(p)) === i && posterOfCode(` ${p.code.toLowerCase()} `) === i).every(Boolean)).toBe(true);
    expect(posterOfCode('HELLO')).toBe(-1);
    // Routes: different posters for each team, and never two teams heading to the same poster on one leg.
    let seed = 7;
    const random = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (const [teams, stops] of [[8, 10], [5, 6], [2, 4]]) {
      const routes = makeRoutes(teams, 10, stops, random);
      expect(routes.every((r) => r.length === stops && new Set(r).size === stops)).toBe(true);
      for (let leg = 0; leg < stops; leg++) expect(new Set(routes.map((r) => r[leg])).size).toBe(teams);
    }

    const clock = pretendClock();
    const pc = pretendClass({ size: 9, seed: 5, clock, later: clock.later });
    const step = (who: string, body: Record<string, unknown>) => classLiveStep(pc.services, who, body);
    const room = (await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'hunt', stops: 4, length: 15 })).body.room as number;
    const game = () => pc.db.rooms.get(room)!.session.game as HuntGame;
    for (const id of pc.ids.slice(0, 8)) await step(id, { action: 'join', room });
    expect((await step(PRETEND_TEACHER, { action: 'start', room })).status).toBe(409);
    expect((await step(PRETEND_TEACHER, { action: 'huteams', room })).status).toBe(200);
    expect(game().teams.map((t) => t.order.length)).toEqual([4, 4]);
    await step(PRETEND_TEACHER, { action: 'start', room });
    expect(pc.db.rooms.get(room)!.session.lengthMin).toBe(15);

    const t0 = game().teams[0];
    const device = t0.device!;
    // Only the team's device plays; it gets the solver's own question, never the square yet.
    expect((await step(t0.order[1], { action: 'ask', room, team: 0 })).status).toBe(403);
    let r = await step(device, { action: 'ask', room, team: 0 });
    let kid = r.body.kid as HuntKid;
    expect([r.status, kid.phase, kid.square, kid.solver?.id]).toEqual([200, 'solve', null, t0.order[0]]);
    const pub = (await step(t0.order[2], { action: 'look', room })).body.view as RoomView & { game: HuntPublic };
    expect(JSON.stringify(pub.game)).not.toMatch(/"square"|"route"/);

    const solve = async () => {
      const q = (await step(device, { action: 'ask', room, team: 0 })).body.question as { slot: number };
      const kept = pc.db.questions.get(`${room}:${game().teams[0].order[game().teams[0].at]}`)!.find((x) => x.slot === q.slot)!;
      await clock.run(clock.now() + 1000);
      return step(device, { action: 'answer', room, team: 0, slot: q.slot, answer: markQuestion(kept.question)!.answer, ms: 3000 });
    };
    // Scanning before solving is refused; a right answer shows the square of the first poster on the route.
    expect((await step(device, { action: 'play', room, team: 0, do: 'scan', code: qrText(HUNT_POSTERS[0]) })).status).toBe(409);
    r = await solve();
    kid = r.body.kid as HuntKid;
    const target = game().teams[0].route[0];
    expect([r.body.right, kid.phase, kid.square]).toEqual([true, 'find', HUNT_POSTERS[target].square]);
    // The wrong poster says where it is; the right one moves on to the next solver.
    const other = HUNT_POSTERS.findIndex((_, i) => i !== target);
    r = await step(device, { action: 'play', room, team: 0, do: 'scan', code: HUNT_POSTERS[other].code });
    expect(r.body.scan).toEqual({ found: false, square: HUNT_POSTERS[other].square });
    r = await step(device, { action: 'play', room, team: 0, do: 'scan', code: qrText(HUNT_POSTERS[target]) });
    expect([(r.body.scan as { found: boolean }).found, game().teams[0].stop, game().teams[0].at]).toEqual([true, 1, 1]);
    // Two wrong answers: the square shows anyway (nobody gets stuck), with no point.
    for (let i = 0; i < 2; i++) {
      const q = (await step(device, { action: 'ask', room, team: 0 })).body.question as { slot: number };
      await clock.run(clock.now() + 1000);
      await step(device, { action: 'answer', room, team: 0, slot: q.slot, answer: 999_999, ms: 2000 });
    }
    expect(game().teams[0].phase).toBe('find');
    // Finish the route: first place.
    for (;;) {
      const t = game().teams[0];
      if (t.doneAt !== null) break;
      if (t.phase === 'solve') await solve();
      await step(device, { action: 'play', room, team: 0, do: 'scan', code: HUNT_POSTERS[t.route[t.stop]].code });
    }
    expect([game().finished, (await step(device, { action: 'ask', room, team: 0 })).body.kid]).toMatchObject([[0], { phase: 'done' }]);

    // Time up: over; the solvers and the winning team get points.
    await clock.run(clock.now() + 15 * 60_000);
    await step(PRETEND_TEACHER, { action: 'view', room });
    expect(pc.db.rooms.get(room)!.session.state).toBe('over');
    const rewards = rewardsOf(pc.db.rooms.get(room)!.session);
    const of = (id: string) => rewards.players.find((p) => p.player === id)!;
    expect(of(t0.order[0]).extra).toMatchObject({ hunt_found: 1, hunt_wins: 1 });
    expect(of(t0.order[0]).points).toBeGreaterThanOrEqual(5);
    expect(of(game().teams[1].order[0]).extra).toMatchObject({ hunt_found: 0, hunt_wins: 0 });

    // Compass Points: north is up (a smaller row), te reo first; mostly one way heads that way, else the in-between point.
    expect(compassWay('K9', 'K3')).toMatchObject({ head: { reo: 'Raki', en: 'north' }, legs: [{ point: { en: 'north' }, squares: 6 }] });
    expect(compassWay('K9', 'N12')).toMatchObject({ head: { reo: 'Tonga-mā-Rāwhiti' }, legs: [{ point: { reo: 'Tonga' }, squares: 3 }, { point: { reo: 'Rāwhiti' }, squares: 3 }] });
    expect(compassWay('K9', 'B8')?.head.reo).toBe('Uru');
    expect(compassWay('K9', 'K9')).toBeNull();
    // Chest Code: a digit a poster; after the last poster the team must open the chest (in order) to finish.
    const cg = newHunt(4, 'compass', true);
    for (const id of ['a', 'b', 'c']) addHunter(cg, { id, name: id });
    makeHuntTeams(cg, random);
    const ct = cg.teams[0];
    expect(ct.digits).toHaveLength(4);
    for (const p of ct.route) { ct.phase = 'find'; scanHunt(cg, 0, p, 1); }
    expect([ct.phase, ct.doneAt]).toEqual(['chest', null]);
    const code = ct.digits!.join('');
    expect(openChest(cg, 0, [...code].reverse().join('') === code ? '0000x' : [...code].reverse().join(''), 2)).toMatchObject({ ok: true, right: false });
    expect(openChest(cg, 0, code, 3)).toMatchObject({ ok: true, right: true });
    expect([ct.doneAt, cg.finished]).toEqual([3, [0]]);

    // "Start with my class": the class list loads, away pupils are left out, each team's iPad types its own code.
    const sroom = (await step(PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'hunt', stops: 4, stations: true })).body.room as number;
    const sg = () => pc.db.rooms.get(sroom)!.session.game as HuntGame;
    expect([sg().roster.length, sg().stations]).toEqual([9, { teams: [] }]);
    expect((await step(pc.ids[0], { action: 'join', room: sroom })).status).toBe(409);
    expect((await step(PRETEND_TEACHER, { action: 'jailaway', room: sroom, pupil: pc.ids[8], away: true })).status).toBe(200);
    await step(PRETEND_TEACHER, { action: 'huteams', room: sroom });
    expect(sg().teams.flatMap((t) => t.order)).not.toContain(pc.ids[8]);
    const pins = sg().stations!.teams.map((x) => x.pin);
    expect(new Set(pins).size).toBe(sg().teams.length);
    const station = (body: Record<string, unknown>) => classLiveStationStep(pc.services, body);
    expect((await station({ action: 'station', code: stationCode(sroom, pins[0] === '0000' ? '0001' : '0000') })).status).toBe(404);
    const got = await station({ action: 'station', code: stationCode(sroom, pins[1]) });
    expect([got.status, got.body.team, sg().teams[1].ready, sg().teams[0].ready]).toEqual([200, 1, true, undefined]);
    const key = got.body.key as string;
    expect((await station({ action: 'look', room: sroom, key: 'nope' })).status).toBe(403);
    await step(PRETEND_TEACHER, { action: 'start', room: sroom });
    const sq = await station({ action: 'ask', room: sroom, key, team: 0 });
    expect([sq.status, (sq.body.kid as HuntKid).team, !!sq.body.question]).toEqual([200, 1, true]);
  });
});
