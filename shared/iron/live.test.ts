import { expect, it } from 'vitest';
import { seeded } from '../seededRandom';
import { botInput, makeBrain } from './bot';
import { MAX_RACE_STEPS } from './config';
import { decodeInput, encodeLog, inputCode, makeRecorder } from './inputs';
import { WEAPONS, type Arm } from './items';
import {
  carOfRacer, liveArms, liveRace, LOAD_KINDS, makeLive, parseLiveFinish, replayLive, rollsFit, softPush,
  type Load, type LiveArm, type LiveHit, type LivePush, type LiveRoll,
} from './live';
import { step } from './physics';
import { newRace, quickRace, type RaceSetup } from './race';
import { NO_HOMING_STEPS } from './config';
import { ARENA_ROW, crateRandom, oddsFor, oddsTable, pick, rollFor, weaponIndex } from './items';
import { memoryServices } from './memoryServices';
import { markQuestion } from '../maths/serverQuestions';
import { makeHandler } from '../../supabase/functions/iron/handler';
import { LiveSession } from '../../src/games/iron/liveSession';
import { IronRoom } from './room';
import { lookOfWorn } from './garage';

/**
 * Drives a whole live race as the host's device would (every car decided here: the racer at `me` and 7 computer cars that
 * fire real weapons at it), recording what the racer's device records: keys, soft pushes, hits from other cars, weapon
 * rolls and crate loads.
 */
function drive(setup: RaceSetup, loads: Load[], seed = setup.seed) {
  const me = carOfRacer(setup, 0);
  const race = newRace({ ...setup, cars: setup.cars.map((c, k) => (k === me ? { carId: c.carId, racer: 0 } : { ...c, bot: c.bot ?? 0.97 })) });
  const w = race.world;
  const live = makeLive(race, w.cars.map(() => true), me);
  const pilot = makeBrain(seeded(seed + 1), 0.98, 'hard');
  const rec = makeRecorder();
  const pushes: LivePush[] = [];
  const hits: LiveHit[] = [];
  const rolls: LiveRoll[] = [];
  const arms: LiveArm[] = [];
  live.onEffect = (car, s, e) => car === me && hits.push([s, ...e] as LiveHit);
  live.onRoll = (car, crate, item, count) => car === me && rolls.push([crate, item, count]);
  while (w.step < MAX_RACE_STEPS && w.cars[me].finished < 0) {
    const p = softPush(w, me);
    if (p) {
      w.cars[me].px += p[0];
      w.cars[me].pz += p[1];
      pushes.push([w.step, p[0], p[1]]);
    }
    const code = inputCode(botInput(w, me, pilot));
    rec.record(w.step, code);
    const inputs = w.cars.map((_, k) => (k === me ? decodeInput(code) : botInput(w, k, race.brains[k]!)));
    for (const e of step(w, inputs)) {
      if (e.kind === 'ask' && e.car === me) {
        const crate = e.power ?? 0;
        const load = loads[crate] ?? 0;
        arms.push([crate, w.step, load]);
        (w.arms[me] ??= []).push({ step: w.step, kind: LOAD_KINDS[load] });
      }
    }
  }
  return { setup, me, finished: w.cars[me].finished, inputs: encodeLog(rec.log), pushes, hits, rolls, arms };
}

