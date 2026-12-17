// Falcon Flight's rules and server (docs/plans/falcon/CONTRACT.md). The bot flies every wave (a few seconds in all), so the
// tests prove each wave can be cleared with the starting loadout in Gentle mode and a mid loadout in normal mode, every crate
// right or wrong, and that a replay of the encoded inputs gives the same state. The server tests use memoryServices.
import { describe, expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { botDecide, botFlight, MID_LOADOUT } from './bot';
import { addFlight, addModeFlight, buyItem, emptyProgress, farIslandsOpen, modesOpen, readProgress, fitPaint, nextStep, opensTomorrow, paintsWon, waveOpen, type FlightSummary, type Progress } from './collection';
import { BELOW_Y, BOMB_BIT, CRATE_CONSOLATION, ENDLESS, ENEMIES, FIELD_H, FIRST_FLIGHT_FLOOR, HAZARD_WARN, MAX_INPUT_TEXT, MODE_MAX_STEPS, STARS_A_DAY, type EnemyKind } from './config';
import {
  bossParts, decodeInputs, encodeInputs, gunLevel, makeMask, medalFor, newFlight, replayFlight, resolveCrate, stateKey, stepFlight, type Foe,
} from './engine';
import { buyGear, fitSpecial, loadoutFrom, sellGear, START_LOADOUT, type Loadout } from './gear';
import { memoryServices, type MemoryOptions } from './memoryServices';
import { handleFalcon, makeAskQuestion, makeRunQuestions, type FinishReply, type StartReply } from './server';
import { buildEndlessCourse, buildRushCourse, RUSH_BOSSES } from './modes';
import { buildCourse, maxCrates, WAVES, type WaveDef } from './waves';

/** The plan's table (docs/FALCON-PLAN.md section 2): name, length (s), crates. */
const TABLE: Array<[string, number, number]> = [
  ['First Flight', 80, 3], ['Beach Patrol', 90, 3], ['Harbour Run', 100, 3], ['Boss: Crab-Tank', 110, 4], ['River Valley', 100, 3], ['Waterfall Gorge', 110, 3],
  ['Cloud Forest', 110, 4], ['Boss: Junk Moa', 120, 4], ['Ash Plains', 110, 4], ['Snow Peak', 120, 4], ['Lava Lake', 120, 4], ['Boss: Scrap King', 140, 4],
  // The Far Islands (docs/plans/falcon-areas/PLAN.md).
  ['Kelp Shallows', 110, 3], ['Whale Road', 115, 3], ['Shipwreck Reef', 120, 4], ['Boss: Iron Octopus', 125, 4],
  ['Storm Front', 115, 3], ['Hail Alley', 115, 3], ['Lightning Field', 120, 4], ['Boss: Storm Kite', 125, 4],
  ['Pack Ice', 115, 3], ['Penguin Point', 115, 3], ['Ice Shelf', 120, 4], ['Boss: Walrus Plough', 125, 4],
  ['Dust Devils', 115, 3], ['Canyon Run', 115, 3], ['Oasis Raid', 120, 4], ['Boss: Sand Drill', 130, 4],
  ['Conveyor Yard', 120, 3], ['Smelter', 120, 3], ['Robot Rail', 125, 4], ['Boss: Mega Crane', 130, 4],
  ['Moonrise', 120, 3], ['Searchlights', 120, 3], ['Comet Trail', 125, 4], ['Boss: Owl-bot', 130, 4],
  ['Cloud Docks', 125, 3], ['Gun Deck', 125, 3], ['Engine Room', 130, 4], ['Boss: Swarm Queen', 150, 4],
];
const FAR_BOSSES = ['octopus', 'stormkite', 'walrus', 'drill', 'crane', 'owl', 'queen'];
const SPECIAL_KINDS = ['spread', 'homing', 'laser', 'rockets'] as const;

describe('Falcon Flight rules', () => {
  it('flights: the bot clears every wave (Gentle and normal, every crate right or wrong), replays are deterministic, crates pause the flight, bombs clear shots, the first flight can’t fall below 30 shield, and inputs are sent as changes and refused when bad or altered', () => {
    {
    expect(WAVES.map((w) => [w.name, w.length, w.crates])).toEqual(TABLE);
    expect(WAVES.map((w) => [w.sector, w.boss?.kind ?? null])).toEqual([
      [1, null], [1, null], [1, null], [1, 'crab'], [2, null], [2, null], [2, null], [2, 'moa'], [3, null], [3, null], [3, null], [3, 'king'],
      ...FAR_BOSSES.flatMap((kind, i) => [[i + 4, null], [i + 4, null], [i + 4, null], [i + 4, kind]]),
    ]);
    // Every wave, Home and Far Islands: cleared and replayed identically from its inputs.
    const flights: Array<[Loadout, boolean, boolean, number]> = [
      [START_LOADOUT, true, true, 40], [START_LOADOUT, true, false, 40], [MID_LOADOUT, false, true, 40], [MID_LOADOUT, false, false, 40],
      [START_LOADOUT, false, true, 3],
    ];
    for (const def of WAVES) {
      expect(buildCourse(def).crateCount, def.id).toBe(def.crates);
      for (const [loadout, gentle, right, upTo] of flights) {
        if (def.n > upTo) continue;
        const course = buildCourse(def, gentle);
        const label = `wave ${def.n} ${gentle ? 'gentle' : 'normal'} ${right ? 'right' : 'wrong'} guns ${loadout.guns}`;
        const run = botFlight(course, loadout, { crateRight: right });
        expect(run.state.outcome, label).toBe('cleared');
        expect(run.state.crates.length, label).toBe(def.crates);
        expect(run.state.crates.every((c) => c === right), label).toBe(true);
        // Sent as text and replayed: the same flight (the server's check).
        const replay = replayFlight(course, loadout, decodeInputs(encodeInputs(run.masks)) ?? [], run.crateRight);
        expect([replay.valid, stateKey(replay.state)], label).toEqual([true, stateKey(run.state)]);
      }
    }
    // The Far Islands gear: rockets fly volleys of 2, 4, 6 strong rockets; the Tail gun shoots down; the Star magnet makes loose stars
    // (the same inputs earn more stars with it, and nothing else changes); a loadout kept before the new gear (no magnet, tail or paint) still flies.
    {
      const boss16 = buildCourse(WAVES[15]);
      const farGear: Loadout = { ...MID_LOADOUT, special: 'rockets', specialLevel: 3, magnet: 3, tail: 2, paint: 'ocean' };
      const volley = (level: number) => {
        const r = newFlight(boss16, { ...START_LOADOUT, special: 'rockets', specialLevel: level, tail: 2 });
        for (let i = 0; i < 40; i++) stepFlight(boss16, r, makeMask(4.5, 13));
        return r.bullets;
      };
      expect([1, 2, 3].map((l) => volley(l).filter((b) => b.kind === 'rocket').length)).toEqual([2, 4, 6]);
      expect(volley(1).find((b) => b.kind === 'rocket')).toMatchObject({ dmg: 8 });
      expect(volley(1).some((b) => b.kind === 'tail' && b.vy > 0)).toBe(true);
      const plain = botFlight(boss16, { ...farGear, magnet: 0, tail: 0 });
      const withGear = botFlight(boss16, farGear);
      expect([plain.state.outcome, withGear.state.outcome]).toEqual(['cleared', 'cleared']);
      const sameInputs = replayFlight(boss16, farGear, plain.masks, plain.crateRight);
      const noMagnet = replayFlight(boss16, { ...farGear, magnet: 0 }, plain.masks, plain.crateRight);
      expect(sameInputs.state.starsGot).toBeGreaterThan(noMagnet.state.starsGot);
      expect(stateKey(replayFlight(boss16, farGear, withGear.masks, withGear.crateRight).state)).toBe(stateKey(withGear.state));
      const { magnet: _m, tail: _t, paint: _p, ...oldLoadout } = START_LOADOUT;
      expect(botFlight(buildCourse(WAVES[0]), { ...oldLoadout, guns: 3 }).state.outcome).toBe('cleared');
    }
    // Medals: gold needs normal mode, 85% popped and half the shield; Gentle tops out at silver.
    const one = buildCourse(WAVES[0]);
    expect(medalFor(botFlight(one, MID_LOADOUT).state, one)).toBe('gold');
    const gentleOne = buildCourse(WAVES[0], true);
    expect(medalFor(botFlight(gentleOne, START_LOADOUT).state, gentleOne)).toBe('silver');
    // Every special weapon, and two wingmates, fly a whole wave too.
    const wave5 = buildCourse(WAVES[4]);
    for (const special of SPECIAL_KINDS) {
      const loadout: Loadout = { ...START_LOADOUT, guns: 4, special, specialLevel: 3, shield: 3, wingmates: 2 };
      expect(botFlight(wave5, loadout).state.outcome, special).toBe('cleared');
    }
    }
    {
    const course = buildCourse(WAVES[0]);
    const flyToCrate = () => {
      const s = newFlight(course, START_LOADOUT, { firstFlight: true });
      let mask = 0;
      while (!s.pendingCrate && s.outcome === 'flying') {
        if (s.step % 4 === 0) {
          const d = botDecide(course, s);
          mask = makeMask(d.x, d.y);
        }
        stepFlight(course, s, mask);
      }
      return { s, mask };
    };
    const right = flyToCrate();
    expect(right.s.pendingCrate).toMatchObject({ index: 0, prize: 'guns' });
    const frozen = stateKey(right.s);
    expect(stepFlight(course, right.s, right.mask)).toEqual([]);
    expect(stateKey(right.s)).toBe(frozen);
    resolveCrate(course, right.s, true);
    expect([right.s.pendingCrate, gunLevel(right.s), right.s.crates]).toEqual([null, 2, [true]]);
    const wrong = flyToCrate();
    const stars = wrong.s.starsGot;
    resolveCrate(course, wrong.s, false);
    expect([gunLevel(wrong.s), wrong.s.starsGot - stars, wrong.s.crates]).toEqual([1, CRATE_CONSOLATION, [false]]);
    // Maths off: every crate is right at once, nothing pending.
    expect(botFlight(course, START_LOADOUT, { maths: false }).state.crates).toEqual([true, true, true]);

    // A bomb (on the step the button turns on, once) clears every enemy shot and is used up.
    const hard = buildCourse(WAVES[9]);
    const b = newFlight(hard, { ...START_LOADOUT, bombs: 2 });
    for (let i = 0; i < 5; i++) b.shots.push({ x: 1 + i, y: 3, vx: 0, vy: 1 });
    stepFlight(hard, b, makeMask(4.5, 13, true));
    stepFlight(hard, b, makeMask(4.5, 13, true));
    expect([b.shots.length, b.bombs, b.bombsUsed, b.stockUsed]).toEqual([0, 1, 1, 1]);
    expect(makeMask(4.5, 13, true) & BOMB_BIT).toBe(BOMB_BIT);

    // The first flight: a plane that never moves is hit but never below 30; later flights it limps home with no medal.
    const idle = (loadout: Loadout, wave: number, first: boolean) => {
      const c = buildCourse(WAVES[wave - 1]);
      const s = newFlight(c, loadout, { firstFlight: first });
      while (s.outcome === 'flying') {
        stepFlight(c, s, 0);
        if (s.pendingCrate) resolveCrate(c, s, true);
      }
      return { s, c };
    };
    const first = idle(START_LOADOUT, 1, true);
    expect(first.s.outcome).toBe('cleared');
    expect(first.s.shield).toBeGreaterThanOrEqual(FIRST_FLIGHT_FLOOR);
    const limp = idle(START_LOADOUT, 10, false);
    expect([limp.s.outcome, limp.s.shield, medalFor(limp.s, limp.c)]).toEqual(['limped', 0, null]);
    expect(replayFlight(limp.c, START_LOADOUT, Array(limp.s.step).fill(0), []).valid).toBe(true);

    // Inputs are sent as changes and bad or altered text is refused; the replay must end where the flight does.
    {
      const course = buildCourse(WAVES[1]);
      const run = botFlight(course, START_LOADOUT);
      const text = encodeInputs(run.masks);
      expect(text.length).toBeLessThan(run.masks.length * 3);
      expect(decodeInputs(text)).toEqual(run.masks);
      for (const bad of ['', 'nonsense', '1:2,5:-', '0:21,5:-', '0:0,zzzz:-', '0:0,3:0,2:1,9:-', '0:9999999,9:-', '0:0,9:']) expect(decodeInputs(bad), bad).toBeNull();
      expect(decodeInputs('0:0,'.repeat(100_000) + '5:-')).toBeNull();
      // Cut short, padded, or one input changed in the middle: not the same valid flight.
      expect(replayFlight(course, START_LOADOUT, run.masks.slice(0, -30), run.crateRight).valid).toBe(false);
      expect(replayFlight(course, START_LOADOUT, [...run.masks, run.masks[0]], run.crateRight).valid).toBe(false);
      const nudged = run.masks.map((m, i) => (i >= 600 && i < 900 ? makeMask(0.6, 15) : m));
      const other = replayFlight(course, START_LOADOUT, nudged, run.crateRight);
      expect(!other.valid || stateKey(other.state) !== stateKey(run.state)).toBe(true);
      // The same wave and inputs always give the same flight, and the flight doesn't depend on the loadout object being shared.
      expect(stateKey(replayFlight(course, { ...START_LOADOUT }, run.masks, run.crateRight).state)).toBe(stateKey(run.state));
    }
    }
    // The Far Islands' new robots, hazards and boss moves (docs/plans/falcon-areas/PLAN.md stage A.1).
    {
      const bare = (n: number, extra: Partial<WaveDef> = {}) => buildCourse({ ...WAVES[n - 1], spawns: [], ground: [], hazards: [], boss: undefined, quiet: 0, ...extra });
      // A lightning column flashes for a whole second (never hurting) before it strikes.
      const zap = bare(19, { hazards: [{ at: 1, kind: 'lightning', x: 4.5 }] });
      const z = newFlight(zap, START_LOADOUT);
      for (let i = 0; i < 59 + HAZARD_WARN; i++) stepFlight(zap, z, makeMask(4.5, 13));
      expect([z.hits, z.hazards[0].warn]).toEqual([0, 0]);
      for (let i = 0; i < 5; i++) stepFlight(zap, z, makeMask(4.5, 13));
      expect(z.hits).toBe(1);
      // Every hazard starts with its warning.
      for (const def of WAVES) for (const h of buildCourse(def).hazards) expect(h.step, def.id).toBeGreaterThan(0);
      // A bubble sub can't be hurt until it has come up; then it can.
      const sub = bare(13, { ground: [{ worldY: 0, kind: 'sub', x: 4.5 }] });
      const u = newFlight(sub, START_LOADOUT);
      for (let i = 0; i < 125; i++) stepFlight(sub, u, makeMask(4.5, 13));
      expect(u.foes[0].hp).toBe(ENEMIES.sub.hp);
      for (let i = 0; i < 60; i++) stepFlight(sub, u, makeMask(4.5, 13));
      expect(u.popped + (u.foes[0]?.hp ?? 0) < ENEMIES.sub.hp + 1).toBe(true);
      // A robot from below waits (its warning) under the bottom edge, then flies up.
      const below = bare(18, { spawns: [{ at: 1, kind: 'drone', x: 2, from: 'below' }] });
      const w = newFlight(below, START_LOADOUT);
      for (let i = 0; i < 61 + 50; i++) stepFlight(below, w, makeMask(7, 13));
      expect([w.foes[0].y, w.foes[0].wait]).toEqual([BELOW_Y, 8]);
      for (let i = 0; i < 60; i++) stepFlight(below, w, makeMask(7, 13));
      expect(w.foes[0].y).toBeLessThan(FIELD_H);
      // A shield bot shields the drone beside it until the shield bot is popped; a fix-it drone mends a hurt robot.
      const yard = bare(37);
      const y = newFlight(yard, START_LOADOUT);
      const foe = (kind: EnemyKind, x: number, hp = ENEMIES[kind].hp): Foe => ({
        id: y.nextId++, kind, x, y: 4, vx: 0, vy: 0, hp, maxHp: ENEMIES[kind].hp, age: 1, fire: 9999, mode: 1, hold: 99_999, launched: 0, hurt: 99, wait: 0, shielded: false,
      });
      const guard = foe('shieldbot', 3);
      const drone = foe('drone', 4.5);
      const hurt = foe('drone', 6.4, 1);
      y.foes.push(guard, drone, foe('fixer', 7.6), hurt);
      for (let i = 0; i < 60; i++) stepFlight(yard, y, makeMask(4.5, 13));
      expect([drone.shielded, drone.hp, hurt.hp]).toEqual([true, ENEMIES.drone.hp, ENEMIES.drone.hp]);
      for (let i = 0; i < 120; i++) stepFlight(yard, y, makeMask(3, 13));
      expect(guard.hp <= 0 && y.popped === 1).toBe(true);
      for (let i = 0; i < 60; i++) stepFlight(yard, y, makeMask(4.5, 13));
      expect(y.popped).toBe(2);
      // Boss moves: the octopus raises one arm at a time; the Sand Drill and the Owl-bot hide (can't be hit) before they come back.
      for (const n of [16, 28, 36]) {
        const course = buildCourse(WAVES[n - 1]);
        const run = botFlight(course, MID_LOADOUT);
        const s = newFlight(course, MID_LOADOUT);
        let hid = false;
        let most = 0;
        for (const m of run.masks) {
          stepFlight(course, s, m);
          if (s.pendingCrate) resolveCrate(course, s, true);
          const open = bossParts(s).filter((p) => p.exposed).length;
          most = Math.max(most, open);
          if (s.boss?.hidden) {
            hid = true;
            expect(open, `wave ${n}`).toBe(0);
          }
        }
        expect([s.outcome, n === 16 ? most : hid], `wave ${n}`).toEqual(['cleared', n === 16 ? 1 : true]);
      }
    }
    // The modes (docs/plans/falcon-areas/PLAN.md stage A.4). Boss Rush: all ten bosses on one shield, a crate between each (none
    // with maths off); the bot finishes it and the replay of its encoded inputs is the same; a plane that never moves limps home.
    {
      const rush = buildRushCourse(false, true);
      const run = botFlight(rush, MID_LOADOUT, { crateRight: false });
      expect([run.state.outcome, run.state.rushDown, run.state.crates, RUSH_BOSSES.length]).toEqual(['cleared', 10, Array(9).fill(false), 10]);
      const text = encodeInputs(run.masks);
      expect(stateKey(replayFlight(rush, MID_LOADOUT, decodeInputs(text, MODE_MAX_STEPS) ?? [], run.crateRight).state)).toBe(stateKey(run.state));
      expect(botFlight(buildRushCourse(false, false), MID_LOADOUT).state.crates).toEqual([]);
      // The longest mode run, its input changing every step, still fits the function's body limit (MAX_INPUT_TEXT) and decodes.
      const longest = encodeInputs(Array.from({ length: MODE_MAX_STEPS }, (_, i) => makeMask(i % 2 ? 8.9 : 0.1, 15.9, i % 3 === 0)));
      expect([longest.length < MAX_INPUT_TEXT, decodeInputs(longest, MODE_MAX_STEPS)?.length, decodeInputs(longest)]).toEqual([true, MODE_MAX_STEPS, null]);
      const idle = newFlight(rush, START_LOADOUT);
      while (idle.outcome === 'flying') {
        stepFlight(rush, idle, 0);
        if (idle.pendingCrate) resolveCrate(rush, idle, true);
      }
      expect([idle.outcome, idle.shield, idle.rushDown < 10]).toEqual(['limped', 0, true]);
      // Endless Skies: made from the run's seed only (the same seed, the same sky; busier each minute), a checkpoint every minute
      // waits like a crate: right tops the shield up (never past the most) with bonus stars, wrong changes nothing. Maths off: none.
      const sky = buildEndlessCourse('123456789012', false, true);
      expect(JSON.stringify(buildEndlessCourse('123456789012', false, true).spawns)).toBe(JSON.stringify(sky.spawns));
      expect(JSON.stringify(buildEndlessCourse('123456789013', false, true).spawns)).not.toBe(JSON.stringify(sky.spawns));
      const inMinute = (m: number) => sky.spawns.filter((sp) => sp.step >= m * 3600 && sp.step < (m + 1) * 3600).length;
      expect(inMinute(8)).toBeGreaterThan(inMinute(0) * 1.5);
      expect([sky.crateCount, buildEndlessCourse('1', false, false).checkpointEvery, buildEndlessCourse('1', false, false).crateCount]).toEqual([9, 0, 0]);
      const e = newFlight(sky, MID_LOADOUT);
      const toGate = () => {
        let mask = 0;
        while (!e.pendingCrate && e.outcome === 'flying') {
          if (e.step % 4 === 0) mask = makeMask(botDecide(sky, e).x, botDecide(sky, e).y);
          stepFlight(sky, e, mask);
        }
      };
      toGate();
      expect([e.step, e.pendingCrate, e.shots.length]).toEqual([ENDLESS.checkpoint, { index: 0, prize: 'gate' }, 0]);
      e.shield = 50;
      const before = e.starsGot;
      resolveCrate(sky, e, true);
      expect([e.shield, e.starsGot - before, e.bonusStars]).toEqual([50 + ENDLESS.shield, ENDLESS.stars, ENDLESS.stars]);
      toGate();
      const had = [e.shield, e.starsGot];
      resolveCrate(sky, e, false);
      expect([e.step, e.shield, e.starsGot, e.crates]).toEqual([2 * ENDLESS.checkpoint, ...had, [true, false]]);
      const far = botFlight(sky, { ...MID_LOADOUT, special: 'rockets', specialLevel: 2, magnet: 2, tail: 2 });
      expect(far.state.step).toBeGreaterThan(180 * 60);
      expect(stateKey(replayFlight(sky, far.state.loadout, far.masks, far.crateRight).state)).toBe(stateKey(far.state));
    }
  }, 60_000);
});

const flight = (wave: string, extra: Partial<FlightSummary> = {}): FlightSummary => ({
    wave, maths: true, gentle: false, outcome: 'cleared', medal: 'bronze', popped: 40, poppable: 50, stars: 200, cratesOpened: 3, bombsUsed: 0, stockBombsUsed: 0, flawless: false, ...extra,
});

describe('Falcon Flight server', () => {
  const setup = (settings?: MemoryOptions['settings']) => {
    const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
    const log: NonNullable<MemoryOptions['log']> = { answers: [], points: [] };
    const services = memoryServices({ now: () => clock.now, random: seededRandom('falcon-server'), log, settings });
    const call = (player: string, body: Record<string, unknown>) => handleFalcon(services, player, body);
    return { clock, log, services, call };
  };

  it('server: progress and the Hangar (one wave a day, daily star cap, buy, sell, fit, ladder questions), then load, start, answer, finish, limp home and shop over the server', async () => {
    {
    const D1 = '2026-12-01';
    const D2 = '2026-12-02';
    let p = emptyProgress();
    expect([waveOpen(p, 1, D1), waveOpen(p, 2, D1)]).toEqual([true, false]);
    const first = addFlight(p, flight('1', { medal: 'silver', flawless: true, bombsUsed: 2, stockBombsUsed: 1 }), D1);
    expect(first.unlocks).toMatchObject({ firstClear: true, newWave: false, waveTomorrow: true, starsEarned: 200, starsBanked: 200, capped: false });
    p = first.progress;
    expect([waveOpen(p, 2, D1), opensTomorrow(p, D1), waveOpen(p, 2, D2), waveOpen(p, 2, D1, true)]).toEqual([false, true, true, true]);
    expect(addFlight(emptyProgress(), flight('1'), D1, true).unlocks.newWave).toBe(true);
    // Double Turns Day: the second wave of the day opens too; otherwise the day after the first clear.
    p = addFlight(p, flight('2'), D2).progress;
    expect([waveOpen(p, 3, D2), waveOpen(p, 3, D2, false, true), waveOpen(p, 3, '2026-12-03')]).toEqual([false, true, true]);
    // Replays of a beaten wave keep a quarter and bank at most STARS_A_DAY a day; a first clear always pays in full; a limp
    // home on a wave not yet beaten keeps its stars (also capped).
    expect(addFlight(p, flight('1', { stars: 201 }), D2).unlocks).toMatchObject({ replay: true, starsEarned: 201, starsBanked: 51, capped: false });
    for (let i = 0; i < 12; i++) p = addFlight(p, flight('1', { stars: 200 }), D2).progress;
    expect(p.starsBanked).toEqual({ day: D2, n: STARS_A_DAY });
    expect(addFlight(p, flight('1'), D2).unlocks).toMatchObject({ starsBanked: 0, capped: true });
    expect(addFlight(p, flight('3', { stars: 900 }), D2).unlocks).toMatchObject({ firstClear: true, starsBanked: 900, capped: false });
    const limped = addFlight(p, flight('5', { outcome: 'limped', medal: null, popped: 10, stars: 80 }), '2026-12-03');
    expect([limped.progress.stars - p.stars, limped.progress.waves['5'], limped.unlocks.limped, limped.progress.flights]).toEqual([80, undefined, true, p.flights + 1]);
    // The database's achievement counts read these fields.
    expect(p.waves['1']).toMatchObject({ clears: 13, medal: 'silver', bestStars: 200 });
    expect(p.waves['1'].best).toBeCloseTo(0.8);
    expect([p.popped, p.crates, p.bombsUsed, p.flawless, p.starsTotal, p.guideDone, p.firstClearDay]).toEqual([560, 42, 2, 1, p.stars, true, { '1': D1, '2': D2 }]);
    expect(Object.keys(p.gear)).toEqual(['guns', 'shield', 'wingmates', 'owned', 'fitted', 'bombs', 'magnet', 'tail', 'paint']);
    expect(addFlight({ ...p, gear: { ...p.gear, bombs: 2 } }, flight('1', { stockBombsUsed: 1 }), D2).progress.gear.bombs).toBe(1);

    // Every ladder skill makes crate and Hangar questions the server can mark.
    {
      const course = buildCourse(WAVES[3]);
      for (const skill of LADDER) {
        const focus = { source: 'teacher-class' as const, skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null };
        const context = { facts: [], settings: {}, focus };
        const qs = makeRunQuestions(context, course, seededRandom(`seed-${skill.id}`));
        expect(qs.length, skill.id).toBe(maxCrates(course));
        for (const q of qs) expect(markQuestion(q), skill.id).not.toBeNull();
        expect(markQuestion(makeAskQuestion(context, seededRandom(`ask-${skill.id}`))), skill.id).not.toBeNull();
      }
      const all = makeRunQuestions({ facts: [], settings: {}, focus: null }, course, seededRandom('all'));
      expect([all.length, all.every((q) => markQuestion(q) !== null)]).toEqual([4, true]);
    }

    // The Hangar buys level by level, sells half back, keeps one special fitted, and tells a pupil what to do next.
    {
      let h = { ...emptyProgress(), stars: 10_000 };
      const step = (r: ReturnType<typeof buyGear>) => {
        if ('refused' in r) throw new Error(r.refused);
        return r as Progress;
      };
      for (const id of ['guns', 'guns', 'guns', 'shield', 'shield', 'shield', 'wing', 'wing', 'bomb', 'bomb', 'bomb', 'spread', 'homing', 'laser']) h = step(buyGear(h, id));
      expect(h.stars).toBe(10_000 - (150 + 400 + 900) - (200 + 500 + 1000) - (500 + 1000) - 360 - 300 - 400 - 600);
      expect(h.gear).toMatchObject({ guns: 4, shield: 4, wingmates: 2, bombs: 3, owned: { spread: 1, homing: 1, laser: 1 }, fitted: 'spread' });
      expect(buyGear(h, 'guns')).toEqual({ refused: 'maxed' });
      expect(buyGear(h, 'bomb')).toEqual({ refused: 'maxed' });
      expect(buyGear(h, 'nope')).toEqual({ refused: 'unknown' });
      expect(buyGear({ ...h, stars: 100 }, 'spread')).toEqual({ refused: 'stars' });
      expect(loadoutFrom(h.gear)).toEqual({ guns: 4, special: 'spread', specialLevel: 1, shield: 4, bombs: 3, wingmates: 2, magnet: 0, tail: 0, paint: null });
      // Fitting is free and only owned ones fit; selling gives floor(price / 2) for the top level.
      expect(fitSpecial({ ...h, gear: { ...h.gear, owned: { ...h.gear.owned, laser: 0 } } }, 'laser')).toEqual({ refused: 'not-owned' });
      expect(step(fitSpecial(h, 'laser')).gear.fitted).toBe('laser');
      expect(step(fitSpecial(h, null)).gear.fitted).toBeNull();
      const sold = step(sellGear(h, 'guns'));
      expect([sold.stars - h.stars, sold.gear.guns]).toEqual([450, 3]);
      expect(step(sellGear(h, 'bomb')).stars - h.stars).toBe(60);
      const noSpread = step(sellGear(h, 'spread'));
      expect([noSpread.stars - h.stars, noSpread.gear.owned.spread, noSpread.gear.fitted]).toEqual([150, 0, 'homing']);
      expect(sellGear(emptyProgress(), 'guns')).toEqual({ refused: 'nothing' });
      // Next step: one action in a pupil's words.
      expect(nextStep(emptyProgress(), '2026-12-01')).toBe('Fly wave 1: First Flight');
      const cleared = addFlight(emptyProgress(), flight('1', { stars: 160 }), '2026-12-01').progress;
      expect(nextStep(cleared, '2026-12-01')).toBe('Buy Twin guns level 2 for 150 stars');
      expect(nextStep({ ...cleared, stars: 0 }, '2026-12-01')).toBe('A new wave opens tomorrow. Gold on First Flight needs 85% of the Swarm popped.');
      expect(nextStep({ ...cleared, stars: 0 }, '2026-12-02')).toBe('Fly wave 2: Beach Patrol');
    }
    }
    {
    const { clock, log, services, call } = setup();
    expect((await call('amy', { type: 'start', wave: '2' })).body.code).toBe('locked');
    const start = await call('amy', { type: 'start', wave: '1', gentle: false });
    expect(start.status).toBe(200);
    const s = start.body as unknown as StartReply;
    expect([s.crates.length, s.firstFlight, s.loadout, s.gentle]).toEqual([3, true, START_LOADOUT, false]);
    expect(JSON.stringify(s)).not.toMatch(/"answer"|factKey/);
    const kept = services.data.runs[0].run.questions;
    // Right, again (the first mark stands, recorded once), a wrong one, a slot that doesn't exist, another pupil's seed.
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 3000 })).body).toEqual({ correct: true, answer: kept[0].answer });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 0, value: -1, ms: 3000 })).body).toMatchObject({ correct: true, again: true });
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 1, value: kept[1].answer + 1, ms: 3000 })).body).toMatchObject({ correct: false });
    expect(log.answers.map((a) => a.once)).toEqual([`${s.seed}:0`, `${s.seed}:1`]);
    expect((await call('amy', { type: 'answer', seed: s.seed, slot: 3, value: 1, ms: 1 })).status).toBe(400);
    expect((await call('ben', { type: 'answer', seed: s.seed, slot: 0, value: kept[0].answer, ms: 1 })).status).toBe(404);

    // Slot 2 is never answered, so it counts wrong (the bot flies with the same marks the server will use).
    const course = buildCourse(WAVES[0]);
    const bot = botFlight(course, s.loadout, { firstFlight: true, crateRight: true });
    const marks = [true, false, false];
    const flown = replayFlight(course, s.loadout, bot.masks, marks, { firstFlight: true });
    expect(flown.valid).toBe(true);
    const inputs = encodeInputs(bot.masks);
    expect((await call('ben', { type: 'finish', seed: s.seed, inputs })).status).toBe(404);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('too-fast');
    clock.now += 200_000;
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs: encodeInputs(bot.masks.slice(0, -5)) })).body.code).toBe('not-done');
    // The guide saving at the same moment (a version clash) doesn't lose the flight.
    const realFinish = services.finish;
    let clash = true;
    services.finish = async (...args: Parameters<typeof realFinish>) => {
      if (clash) {
        clash = false;
        expect((await call('amy', { type: 'guide' })).status).toBe(200);
      }
      return realFinish(...args);
    };
    const done = await call('amy', { type: 'finish', seed: s.seed, inputs });
    services.finish = realFinish;
    expect(done.status).toBe(200);
    const f = done.body as unknown as FinishReply;
    expect([f.outcome, f.crates, f.stars, f.popped, f.poppable]).toEqual(['cleared', [true, false, false], flown.state.starsGot, flown.state.popped, flown.state.poppable]);
    expect(f.medal).toBe(medalFor(flown.state, course));
    expect(f.unlocks).toMatchObject({ firstClear: true, waveTomorrow: true, starsBanked: f.stars });
    expect(f.progress).toMatchObject({ stars: f.stars, guideDone: true, flights: 1, waves: { '1': { clears: 1 } } });
    expect(JSON.stringify(f.progress)).not.toContain('"ask"');
    expect(log.points).toEqual([{ player: 'amy', points: 2 + 5 + (f.medal === 'gold' ? 3 : 0), once: `falcon:${s.seed}` }]);
    expect((await call('amy', { type: 'finish', seed: s.seed, inputs })).body.code).toBe('ended');
    expect(services.data.players.amy.version).toBe(2);

    // Wave 2 opens the next NZ day; ten goes a day, and the class's gentle switch makes every flight Gentle.
    expect((await call('amy', { type: 'start', wave: 2 })).body.code).toBe('locked');
    expect((await call('amy', { type: 'load' })).body).toMatchObject({ opensTomorrow: true, pointRunsLeft: 9, goesLeft: 9, nextStep: 'Buy Twin guns level 2 for 150 stars' });
    clock.now += 24 * 3600_000;
    expect((await call('amy', { type: 'start', wave: 2 })).status).toBe(200);
    for (let k = 0; k < 10; k++) expect((await call('cat', { type: 'start', wave: '1' })).status).toBe(200);
    expect((await call('cat', { type: 'start', wave: '1' })).body.code).toBe('turns');
    const gentleAll = setup(() => ({ enabled: true, maths: true, gentle: true }));
    expect(((await gentleAll.call('dan', { type: 'start', wave: '1' })).body as unknown as StartReply).gentle).toBe(true);
    expect((await setup(() => ({ enabled: false, maths: true })).call('eve', { type: 'start', wave: '1' })).body.code).toBe('off');

    // A limp home saves as a go with no points and no clear, but keeps its stars.
    const late = setup();
    const opened = WAVES.slice(0, 9);
    late.services.data.players.amy = {
      version: 1,
      progress: { ...emptyProgress(), guideDone: true, flights: 3, waves: Object.fromEntries(opened.map((w) => [w.id, { clears: 1, best: 0.5, medal: 'bronze' as const, bestStars: 1 }])), firstClearDay: Object.fromEntries(opened.map((w) => [w.id, '2026-11-01'])) },
    };
    const lateStart = (await late.call('amy', { type: 'start', wave: 10 })).body as unknown as StartReply;
    expect(lateStart.firstFlight).toBe(false);
    const hard = buildCourse(WAVES[9]);
    const idle = replayFlight(hard, lateStart.loadout, Array(21_000).fill(0), [false, false, false, false]);
    expect(idle.state.outcome).toBe('limped');
    late.clock.now += 400_000;
    const limp = (await late.call('amy', { type: 'finish', seed: lateStart.seed, inputs: encodeInputs(Array(idle.steps).fill(0)) })).body as unknown as FinishReply;
    expect([limp.outcome, limp.medal, limp.shieldLeft, limp.stars, limp.unlocks.limped]).toEqual(['limped', null, 0, idle.state.starsGot, true]);
    expect([late.log.points, late.services.data.players.amy.progress.waves['10'], late.services.data.players.amy.progress.flights]).toEqual([[], undefined, 4]);

    // The Far Islands: an old save (the Home Islands' fields only) opens wave 13 once the Scrap King is beaten, each area's first wave
    // once the boss before it is beaten, still one new wave a day; the server starts and replays Far Islands flights.
    const cleared = (upTo: number, day = '2026-11-01'): Progress => ({
      ...emptyProgress(), guideDone: true, flights: 20,
      waves: Object.fromEntries(WAVES.slice(0, upTo).map((w) => [w.id, { clears: 1, best: 0.9, medal: 'gold' as const, bestStars: 1 }])),
      firstClearDay: Object.fromEntries(WAVES.slice(0, upTo).map((w) => [w.id, day])),
    });
    const D = '2026-12-01';
    expect([farIslandsOpen(cleared(11)), waveOpen(cleared(11), 13, D, true), farIslandsOpen(cleared(12)), waveOpen(cleared(12), 13, D), waveOpen(cleared(12), 14, D, true)])
      .toEqual([false, false, true, true, false]);
    expect([waveOpen(cleared(15), 17, D, true), waveOpen(cleared(16), 17, D), waveOpen(cleared(16, D), 17, D), waveOpen(cleared(39), 40, D), waveOpen(cleared(40), 41, D)])
      .toEqual([false, true, false, true, false]);
    const far = setup();
    far.services.data.players.amy = { version: 1, progress: cleared(12) };
    expect((await far.call('amy', { type: 'start', wave: 14 })).body.code).toBe('locked');
    const farStart = (await far.call('amy', { type: 'start', wave: '13' })).body as unknown as StartReply;
    const farCourse = buildCourse(WAVES[12]);
    const farBot = botFlight(farCourse, farStart.loadout, { crateRight: false });
    far.clock.now += 400_000;
    const farDone = (await far.call('amy', { type: 'finish', seed: farStart.seed, inputs: encodeInputs(farBot.masks) })).body as unknown as FinishReply;
    expect([farDone.outcome, farDone.unlocks.firstClear, farDone.unlocks.waveTomorrow, farDone.progress.waves['13'].clears]).toEqual(['cleared', true, true, 1]);

    // Far Islands gear and paint jobs: shut until the Far Islands open (an old save has none of the new fields and loads with
    // defaults), then bought like the rest (here with maths off, so no question), paint won by beating its boss and picked free,
    // and the server replays a flight flown with them.
    const oldGear = { guns: 1, shield: 1, wingmates: 0, owned: { spread: 0, homing: 0, laser: 0 }, fitted: null, bombs: 0 };
    const hangar = setup(() => ({ enabled: true, maths: false }));
    hangar.services.data.players.zoe = { version: 1, progress: { ...cleared(11), stars: 5000, gear: oldGear as unknown as Progress['gear'] } };
    expect((await hangar.call('zoe', { type: 'shop', ask: 'rockets' })).body.code).toBe('locked');
    expect(buyItem(cleared(11), 'tail')).toEqual({ refused: 'locked' });
    expect(((await hangar.call('zoe', { type: 'load' })).body as { progress: Progress }).progress.gear).toMatchObject({ magnet: 0, tail: 0, paint: null, owned: { rockets: 0 } });
    hangar.services.data.players.zoe.progress = { ...cleared(16), stars: 9000, gear: oldGear as unknown as Progress['gear'] };
    for (const id of ['rockets', 'magnet', 'tail']) expect((await hangar.call('zoe', { type: 'shop', ask: id })).body).toMatchObject({ bought: true, item: id });
    expect(hangar.services.data.players.zoe.progress).toMatchObject({ stars: 9000 - 600 - 250 - 400, gear: { owned: { rockets: 1 }, fitted: 'rockets', magnet: 1, tail: 1 } });
    for (const id of ['rockets', 'rockets', 'magnet', 'magnet', 'tail']) await hangar.call('zoe', { type: 'shop', ask: id });
    expect(hangar.services.data.players.zoe.progress).toMatchObject({ stars: 9000 - (600 + 1200 + 2000) - (250 + 600 + 1000) - (400 + 900), gear: { owned: { rockets: 3 }, magnet: 3, tail: 2 } });
    expect((await hangar.call('zoe', { type: 'shop', ask: 'tail' })).body.code).toBe('maxed');
    expect(paintsWon(cleared(16))).toEqual(['ocean']);
    expect(fitPaint(cleared(12), 'ocean')).toEqual({ refused: 'locked' });
    expect((await hangar.call('zoe', { type: 'shop', paint: 'storm' })).body.code).toBe('locked');
    expect((await hangar.call('zoe', { type: 'shop', paint: 'pink' })).body.code).toBe('unknown');
    expect((await hangar.call('zoe', { type: 'shop', paint: 'ocean' })).body).toMatchObject({ progress: { gear: { paint: 'ocean' } } });
    const gearStart = (await hangar.call('zoe', { type: 'start', wave: '13' })).body as unknown as StartReply;
    expect(gearStart.loadout).toMatchObject({ special: 'rockets', specialLevel: 3, magnet: 3, tail: 2, paint: 'ocean' });
    const gearBot = botFlight(buildCourse(WAVES[12]), gearStart.loadout, { maths: false });
    hangar.clock.now += 400_000;
    const gearDone = (await hangar.call('zoe', { type: 'finish', seed: gearStart.seed, inputs: encodeInputs(gearBot.masks) })).body as unknown as FinishReply;
    expect([gearDone.outcome, gearDone.stars]).toEqual(['cleared', gearBot.state.starsGot]);
    expect((await hangar.call('zoe', { type: 'shop', paint: null })).body).toMatchObject({ progress: { gear: { paint: null } } });
    // Far Islands pops are counted on their own (for the Far Islands achievement).
    expect(hangar.services.data.players.zoe.progress.farPopped).toBe(gearDone.popped);

    // The modes open with the Swarm Queen beaten; an old save gets their records. Boss Rush: crates' questions, one go of the
    // day, a first finish pays in full with points and keeps the best time; a limp home pays like a replay with no points.
    const { modes: _modes, farPopped: _far, ...oldSave } = cleared(40);
    expect([modesOpen(cleared(39)), modesOpen(cleared(40)), readProgress(oldSave as Progress).modes.rush, readProgress(oldSave as Progress).farPopped])
      .toEqual([false, true, { goes: 0, finished: 0, best: 0, bosses: 0 }, 0]);
    const md = setup();
    md.services.data.players.amy = { version: 1, progress: cleared(39) };
    expect((await md.call('amy', { type: 'start', wave: 'rush' })).body.code).toBe('locked');
    md.services.data.players.amy = { version: 1, progress: oldSave as Progress };
    expect(nextStep(md.services.data.players.amy.progress, D)).toBe('Try Boss Rush on the Far Islands map!');
    const rushStart = (await md.call('amy', { type: 'start', wave: 'rush' })).body as unknown as StartReply;
    expect([rushStart.wave, rushStart.crates.length, rushStart.firstFlight]).toEqual(['rush', 9, false]);
    const answerAll = async (seed: string) => {
      const kept = md.services.data.runs.find((r) => r.seed === seed)!.run.questions;
      for (const [slot, q] of kept.entries()) await md.call('amy', { type: 'answer', seed, slot, value: markQuestion(q)!.answer, ms: 2000 });
    };
    await answerAll(rushStart.seed);
    const rushBot = botFlight(buildRushCourse(false, true), rushStart.loadout, { crateRight: true });
    expect((await md.call('amy', { type: 'finish', seed: rushStart.seed, inputs: encodeInputs(rushBot.masks) })).body.code).toBe('too-fast');
    md.clock.now += 700_000;
    const rushDone = (await md.call('amy', { type: 'finish', seed: rushStart.seed, inputs: encodeInputs(rushBot.masks) })).body as unknown as FinishReply;
    expect([rushDone.outcome, rushDone.medal, rushDone.starsBanked, rushDone.mode]).toEqual(['finished', null, rushBot.state.starsGot, {
      id: 'rush', bosses: 10, steps: rushBot.state.step, seconds: Math.floor(rushBot.state.step / 60), checkpoints: 0, checkpointsRight: 0, best: rushBot.state.step, newBest: true, firstFinish: true,
    }]);
    expect(rushDone.progress.modes.rush).toEqual({ goes: 1, finished: 1, best: rushBot.state.step, bosses: 10 });
    expect(md.log.points).toEqual([{ player: 'amy', points: 2 + 5, once: `falcon:${rushStart.seed}` }]);
    const limpStart = (await md.call('amy', { type: 'start', wave: 'rush', gentle: true })).body as unknown as StartReply;
    const limpRun = replayFlight(buildRushCourse(true, true), limpStart.loadout, Array(MODE_MAX_STEPS).fill(0), []);
    md.clock.now += 700_000;
    const limpDone = (await md.call('amy', { type: 'finish', seed: limpStart.seed, inputs: encodeInputs(Array(limpRun.steps).fill(0)) })).body as unknown as FinishReply;
    expect([limpDone.outcome, limpDone.starsBanked, limpDone.mode?.newBest, limpDone.progress.modes.rush.goes, md.log.points.length])
      .toEqual(['limped', Math.ceil(limpRun.state.starsGot / 4), false, 2, 1]);
    // Endless Skies: the sky comes from the run's seed; right checkpoints give bonus stars (kept whole), the best time is kept.
    const skyStart = (await md.call('amy', { type: 'start', wave: 'endless' })).body as unknown as StartReply;
    expect(skyStart.crates.length).toBe(9);
    await answerAll(skyStart.seed);
    const skyBot = botFlight(buildEndlessCourse(skyStart.seed, false, true), skyStart.loadout, { crateRight: true });
    md.clock.now += 700_000;
    const skyDone = (await md.call('amy', { type: 'finish', seed: skyStart.seed, inputs: encodeInputs(skyBot.masks) })).body as unknown as FinishReply;
    expect([skyDone.outcome, skyDone.mode?.checkpointsRight, skyDone.mode?.best, skyDone.progress.modes.endless]).toEqual([
      'finished', 9, Math.floor(skyBot.state.step / 60), { goes: 1, best: Math.floor(skyBot.state.step / 60), checkpoints: 9 },
    ]);
    expect(addModeFlight(cleared(40), { mode: 'endless', outcome: 'limped', steps: 6000, bosses: 0, checkpointsRight: 1, popped: 9, stars: 100, bonus: 20, cratesOpened: 0, bombsUsed: 0, stockBombsUsed: 0 }, D).unlocks)
      .toMatchObject({ starsBanked: 20 + 20, replay: true, limped: true });
    // Maths off: no crates or checkpoints.
    const mOff = setup(() => ({ enabled: true, maths: false }));
    mOff.services.data.players.ben = { version: 1, progress: cleared(40) };
    expect(((await mOff.call('ben', { type: 'start', wave: 'endless' })).body as unknown as StartReply).crates).toEqual([]);
    }
    {
    const { clock, log, services, call } = setup();
    services.data.players.amy = { version: 1, progress: { ...emptyProgress(), guideDone: true, stars: 590 } };
    expect((await call('amy', { type: 'shop', ask: 'nope' })).body.code).toBe('unknown');
    expect((await call('amy', { type: 'shop', ask: 'laser' })).body.code).toBe('stars');
    expect((await call('amy', { type: 'shop', answer: 5, ms: 1000 })).body.code).toBe('no-ask');
    const asked = await call('amy', { type: 'shop', ask: 'guns' });
    expect(asked.status).toBe(200);
    expect(asked.body).toMatchObject({ item: 'guns' });
    expect(JSON.stringify(asked.body)).not.toMatch(/"answer"|factKey/);
    const ask = services.data.players.amy.progress.ask!;
    expect(ask.item).toBe('guns');
    // The kept question never goes out with the progress.
    expect(JSON.stringify((await call('amy', { type: 'load' })).body)).not.toContain(String(ask.at));
    // Wrong: nothing bought, the ask is cleared, the right answer is shown; the same question can't be tried again.
    const answer = markQuestion(ask.question)!.answer;
    const wrong = await call('amy', { type: 'shop', answer: answer + 1, ms: 2000 });
    expect(wrong.body).toMatchObject({ correct: false, answer, bought: false, progress: { stars: 590, gear: { guns: 1 } } });
    expect(services.data.players.amy.progress.ask).toBeUndefined();
    expect((await call('amy', { type: 'shop', answer, ms: 2000 })).body.code).toBe('no-ask');
    // Right: bought, price taken, recorded once by ask time and item.
    clock.now += 5000;
    await call('amy', { type: 'shop', ask: 'guns' });
    const second = services.data.players.amy.progress.ask!;
    const right = await call('amy', { type: 'shop', answer: markQuestion(second.question)!.answer, ms: 2500 });
    expect(right.body).toMatchObject({ correct: true, bought: true, progress: { stars: 440, gear: { guns: 2 } } });
    expect(log.answers.map((a) => [a.once, a.answers[0].correct])).toEqual([[`${ask.at}:guns`, false], [`${second.at}:guns`, true]]);
    // Sell gives half back (150 → 75), fitting needs no question.
    expect((await call('amy', { type: 'shop', sell: 'guns' })).body).toMatchObject({ progress: { stars: 515, gear: { guns: 1 } } });
    expect((await call('amy', { type: 'shop', sell: 'guns' })).body.code).toBe('nothing');
    services.data.players.amy.progress.gear.owned.homing = 2;
    expect((await call('amy', { type: 'shop', fit: 'homing' })).body).toMatchObject({ progress: { gear: { fitted: 'homing' } } });
    expect((await call('amy', { type: 'shop', fit: 'laser' })).body.code).toBe('not-owned');
    expect((await call('amy', { type: 'shop', fit: null })).body).toMatchObject({ progress: { gear: { fitted: null } } });
    // A buy that became unaffordable between the ask and the answer buys nothing.
    await call('amy', { type: 'shop', ask: 'shield' });
    const stale = services.data.players.amy.progress.ask!;
    services.data.players.amy.progress.stars = 10;
    expect((await call('amy', { type: 'shop', answer: markQuestion(stale.question)!.answer, ms: 1 })).body.code).toBe('stars');
    expect(services.data.players.amy.progress.gear.shield).toBe(1);

    // Maths off: buys straight away, and flights have no crate questions.
    const off = setup(() => ({ enabled: true, maths: false }));
    off.services.data.players.ben = { version: 1, progress: { ...emptyProgress(), guideDone: true, stars: 200 } };
    expect((await off.call('ben', { type: 'shop', ask: 'shield' })).body).toMatchObject({ bought: true, item: 'shield', progress: { stars: 0, gear: { shield: 2 } } });
    expect(((await off.call('ben', { type: 'start', wave: '1' })).body as unknown as StartReply).crates).toEqual([]);
    }
  });
});
