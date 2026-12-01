import { expect, it } from 'vitest';
import { botInput } from './bot';
import { CARS, COUNTDOWN_STEPS, NITRO_ADD, SLIDE_BOOSTS, SLIP_CHARGE_STEPS, TOW_STEPS, carById } from './config';
import { NEUTRAL_INPUT, decodeInput, decodeLog, encodeLog, inputCode, makeRecorder, type Input } from './inputs';
import { boostNow, newCar, step, topSpeed, type RaceEvent, type World } from './physics';
import { freshItems } from './items';
import { newRace } from './race';
import { inputsFor, replayRace } from './replay';
import { buildTrack, type TrackDef } from './track';

/** A long rounded rectangle with dead straight sides (x 100 to 400), and a pit to fall into on the back straight. */
const OVAL: TrackDef = {
  id: 'oval', name: 'Oval', width: 12,
  points: [[0, 0], [100, 0], [200, 0], [300, 0], [400, 0], [500, 0], [570, 100], [500, 200], [400, 200], [300, 200], [200, 200], [100, 200], [0, 200], [-70, 100]],
  jumps: [{ cp: 11, at: -20, rise: 1, height: 0.1, gap: 30 }],
};
const T = buildTrack(OVAL);
const go: Input = { ...NEUTRAL_INPUT, throttle: 1 };

/** A world with the given cars side by side (d m right of centre) at sample `at`. */
function world(cars: { id: string; at?: number; d?: number }[]): World {
  // From control point 1, the long straight, already rolling (no launch boost).
  const list = cars.map((c) => ({ ...newCar(c.id, T, T.cpIndex[1] + (c.at ?? 0), c.d ?? 0), launched: true }));
  return { track: T, step: COUNTDOWN_STEPS, laps: 3, cars: list, cans: [], ...freshItems(T) };
}
function run(w: World, n: number, input: (k: number, i: number) => Input) {
  const events: RaceEvent[] = [];
  for (let i = 0; i < n; i++) events.push(...step(w, w.cars.map((_, k) => input(k, i))));
  return events;
}