it('weapons by place; live races: open, join, pit crew, an exact replay of one racer alone, the finish check, a class-sized room', async () => {
  // ---- Weapons: dealt by place from the seed (folded in from items.test.ts) ----
  expect(WEAPONS).toHaveLength(10);
  const turbo = weaponIndex('turbo');
  const drone = weaponIndex('drone');
  const missile = weaponIndex('missile');
  for (const size of [1, 2, 4, 8]) {
    const table = oddsTable(size);
    expect(table).toHaveLength(size);
    for (const row of table) {
      expect(row).toHaveLength(10);
      expect(row.every((n) => n >= 0) && row.some((n) => n > 0)).toBe(true);
    }
    if (size > 1) {
      // 1st place: never Turbo or Drone; last place gets more of the big catch-up weapons than 1st.
      expect([table[0][turbo], table[0][drone]]).toEqual([0, 0]);
      expect(table[size - 1][turbo] + table[size - 1][drone]).toBeGreaterThan(0);
    }
    for (let place = 1; place <= size; place++) {
      const early = oddsFor(size, place, NO_HOMING_STEPS - 1);
      expect([early[missile], early[drone]], `${size}/${place}`).toEqual([0, 0]);
    }
  }
  // The arena has its own odds.
  expect(oddsFor(8, 1, 9999, true)).toEqual([...ARENA_ROW]);
  expect(ARENA_ROW).not.toEqual(oddsTable(8)[0]);
  // pick: only weapons with weight, spread by r.
  expect(pick([0, 0, 5, 0], 0.99)).toBe(2);
  expect(pick([1, 1], 0.2)).toBe(0);
  expect(pick([1, 1], 0.8)).toBe(1);
  // Rolls come from seed + car + crate number only, so the server's replay deals the same weapons.
  expect(crateRandom(42, 3, 5)).toBe(crateRandom(42, 3, 5));
  expect(crateRandom(42, 3, 5)).not.toBe(crateRandom(42, 3, 6));
  const fresh = () => {
    const w = newRace(quickRace('inferno', 99)).world;
    w.step = 2000;
    return w;
  };
  const w = fresh();
  expect(rollFor(w, 4, 'right')).toEqual(rollFor(fresh(), 4, 'right'));
  // Wrong: one Oil Slick. Quick right: three of a triple weapon. Plain: one.
  expect(rollFor(w, 4, 'wrong')).toEqual({ item: weaponIndex('oil'), count: 1 });
  let triples = 0;
  for (let n = 0; n < 40; n++) {
    w.cars[4].crates = n;
    const t = rollFor(w, 4, 'triple');
    expect(t.count).toBe(WEAPONS[t.item].triple ? 3 : 1);
    if (t.count === 3) triples++;
    expect(rollFor(w, 4, 'plain').count).toBe(1);
  }
  expect(triples).toBeGreaterThan(0);

  // ---- Live: the server replays one racer alone exactly (pushes, hits, loads) and refuses the impossible ----
  const loads: (0 | 1 | 2)[] = [2, 1, 0, 1, 2];
  for (const [track, seed] of [['docks', 777]] as const) {
    const run = drive(liveRace([{ racer: 0, carId: 'bigstomp' }, { racer: 1, carId: 'mudlark' }], seed, track), loads);
    expect(run.finished).toBeGreaterThan(0);
    // The computer cars bumped and hit the racer, and its crates gave weapons.
    expect(run.pushes.length).toBeGreaterThan(0);
    expect(run.hits.length).toBeGreaterThan(0);
    expect(run.rolls.length).toBeGreaterThan(2);
    const body = { id: 1, steps: run.finished, inputs: run.inputs, arms: run.arms, pushes: run.pushes, hits: run.hits, rolls: run.rolls };
    const report = parseLiveFinish(JSON.parse(JSON.stringify(body)))!;
    expect(report).not.toBeNull();
    expect(rollsFit(report.arms, report.rolls)).toBe(true);
    const arms = liveArms(report.arms, loads) as Arm[];
    const again = replayLive(run.setup, run.me, report.log, arms, report.pushes, report.hits, report.rolls);
    expect(again.finished).toBe(run.finished);

    // Impossible: a load better than the answers, a better weapon than the load, a push too hard, or no hits (faster).
    expect(liveArms(report.arms, [0, 0, 0, 0, 0])).toBeNull();
    const oil = WEAPONS.findIndex((wp) => wp.id === 'oil');
    const wrongIdx = report.arms.findIndex((a) => a[2] === 0);
    expect(rollsFit(report.arms, report.rolls.map((r) => (r[0] === wrongIdx ? [r[0], (oil + 1) % WEAPONS.length, 1] : r)))).toBe(wrongIdx < 0 || !report.rolls.some((r) => r[0] === wrongIdx));
    expect(parseLiveFinish({ ...body, pushes: [[10, 5, 0]] })).toBeNull();
    expect(parseLiveFinish({ ...body, rolls: [[0, WEAPONS.findIndex((wp) => wp.id === 'hook'), 1]] })).toBeNull();
    const noHits = replayLive(run.setup, run.me, report.log, arms, report.pushes, [], report.rolls);
    expect(noHits.finished).not.toBe(run.finished);
  }

  // ---- The server: open, join by code, the pit crew, start, and the finish check (on the pretend database) ----
  const db = memoryServices();
  const handler = makeHandler(db);
  const post = (who: string, body: object) =>
    handler(new Request('http://test/iron', { method: 'POST', headers: { Authorization: `Bearer pupil:${who}` }, body: JSON.stringify(body) }))
      .then(async (r) => ({ status: r.status, body: (await r.json()) as Record<string, unknown> }));
  const opened = await post('ana', { action: 'live-open', car: 'bigstomp', track: 'foundry' });
  expect(opened.status, JSON.stringify(opened.body)).toBe(200);
  expect((opened.body.questions as unknown[]).length).toBe(5);
  expect(String((opened.body.room as { url: string }).url)).toContain('pretend');
  // Ben's Mudlark wears Lava Red: the room's ticket carries it so the others see it (looks only).
  await post('ben', { action: 'load' });
  db.progress.ben.garage = { owned: ['paint-lava'], wear: { mudlark: { paint: 'paint-lava' } } };
  const joined = await post('ben', { action: 'live-join', code: opened.body.code, car: 'mudlark' });
  expect(joined.body.racer).toBe(1);
  const benTicket = JSON.parse((joined.body.room as { ticket: string }).ticket) as { w: string[] };
  expect(benTicket.w).toEqual(['paint-lava']);
  const lobby = new IronRoom();
  const hello = JSON.parse(lobby.join(1, 'mudlark', 'Ben', 0, false, [...benTicket.w, 7, 'x'.repeat(40)])[0]) as { l: unknown[][] };
  expect(hello.l[0][5]).toEqual(['paint-lava']);
  expect(lookOfWorn(hello.l[0][5])?.paint).toEqual(['#d6261c', '#ffb000']);
  expect([lookOfWorn('junk'), lookOfWorn(['nope'])?.paint]).toEqual([undefined, undefined]);
  expect((await post('cat', { action: 'live-join', code: '0000', car: 'mudlark' })).status).toBe(404);
  const seed = opened.body.seed as number;
  // Ana's pit crew: 3 right, 1 wrong, 1 not answered (a skip: oily tyres).
  const answer = (slot: number) => markQuestion(db.races[`ana:${seed}`].questions[slot])!.answer;
  const pit: Load[] = [];
  for (let slot = 0; slot < 4; slot++) {
    const r = await post('ana', { action: 'answer', seed, slot, answer: slot === 3 ? answer(slot) + 1 : answer(slot), ms: slot === 0 ? 800 : 60_000 });
    pit.push(r.body.right ? (r.body.quick ? 2 : 1) : 0);
  }
  expect(pit).toEqual([2, 1, 1, 0]);
  const started = await post('ben', { action: 'live-start', id: opened.body.id });
  expect(started.status).toBe(200);
  expect((await post('ben', { action: 'live-join', code: opened.body.code, car: 'mudlark' })).body.started).toBe(true);
  expect((await post('cat', { action: 'live-join', code: opened.body.code, car: 'mudlark' })).status).toBe(409);
  const run = drive(started.body.setup as RaceSetup, [...pit, 3]);
  const finish = { action: 'live-finish', id: opened.body.id, steps: run.finished, inputs: run.inputs, arms: run.arms, pushes: run.pushes, hits: run.hits, rolls: run.rolls };
  // Impossible: a finish the replay doesn't reach, or a load better than the answers.
  expect((await post('ana', { ...finish, steps: run.finished - 30 })).status).toBe(400);
  expect((await post('ana', { ...finish, arms: run.arms.map((a) => [a[0], a[1], 2]) })).status).toBe(400);
  // A skipped pit question can't be claimed as an oil slick, and gives no weapon.
  expect((await post('ana', { ...finish, arms: run.arms.map((a) => (a[0] === 4 ? [a[0], a[1], 0] : a)) })).status).toBe(400);
  expect(rollsFit([[0, 10, 3]], [[0, 0, 1]])).toBe(false);
  expect(liveArms([[0, 10, 3]], [3])).toEqual([{ step: 10, kind: 'skip' }]);
  // Skipping bites: the same driver with every question skipped (spins, oily tyres) finishes well behind.
  const setupNow = started.body.setup as RaceSetup;
  expect(drive(setupNow, [3, 3, 3, 3, 3]).finished - drive(setupNow, [1, 1, 1, 1, 1]).finished).toBeGreaterThan(5 * 30);
  const saved = await post('ana', finish);
  expect(saved.status, JSON.stringify(saved.body)).toBe(200);
  expect(saved.body).toMatchObject({ result: 'saved', place: 1, racers: 2, coins: 18 });
  expect((await post('ana', finish)).body.result).toBe('duplicate');
  // The 41st live race at once is turned away.
  const full = makeHandler(memoryServices({ liveOpen: 40 }));
  const turned = await full(new Request('http://test/iron', { method: 'POST', headers: { Authorization: 'Bearer pupil:dan' }, body: JSON.stringify({ action: 'live-open', car: 'inferno' }) }));
  expect(turned.status).toBe(409);

  // ---- A class of 28 in 7 races sends about 14 counted requests a second, and a quiet racer is taken over ----
  const races = 7;
  let counted = 0;
  let seconds = 0;
  for (let r = 0; r < races; r++) {
    const room = new IronRoom();
    const people = [0, 1, 2, 3].map((n) => ({ racer: n, carId: ['inferno', 'bigstomp', 'mudlark', 'chromedome'][n] }));
    let now = 1_000_000;
    const devices: InstanceType<typeof LiveSession>[] = [];
    const inbox: Record<number, Record<string, unknown>[]> = { 0: [], 1: [], 2: [], 3: [] };
    for (const p of people) room.join(p.racer, p.carId, `R${p.racer}`, now);
    const setup = liveRace(people, 900 + r, 'scrapyard');
    room.message(0, JSON.stringify({ go: setup }), now);
    // Racer 3 goes quiet 10 s into the race in the first race (no more messages).
    const quietAt = r === 0 ? 10_000 : Infinity;
    for (const p of people) devices[p.racer] = new LiveSession(setup, p.racer, p.racer === 0, [1, 1, 1, 1, 1], (m) => p.racer === 3 && now - start >= quietAt ? undefined : room.message(p.racer, m, now));
    const pilots = devices.map((_, n) => makeBrain(seeded(50 + n), 0.95));
    const start = now + 2500;
    const raceMs = 70_000;
    for (let t = 0; now < start + raceMs; t++) {
      now += 1000 / 30;
      for (const d of devices) {
        for (const m of inbox[d.racer].splice(0)) d.hear(m);
        if (now >= start) d.stepOnce(inputCode(botInput(d.world, d.you, pilots[d.racer])));
        d.flush(now);
      }
      if (t % 3 === 0) {
        const msg = room.tick(now);
        if (msg) for (const d of devices) inbox[d.racer].push(JSON.parse(msg));
      }
    }
    counted += room.counted.in;
    seconds = raceMs / 1000;
    if (r === 0) {
      // Racer 3 was taken over: the host drives that car now, and it kept racing.
      expect(room.taken.has(devices[3].you)).toBe(true);
      expect(devices[0].drives(devices[3].you)).toBe(true);
      expect(devices[0].world.cars[devices[3].you].lap).toBeGreaterThan(0);
      // Every device's view of another car stays close to where that car's own device has it.
      const k = devices[1].you;
      const gap = Math.hypot(devices[0].world.cars[k].x - devices[1].world.cars[k].x, devices[0].world.cars[k].z - devices[1].world.cars[k].z);
      expect(gap).toBeLessThan(12);
    }
  }
  // Cloudflare counts 20 incoming WebSocket messages as one request.
  const perSecond = counted / seconds / 20;
  console.log(`iron live: ${counted} messages in from 28 devices in ${seconds} s = ${(counted / seconds).toFixed(0)} a second = ${perSecond.toFixed(1)} counted requests a second`);
  expect(perSecond).toBeLessThanOrEqual(14.5);

  // ---- Stage 7b, arena games live: the room keeps the score from each device's claims, every device's scoreboard ends
  // the same as the room's, and the room settles the order; the server pays out on that order only ----
  for (const mode of ['derby', 'ffa', 'flag'] as const) {
    const room = new IronRoom();
    const people = [0, 1, 2, 3].map((n) => ({ racer: n, carId: ['inferno', 'bigstomp', 'mudlark', 'chromedome'][n] }));
    let now = 5_000_000;
    const inbox: Record<number, Record<string, unknown>[]> = { 0: [], 1: [], 2: [], 3: [] };
    for (const p of people) room.join(p.racer, p.carId, `R${p.racer}`, now);
    const setup = liveRace(people, 4242, 'docks', mode);
    expect(setup.mode).toBe(mode);
    room.message(0, JSON.stringify({ go: setup }), now);
    const devices = people.map((p) => new LiveSession(setup, p.racer, p.racer === 0, [2, 2, 1, 1, 1], (m) => void room.message(p.racer, m, now)));
    const pilots = devices.map((_, n) => makeBrain(seeded(70 + n), 0.95));
    const start = now + 2500;
    // A 70-second game (not 3 minutes): enough for every kind of claim, and light on CPU beside the timed replay test.
    const ends = devices[0].world.arena!.ends - 110 * 30;
    room.arena!.ends = ends;
    for (const d of devices) d.world.arena!.ends = ends;
    for (let t = 0; !room.final && t < 30 * 200; t++) {
      now += 1000 / 30;
      for (const d of devices) {
        for (const m of inbox[d.racer].splice(0)) d.hear(m);
        if (now >= start && d.world.step < d.world.arena!.ends + 1) d.stepOnce(inputCode(botInput(d.world, d.you, pilots[d.racer])));
        d.flush(now);
      }
      if (t % 3 === 0) {
        const msg = room.tick(now);
        if (msg) for (const d of devices) inbox[d.racer].push(JSON.parse(msg));
      }
    }
    for (const d of devices) for (const m of inbox[d.racer].splice(0)) d.hear(m);
    const A = room.arena!;
    expect(room.final, mode).not.toBeNull();
    expect(mode === 'flag' ? A.score[0] + A.score[1] : A.pts.reduce((x, y) => x + Math.abs(y), 0), mode).toBeGreaterThan(0);
    for (const d of devices) {
      const D = d.world.arena!;
      expect([D.lives, D.pts, D.caps, D.score, D.outAt], `${mode} racer ${d.racer}`).toEqual([A.lives, A.pts, A.caps, A.score, A.outAt]);
    }
    // A claim for a car the sender doesn't drive, or after the order is settled, doesn't count.
    const before = JSON.stringify(A);
    room.message(1, JSON.stringify({ x: [[devices[2].you, 0, devices[1].you, 100]] }), now);
    expect(JSON.stringify(room.arena)).toBe(before);
  }
  // The server: an arena game's place comes only from the room's order (signed by the Worker; the preview's is "pretend:").
  const arenaOpen = await post('ana', { action: 'live-open', car: 'bigstomp', track: 'docks' });
  await post('ben', { action: 'live-join', code: arenaOpen.body.code, car: 'mudlark' });
  expect((await post('ana', { action: 'live-start', id: arenaOpen.body.id, mode: 'joust' })).status).toBe(400);
  const arenaStart = await post('ana', { action: 'live-start', id: arenaOpen.body.id, mode: 'ffa' });
  const arenaSetup = arenaStart.body.setup as RaceSetup;
  expect(arenaSetup.mode).toBe('ffa');
  const played = drive(arenaSetup, [3, 3, 3, 3, 3]);
  const ben = carOfRacer(arenaSetup, 1);
  const order = [ben, played.me, ...arenaSetup.cars.map((_, k) => k).filter((k) => k !== ben && k !== played.me)];
  const arenaFinish = { action: 'live-finish', id: arenaOpen.body.id, steps: played.finished, inputs: played.inputs, arms: played.arms, pushes: played.pushes, hits: played.hits, rolls: played.rolls };
  expect((await post('ana', arenaFinish)).status).toBe(400);
  expect((await post('ana', { ...arenaFinish, fin: 'pretend:[0,1]' })).status).toBe(400);
  const arenaSaved = await post('ana', { ...arenaFinish, fin: `pretend:${JSON.stringify(order)}` });
  expect(arenaSaved.body, JSON.stringify(arenaSaved.body)).toMatchObject({ result: 'saved', place: 2, racers: 2, coins: 15 });
});
