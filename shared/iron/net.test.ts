import { expect, it } from 'vitest';
import { botInput, makeBrain } from './bot';
import { MAX_RACE_STEPS } from './config';
import { inputCode, makeRecorder } from './inputs';
import type { Arm } from './items';
import {
  IronRoom, LIVE_FULL, SILENCE_MS, applyPush, checkLive, checkOf, extsFrom, liveWorld, livePlaces, pushesOn, readDevice, readExts, softPush, stampPlace, type Ext, type RoomSync,
} from './net';
import { step, type RaceEvent } from './physics';
import { liveRace, newRace } from './race';
import { seeded } from '../seededRandom';

/** A live race of `people` driven by computer brains on one device that owns every car, logging what each person did. */
function drive(people: string[], seed: number) {
  const setup = liveRace(seed, 'scrapyard', people, 1);
  const race = newRace(setup);
  const w = race.world;
  const humans = people.map((_, k) => k);
  liveWorld(w, humans, []);
  const rand = seeded(seed + 1);
  const brains = race.brains.map((b) => b ?? makeBrain(rand, 0.9, 'medium'));
  const logs = humans.map(() => makeRecorder());
  const exts: Ext[][] = humans.map(() => []);
  let pushes = 0;
  while (w.step < MAX_RACE_STEPS && humans.some((k) => w.cars[k].finished < 0)) {
    const s = w.step;
    for (const k of humans) {
      const c = w.cars[k];
      // The answer to each crate comes in 2 s later (right).
      if (c.waiting >= 0 && !w.arms[k][c.crates - 1]) w.arms[k][c.crates - 1] = { step: c.waiting + 60, kind: 'right' };
      stampPlace(w, k);
      const p = c.finished < 0 ? pushesOn(w, k) : null;
      if (p) {
        applyPush(c, p);
        exts[k].push([s, 'p', p[0], p[1]]);
        pushes++;
      }
    }
    const inputs = w.cars.map((_, k) => botInput(w, k, brains[k]));
    humans.forEach((k) => logs[k].record(s, inputCode(inputs[k])));
    const before = w.scramble;
    const events = step(w, inputs);
    for (const k of humans) exts[k].push(...extsFrom(events, k, s, before, w));
  }
  return { setup, w, logs: logs.map((l) => l.log), exts, arms: humans.map((k) => w.arms[k] as Arm[]), pushes };
}