it('drives like a heavy kart racer and replays a 3-minute 8-car race in well under 300 ms, exactly as driven', () => {
  // Classes: heavy is fastest flat out, sprint turns tightest.
  const top = world([{ id: 'mudlark', d: -6 }, { id: 'inferno' }, { id: 'bigstomp', d: 6 }]);
  run(top, 30 * 9, () => go);
  const [sprint, muscle, heavy] = top.cars;
  expect(heavy.speed).toBeGreaterThan(muscle.speed);
  expect(muscle.speed).toBeGreaterThan(sprint.speed);
  expect(heavy.speed).toBeCloseTo(topSpeed(heavy), 0);
  const turns = world([{ id: 'mudlark' }, { id: 'bigstomp', at: 60 }]);
  turns.cars.forEach((c) => (c.speed = 15));
  const h0 = turns.cars.map((c) => c.heading);
  run(turns, 15, () => ({ ...NEUTRAL_INPUT, throttle: 1, steer: 1 }));
  expect(turns.cars[0].heading - h0[0]).toBeGreaterThan((turns.cars[1].heading - h0[1]) * 1.2);

  // Launch: throttle right on GO is a big boost, a bit late a small one, held through the countdown a stall.
  const kinds = (events: RaceEvent[]) => events.map((e) => e.kind);
  const start = (at: number) => {
    const w = { ...world([{ id: 'mudlark' }]), step: COUNTDOWN_STEPS - 20 };
    w.cars[0].launched = false;
    return kinds(run(w, 40, (_, i) => (i >= at ? go : NEUTRAL_INPUT)));
  };
  expect(start(20)).toContain('launch-big');
  expect(start(32)).toContain('launch-small');
  expect(start(0)).toContain('stall');
  expect(start(38)).not.toContain('launch-small');

  // Powerslide: over 1 s = blue (+4.5 m/s), over 3 s = orange (+6.5 m/s); too slow = no slide.
  const slide = (steps: number) => {
    // The test holds the car straight down the road (a real slide would circle into the wall).
    const w = world([{ id: 'inferno' }]);
    w.cars[0].speed = 18;
    const ev = run(w, steps + 1, (_, i) => {
      w.cars[0].heading = 0;
      return { ...go, steer: 1, slide: i < steps };
    });
    return { ev: kinds(ev), boost: boostNow(w.cars[0]) };
  };
  expect(slide(20).ev).not.toContain('boost-blue');
  expect(slide(40)).toMatchObject({ boost: SLIDE_BOOSTS[0].add });
  expect(slide(40).ev).toContain('boost-blue');
  expect(slide(95)).toMatchObject({ boost: SLIDE_BOOSTS[1].add });

  // Slipstream: 2.5 s in the box behind a car charges it; pulling out fires the boost.
  const draft = world([{ id: 'bigstomp', at: 4 }, { id: 'mudlark', at: 0 }]);
  draft.cars.forEach((c) => (c.speed = 18));
  const drafted = kinds(run(draft, SLIP_CHARGE_STEPS + 2, () => ({ ...NEUTRAL_INPUT, throttle: 0 })));
  expect(drafted).toContain('slip-ready');
  expect(kinds(run(draft, 40, (k) => (k === 1 ? { ...go, steer: 1 } : NEUTRAL_INPUT)))).toContain('slip-boost');

  // Nitro: burning it adds 5 m/s to the cap and uses the tank up.
  const nitro = world([{ id: 'inferno' }]);
  nitro.cars[0].nitro = 3;
  run(nitro, 5, () => ({ ...go, nitro: true }));
  expect(boostNow(nitro.cars[0])).toBe(NITRO_ADD);
  expect(nitro.cars[0].nitro).toBeLessThan(3);

  // Bumps: a monster truck ramming a parked hatch shoves it much harder than the hatch ramming the truck.
  const ram = (rammer: string, parked: string) => {
    const w = world([{ id: rammer }, { id: parked, at: 3 }]);
    w.cars[0].speed = 10;
    const ev = run(w, 20, () => NEUTRAL_INPUT);
    expect(kinds(ev)).toContain('bump');
    return w.cars[1].speed;
  };
  expect(ram('bigstomp', 'mudlark')).toBeGreaterThan(ram('mudlark', 'bigstomp') * 1.5);

  // The tow crane: drive into a pit too wide to jump, get lifted out after 1.2 s, back on the road before it.
  const pit = world([{ id: 'roadtitan', at: T.cpIndex[11] - 85 - T.cpIndex[1] }]);
  pit.cars[0].speed = 6;
  const towed = run(pit, 320, () => go);
  expect(kinds(towed)).toEqual(expect.arrayContaining(['tow', 'towed']));
  const lift = towed.findIndex((e) => e.kind === 'tow');
  const back = towed.findIndex((e) => e.kind === 'towed');
  expect(back).toBeGreaterThan(lift);
  // Put back on the road before the ramp (the back straight runs towards smaller x; the pit starts near x = 120).
  expect(towed[back].x).toBeGreaterThan(120);
  expect(TOW_STEPS).toBe(36);

  // Inputs pack into one small code each and logs survive the trip to the server.
  for (let code = 0; code <= 71; code++) expect(inputCode(decodeInput(code))).toBe(code);
  expect(decodeLog(encodeLog([[0, 4], [90, 7], [95, 16]]))).toEqual([[0, 4], [90, 7], [95, 16]]);
  expect(decodeLog('5.4,5.7')).toBeNull();
  expect(decodeLog('5.99')).toBeNull();
  expect(carById('nope').id).toBe(CARS[0].id);

  // The server's replay: a 3-minute 8-car race in well under 300 ms, exactly as it was driven.
  {
    // Drive a race "live": car 3 is a person (here a computer driver at the keys), recorded step by step.
    const setup = { track: 'testyard', laps: 4, seed: 2026, cars: CARS.slice(0, 8).map((c, k) => ({ carId: c.id, bot: k === 3 ? undefined : 0.85 + k * 0.015 })) };
    const live = newRace(setup);
    const driver = newRace({ ...setup, cars: setup.cars.map((c) => ({ ...c, bot: c.bot ?? 0.93 })) }).brains[3];
    const recorder = makeRecorder();
    const w = live.world;
    while (w.cars[3].finished < 0 && w.step < 30 * 300) {
      const inputs = inputsFor(live, []);
      const code = inputCode(botInput(w, 3, driver!));
      recorder.record(w.step, code);
      inputs[3] = decodeInput(code);
      step(w, inputs);
    }
    expect(w.cars[3].finished).toBeGreaterThan(30 * 120);

    // The server's replay from the seed and the log alone: same finish, same places.
    const log = decodeLog(encodeLog(recorder.log));
    expect(log).not.toBeNull();
    const logs = setup.cars.map((_, k) => (k === 3 ? log : null));
    replayRace(setup, logs, { allCars: true });
    const t0 = performance.now();
    const again = replayRace(setup, logs, { allCars: true });
    const ms = performance.now() - t0;
    expect(again.cars[3].finished).toBe(w.cars[3].finished);
    expect(again.steps / 30).toBeGreaterThan(170);
    expect(again.cars.every((c) => c.finished > 0)).toBe(true);
    expect(again).toEqual(replayRace(setup, logs, { allCars: true }));
    console.log(`Iron Thunder replay: ${(again.steps / 30).toFixed(0)} s race, 8 cars, ${ms.toFixed(0)} ms`);
    expect(ms).toBeLessThan(300);
  }
});