it('live races: soft bumps between real cars, a silent car taken over, the finish check refusing the impossible', () => {
  // Soft pushes: two cars overlapping get pushed apart, the lighter one more, never more than PUSH_MAX a step.
  const pair = newRace(liveRace(5, 'scrapyard', ['mudlark', 'bigstomp'], 1)).world;
  const [light, heavy] = pair.cars;
  heavy.x = light.x + 1;
  heavy.z = light.z;
  const onLight = softPush(light, heavy)!;
  const onHeavy = softPush(heavy, light)!;
  expect(onLight[0]).toBeLessThan(0);
  expect(onHeavy[0]).toBeGreaterThan(0);
  expect(Math.abs(onLight[0])).toBeGreaterThan(Math.abs(onHeavy[0]));
  expect(Math.hypot(...onLight)).toBeLessThanOrEqual(1.5);
  heavy.x = light.x + 10;
  expect(softPush(light, heavy)).toBeNull();
  // Two people never hard-bump in a live world (no bump event), they only spring apart.
  liveWorld(pair, [0, 1], []);
  heavy.x = light.x + 1.2;
  const bumps: RaceEvent[] = [];
  for (let i = 0; i < 5; i++) bumps.push(...step(pair, pair.cars.map(() => ({ steer: 0, throttle: 0, slide: false, nitro: false, fire: false }))));
  expect(bumps.filter((e) => e.kind === 'bump')).toEqual([]);

  // The room: who's in, a frame of what changed, a computer car takes over after 5 s of silence, the host hands on.
  const room = new IronRoom();
  const seats = [0, 1, 2].map((car) => ({ u: `u${car}`, car, name: `Kid ${car}`, carId: 'mudlark' }));
  const sync: RoomSync = { seats, host: 'u0', code: '1234' };
  room.sync(sync, 0);
  expect(room.hello('stranger', 0)).toBeNull();
  expect(room.hello('u1', 0)).toMatchObject({ you: { car: 1, watch: false }, r: { host: 0, code: '1234' } });
  expect(room.message('u1', '{"i":[[1,5]]}', 10)).toBe(false); // not started yet
  room.sync({ ...sync, go: { setup: liveRace(7, 'scrapyard', ['mudlark', 'mudlark', 'mudlark'], 1), startAt: 1000 } }, 100);
  expect(room.tick(150)?.go?.startAt).toBe(1000);
  expect(room.message('u1', '{"i":[[100,5]],"c":[100,1,2,0,0.5,20,1,2]}', 1100)).toBe(true);
  expect(room.message('u1', '{"i":[[101,6]]}', 1120)).toBe(false); // too soon after the last
  expect(room.message('u1', '{"f":[[5,1,0]]}', 1300)).toBe(true); // firing for someone else's car: kept, that part dropped
  expect(room.message('u2', '{"b":[[4,100,3]]}', 1300)).toBe(true); // not the host: computer car presses dropped
  expect(room.message('u2', 'not json', 1400)).toBe(false);
  expect(readDevice('{"i":[[1,99]]}')).toBeNull();
  const frame = room.tick(1400)!;
  expect(frame.m).toEqual([[1, { i: [[100, 5]], c: [100, 1, 2, 0, 0.5, 20, 1, 2] }], [1, { f: [] }], [2, {}]]);
  expect(room.tick(1500)).toBeNull(); // nothing new
  // The host (u0) never speaks: at 5 s it's taken over and car 1 hosts; u2 keeps talking.
  for (let t = 1600; t <= 1000 + SILENCE_MS + 200; t += 100) {
    room.message('u2', `{"i":[[${t / 33 | 0},5]]}`, t);
    room.message('u1', `{"i":[[${t / 33 | 0},5]]}`, t);
    room.tick(t);
  }
  expect([...room.gone]).toEqual([0]);
  expect(room.hostCar()).toBe(1);
  expect(room.hello('u0', 7000)?.you).toEqual({ car: 0, watch: true }); // back: watches
  expect(room.message('u0', '{"i":[[300,5]]}', 7000)).toBe(false);
  expect(room.message('u1', '{"b":[[0,200,3]],"n":[[1,4000]]}', 7000)).toBe(true); // the new host drives car 0 now
  expect(room.tick(7000)!.m!.at(-1)).toEqual([1, { b: [[0, 200, 3]], n: [[1, 4000]] }]);
  expect(room.result()).toEqual({ fin: { '1': 4000 }, gone: [0], started: true });
  expect(livePlaces(4, { '1': 4000, '3': 3900 })).toEqual([3, 2, 4, 1]);
  expect(LIVE_FULL).toMatch(/solo race/);

  // The finish check: each person's car replayed alone, with what the other cars did to it, finishes as driven.
  const race = drive(['inferno', 'bigstomp'], 31);
  expect(race.pushes).toBeGreaterThan(0);
  for (const k of [0, 1]) {
    const exts = readExts(JSON.parse(JSON.stringify(race.exts[k])))!;
    expect(exts).not.toBeNull();
    const real = race.w.cars[k].finished;
    const check = checkLive(race.setup, k, race.logs[k], race.arms[k], exts, real);
    expect(check.ok, `car ${k}: ${check.why} ${check.finished} vs ${real}`).toBe(true);
    expect(Math.abs(check.finished - real)).toBeLessThan(60);
  }
  // ...and refuses the impossible: a finish 10 s quicker, a car that never drove, someone else's car, endless pushes.
  const real = race.w.cars[0].finished;
  expect(checkLive(race.setup, 0, race.logs[0], race.arms[0], race.exts[0], real - 300)).toMatchObject({ ok: false, why: 'too-fast' });
  expect(checkLive(race.setup, 0, [], race.arms[0], race.exts[0], real)).toMatchObject({ ok: false, why: 'no-finish' });
  expect(checkLive(race.setup, 5, race.logs[0], race.arms[0], race.exts[0], real)).toMatchObject({ ok: false, why: 'bad-car' });
  expect(readExts(Array.from({ length: 6001 }, (_, i) => [i, 'p', 1, 0]))).toBeNull();
  expect(readExts([[50, 'p', 3, 3]])).toBeNull();
  const shove = Array.from({ length: 1400 }, (_, i): Ext => [200 + i, 'p', 0.4, 0]); // always from behind, say
  expect(checkLive(race.setup, 0, race.logs[0], race.arms[0], shove, real).ok).toBe(false);
  expect(readExts([[50, 'w', 300], [52, 'w', 300]])).toBeNull();
  expect(checkOf(race.w.cars[0], 9)[0]).toBe(9);
});
