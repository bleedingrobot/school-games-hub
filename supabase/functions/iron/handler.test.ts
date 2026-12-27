import { boltsFound, SALVAGE_BOLTS, SALVAGE_SECONDS, salvageCoins } from '../../../shared/iron/salvage';
import { expect, it } from 'vitest';
import { botInput, makeBrain } from '../../../shared/iron/bot';
import { RACES_A_DAY, type ArmReport } from '../../../shared/iron/game';
import { decodeInput, encodeLog, inputCode, makeRecorder } from '../../../shared/iron/inputs';
import type { ArmKind } from '../../../shared/iron/items';
import { memoryServices } from '../../../shared/iron/memoryServices';
import { step } from '../../../shared/iron/physics';
import { COUNTDOWN_STEPS } from '../../../shared/iron/config';
import { newRace, placings, type RaceSetup } from '../../../shared/iron/race';
import { inputsFor } from '../../../shared/iron/replay';
import { literacyFocus } from '../../../shared/literacy/pack';
import { parseFocus } from '../../../shared/maths/focus';
import { LADDER } from '../../../shared/maths/ladder';
import { markQuestion } from '../../../shared/maths/serverQuestions';
import { seeded } from '../../../shared/seededRandom';
import { ghostLap } from '../../../src/games/iron/ghost';
import { makeHandler, type Ghost } from './handler';

type Db = ReturnType<typeof memoryServices>;
const post = (handler: ReturnType<typeof makeHandler>, who: string, body: object) =>
  handler(new Request('http://test/iron', { method: 'POST', headers: { Authorization: `Bearer pupil:${who}` }, body: JSON.stringify(body) }))
    .then(async (r) => ({ status: r.status, body: (await r.json()) as Record<string, unknown> }));
const answerOf = (db: Db, who: string, seed: number, slot: number) => markQuestion(db.races[`${who}:${seed}`].questions[slot])!.answer;

/** Starts a race, drives it as the browser does (a computer driver at the keys, every crate answered right) and sends it. */
async function drive(handler: ReturnType<typeof makeHandler>, db: Db, who: string, start: object, skill = 0.95) {
  const begun = await post(handler, who, { action: 'start', car: 'inferno', ...start });
  expect(begun.status, JSON.stringify(begun.body)).toBe(200);
  const seed = begun.body.seed as number;
  const race = newRace(begun.body.setup as RaceSetup);
  const w = race.world;
  const you = race.brains.findIndex((b) => b === null);
  const brain = makeBrain(seeded(seed + 99), skill);
  const recorder = makeRecorder();
  const arms: ArmReport[] = [];
  for (let guard = 0; guard < 20_000 && w.cars[you].finished < 0; guard++) {
    const code = inputCode(botInput(w, you, brain));
    recorder.record(w.step, code);
    const inputs = inputsFor(race, race.brains.map(() => null));
    inputs[you] = decodeInput(code);
    for (const e of step(w, inputs)) {
      if (e.car !== you || e.kind !== 'ask') continue;
      const slot = e.power ?? 0;
      const kind: ArmKind = slot < 20 ? ((await post(handler, who, { action: 'answer', seed, slot, answer: answerOf(db, who, seed, slot), ms: 900 })).body.kind as ArmKind) : 'plain';
      (w.arms[you] ??= []).push({ step: w.step, kind });
      arms.push([slot, w.step, slot < 20 ? 0 : 1]);
    }
  }
  const report = { action: 'finish', seed, inputs: encodeLog(recorder.log), arms, queued: [] };
  const done = await post(handler, who, report);
  return { begun: begun.body, done, report, place: placings(w).indexOf(you) + 1, w, you };
}

it('asks and marks a question from every skill on the maths ladder', async () => {
  for (const skill of LADDER) {
    const db = memoryServices();
    db.mathsContext = async () => ({ facts: [], settings: {}, focus: parseFocus({ source: 'teacher-class', skills: [skill.id], onlyThese: true, endsAt: null, canChoose: false, own: null }) });
    const handler = makeHandler(db);
    const start = await post(handler, 'ana', { action: 'start', car: 'inferno' });
    expect(start.status, skill.id).toBe(200);
    const seed = start.body.seed as number;
    const questions = start.body.questions as Record<string, unknown>[];
    expect(questions.length, skill.id).toBeGreaterThan(0);
    // The browser never sees an answer.
    expect(JSON.stringify(questions), skill.id).not.toMatch(/"answer"/);
    const marked = await post(handler, 'ana', { action: 'answer', seed, slot: 0, answer: answerOf(db, 'ana', seed, 0), ms: 1000 });
    expect([marked.status, marked.body.right], skill.id).toEqual([200, true]);
  }
  // One full race start per ladder skill: the ladder keeps growing (PAT skills, 5 Dec 2026), so this needs more than 20 s on CI.
}, 60_000);

it('marks crates once, replays the race with its weapons, refuses other pupils’ races and a 9th race today', async () => {
  const db = memoryServices({ now: () => Date.UTC(2026, 11, 2, 0) });
  const handler = makeHandler(db);
  expect((await post(handler, 'ana', { action: 'load' })).body.left).toBe(RACES_A_DAY);
  expect((await post(handler, 'ana', { action: 'start', car: 'bigstomp', track: 'testyard' })).status).toBe(400);
  const start = await post(handler, 'ana', { action: 'start', car: 'bigstomp', track: 'docks' });
  const seed = start.body.seed as number;
  const setup = start.body.setup as RaceSetup;
  expect(setup.track).toBe('docks');
  expect(start.body.questions).toHaveLength(20);

  // Drive the race as the browser does: a computer driver steers, every crate is answered (right, then wrong, then right...).
  const race = newRace(setup);
  const w = race.world;
  const you = race.brains.findIndex((b) => b === null);
  const brain = makeBrain(seeded(seed + 99), 0.95);
  const recorder = makeRecorder();
  const arms: ArmReport[] = [];
  const kinds: string[] = [];
  let finished = false;
  for (let guard = 0; guard < 20_000 && !finished; guard++) {
    const code = inputCode(botInput(w, you, brain));
    if (w.cars[you].finished < 0) recorder.record(w.step, code);
    const inputs = inputsFor(race, race.brains.map(() => null));
    inputs[you] = decodeInput(code);
    for (const e of step(w, inputs)) {
      if (e.car === you && e.kind === 'ask') {
        const slot = e.power ?? 0;
        if (slot >= 20) {
          // Past the race's questions: a plain roll.
          (w.arms[you] ??= []).push({ step: w.step, kind: 'plain' });
          arms.push([slot, w.step, 1]);
          continue;
        }
        const right = slot % 2 === 0;
        const answer = answerOf(db, 'ana', seed, slot) + (right ? 0 : 1);
        const r = await post(handler, 'ana', { action: 'answer', seed, slot, answer, ms: 900 });
        expect(r.body.right).toBe(right);
        kinds.push(r.body.kind as ArmKind);
        (w.arms[you] ??= []).push({ step: w.step, kind: r.body.kind as ArmKind });
        arms.push([slot, w.step, 0]);
      }
      if (e.car === you && e.kind === 'finish') finished = true;
    }
  }
  expect(finished).toBe(true);
  expect(arms.length).toBeGreaterThan(2);
  // Quick right answers are triples in a solo race, wrong ones one oil slick.
  expect(kinds[0]).toBe('triple');
  expect(kinds[1]).toBe('wrong');

  // Sent twice: the same answer is refused.
  const again = await post(handler, 'ana', { action: 'answer', seed, slot: 0, answer: 1, ms: 500 });
  expect([again.status, again.body.code]).toEqual([400, 'answered']);
  // Another pupil can't answer or finish ana's race.
  expect((await post(handler, 'ben', { action: 'answer', seed, slot: 1, answer: 1, ms: 500 })).status).toBe(400);
  const report = { action: 'finish', seed, inputs: encodeLog(recorder.log), arms, queued: [] };
  expect((await post(handler, 'ben', report)).status).toBe(400);

  const done = await post(handler, 'ana', report);
  expect(done.status).toBe(200);
  expect(done.body.place).toBe(placings(w).indexOf(you) + 1);
  expect(done.body.steps).toBe(w.cars[you].finished);
  expect(done.body.left).toBe(RACES_A_DAY - 1);
  expect(db.answers).toHaveLength(Math.min(20, arms.length));
  // A finish sent twice counts once.
  const twice = await post(handler, 'ana', report);
  expect([twice.status, twice.body.coins, twice.body.left]).toEqual([200, 0, RACES_A_DAY - 1]);
  expect(db.progress.ana.races).toBe(1);

  // A 9th race today is refused at the start (Unlimited today lets it through).
  db.progress.ana.today = RACES_A_DAY;
  const ninth = await post(handler, 'ana', { action: 'start', car: 'inferno' });
  expect([ninth.status, ninth.body.code]).toEqual([409, 'done-today']);
  expect((await post(handler, 'ana', { action: 'load' })).body.left).toBe(0);
  db.switches.unlimited = true;
  expect((await post(handler, 'ana', { action: 'start', car: 'inferno' })).status).toBe(200);
  // ---- Stage 8b: the Garage (looks only, bought once, worn per car; the coins and what is owned are checked) ----
  const g = (body: object) => post(handler, 'ana', body);
  db.progress.ana.coins = 100;
  expect((await g({ action: 'buy', item: 'paint-nope' })).status).toBe(400);
  expect((await g({ action: 'buy', item: 'paint-gold' })).body.code).toBe('coins');
  const bought = await g({ action: 'buy', item: 'paint-lava' });
  expect([bought.status, bought.body.coins]).toEqual([200, 40]);
  expect((await g({ action: 'buy', item: 'paint-lava' })).body.code).toBe('owned');
  expect((await g({ action: 'wear', car: 'inferno', slot: 'decal', item: 'decal-stripe' })).status).toBe(400);
  const worn = await g({ action: 'wear', car: 'inferno', slot: 'paint', item: 'paint-lava' });
  expect(worn.body.garage).toEqual({ owned: ['paint-lava'], wear: { inferno: { paint: 'paint-lava' } } });
  expect((await g({ action: 'load' })).body.garage).toEqual(worn.body.garage);
  expect((await g({ action: 'wear', car: 'inferno', slot: 'paint', item: null })).body.garage).toEqual({ owned: ['paint-lava'], wear: {} });
  // Switched off: nothing.
  db.switches.enabled = false;
  expect((await post(handler, 'ana', { action: 'load' })).body.code).toBe('off');
  expect((await handler(new Request('http://test/iron', { method: 'POST', body: '{}' }))).status).toBe(401);

  // ---- Stage 4's modes ----
  const gp = memoryServices({ now: () => Date.UTC(2026, 11, 2, 0) });
  const h = makeHandler(gp);
  // Silver and Gold stay locked until the tier before is won.
  expect((await post(h, 'cy', { action: 'start', car: 'inferno', mode: 'cup', cup: 'dust', tier: 1 })).body.code).toBe('locked');

  // Chief's guided go: 2 laps, 3 Easy cars that wait for you; never one of the 8; marks the guide done.
  const guide = await drive(h, gp, 'cy', { mode: 'guide' });
  expect(guide.begun.setup).toMatchObject({ mode: 'guide', laps: 2 });
  expect([guide.done.status, guide.done.body.result, guide.done.body.coins, guide.done.body.left]).toEqual([200, 'guide', 0, RACES_A_DAY]);
  expect(guide.place).toBe(1);
  expect((await post(h, 'cy', { action: 'load' })).body.guide).toBe(true);

  // A whole Bronze cup: 4 races against Easy cars (the Scrap Cup's grid is all heavies), points from the server's places.
  let cup: Record<string, unknown> = {};
  const firstSeed: number[] = [];
  for (let n = 0; n < 4; n++) {
    // Race 4 is past the day's 8: a cup already started can always be finished.
    if (n === 3) gp.progress.cy.today = RACES_A_DAY;
    const r = await drive(h, gp, 'cy', { mode: 'cup', cup: 'scrap', tier: 0 });
    firstSeed.push(r.begun.seed as number);
    expect(r.begun.setup).toMatchObject({ mode: 'cup', cup: { id: 'scrap', tier: 0, race: n }, twist: 'heavy' });
    expect((r.begun.setup as RaceSetup).cars.filter((c) => c.lvl === 'easy')).toHaveLength(7);
    expect(r.done.status).toBe(200);
    cup = r.done.body.cup as Record<string, unknown>;
    expect([cup.race, cup.done, r.done.body.place]).toEqual([n, n === 3, r.place]);
    expect((cup.points as number[]).reduce((a, b) => a + b, 0)).toBe((n + 1) * (15 + 12 + 10 + 8 + 6 + 4 + 2 + 1));
    if (n === 0) {
      // Sent twice: counted once, and the cup doesn't move.
      const twice = await post(h, 'cy', r.report);
      expect([twice.status, twice.body.result, twice.body.coins]).toEqual([200, 'duplicate', 0]);
      expect(gp.progress.cy.run?.race).toBe(1);
    }
  }
  expect(cup).toMatchObject({ done: true, won: true, place: 1, bonus: 5 });
  expect(gp.progress.cy).toMatchObject({ run: null, cups: { scrap: 1 } });
  // The 4th race (past the 8) earned coins but no hub points.
  expect(gp.points.filter((p) => p.player === 'cy')).toHaveLength(3);
  // Now Silver is open, but today's 8 are used: a new cup can't start.
  expect((await post(h, 'cy', { action: 'start', car: 'inferno', mode: 'cup', cup: 'scrap', tier: 1 })).body.code).toBe('done-today');
  gp.progress.cy.today = 0;

  // Time Trial: no crates (so no questions), the best lap kept as a ghost and handed back next time.
  const trial = await drive(h, gp, 'cy', { mode: 'trial' });
  expect([trial.begun.questions, trial.begun.ghost, trial.w.cars.length]).toEqual([[], null, 1]);
  expect(trial.done.body.result).toBe('best');
  const lap = trial.done.body.bestLap as number;
  expect(gp.progress.cy.laps.scrapyard).toBe(lap);
  const next = await post(h, 'cy', { action: 'start', car: 'mudlark', mode: 'trial' });
  const ghost = ghostLap(next.body.ghost as Ghost);
  expect([ghost?.carId, ghost?.steps, ghost?.at.length]).toEqual(['inferno', lap, lap]);

  // Eliminator: knock-outs at 30 s, 50 s, 70 s, then every 10 s; the server's replay ends when you're out and places
  // every car by when it went (cars still in ahead of anyone out).
  const elim = await drive(h, gp, 'cy', { mode: 'elim' });
  const order = elim.done.body.order as { place: number; finished: number }[];
  const outs = order.filter((c) => c.finished >= 0).map((c) => (c.finished - COUNTDOWN_STEPS) / 30).sort((a, b) => a - b);
  expect(outs.length).toBeGreaterThan(0);
  expect(outs.slice(0, 7)).toEqual([30, 50, 70, 80, 90, 100, 110].slice(0, Math.min(7, outs.length)));
  expect(elim.done.body.place).toBe(elim.place);
  const still = (c: { finished: number }) => c.finished < 0 ? Infinity : c.finished;
  for (const a of order) for (const b of order) if (still(a) > still(b)) expect(a.place).toBeLessThan(b.place);

  // Stage 8c, Salvage Hunt (salvage.ts): replayed to the same bolts, paid by them; right crate answers add time, no weapons.
  const hunt = await drive(h, gp, 'sal', { mode: 'salvage', track: 'canyon' });
  const S = hunt.w.salvage!;
  expect([hunt.done.status, hunt.done.body.bolts, hunt.done.body.coins]).toEqual([200, boltsFound(S), salvageCoins(boltsFound(S))]);
  expect(hunt.w.cars[hunt.you].item).toBe(-1);
  expect(S.ends).toBeGreaterThan(COUNTDOWN_STEPS + SALVAGE_SECONDS * 30);
  expect(hunt.done.body.place).toBe(boltsFound(S) === SALVAGE_BOLTS ? 1 : 4);

  // Test 8, the arena games (arena.ts): 3 minutes on a track, replayed by the server to the same place, scored by mode.
  for (const mode of ['derby', 'ffa', 'flag'] as const) {
    const g = await drive(h, gp, 'dee', { mode, track: 'docks' });
    expect([mode, g.done.status, g.done.body.result, g.done.body.place]).toEqual([mode, 200, 'saved', g.place]);
    const A = g.w.arena!;
    const ranked = placings(g.w);
    // Everyone stops at the whistle (a Derby you're out of ends for you when you go).
    expect(g.w.cars.every((c) => c.finished <= A.ends && (mode === 'derby' || c.finished === A.ends)), mode).toBe(true);
    if (mode === 'derby') {
      // Out cars have no lives left and sit behind every car still running.
      g.w.cars.forEach((c, k) => expect(c.out, `derby car ${k}`).toBe(A.lives[k] === 0));
      const firstOut = ranked.findIndex((k) => g.w.cars[k].out);
      if (firstOut >= 0) expect(ranked.slice(firstOut).every((k) => g.w.cars[k].out)).toBe(true);
    }
    if (mode === 'ffa') {
      expect(A.pts.reduce((x, y) => x + y, 0)).toBeGreaterThan(0);
      for (let i = 1; i < ranked.length; i++) expect(A.pts[ranked[i - 1]]).toBeGreaterThanOrEqual(A.pts[ranked[i]]);
    }
    if (mode === 'flag') {
      expect(A.score[0] + A.score[1]).toBeGreaterThan(0);
      expect(A.caps.reduce((x, y) => x + y, 0)).toBe(A.score[0] + A.score[1]);
      // The winning team is placed ahead of the losing one.
      if (A.score[0] !== A.score[1]) {
        const win = A.score[0] > A.score[1] ? 0 : 1;
        const team = ranked.map((k) => A.team[k]);
        expect(team.slice(0, 4).every((t) => t === win)).toBe(true);
      }
    }
  }
});

it('asks a literacy pupil on the crates and in the pit, pays the quick triple, and sends the answer only after a wrong one', async () => {
  const db = memoryServices();
  db.mathsContext = async () => ({ facts: [], focus: literacyFocus(), settings: {} });
  const handler = makeHandler(db);
  const start = await post(handler, 'ana', { action: 'start', car: 'inferno' });
  const seed = start.body.seed as number;
  const sent = start.body.questions as { literacy?: object }[];
  expect(sent.every((q) => q.literacy)).toBe(true);
  expect(JSON.stringify(sent)).not.toMatch(/"end"|"answer"|lit:/);
  const [q0, q1] = db.races[`ana:${seed}`].questions;
  const wrong = await post(handler, 'ana', { action: 'answer', seed, slot: 0, answer: q0.answer === 0 ? 1 : 0, ms: 900 });
  expect(wrong.body).toMatchObject({ right: false, end: q0.end });
  const right = await post(handler, 'ana', { action: 'answer', seed, slot: 1, answer: q1.answer, ms: 1000 });
  expect(right.body).toEqual({ right: true, quick: true, answer: q1.answer, kind: 'triple' });
  expect(db.answers[1].answers[0]).toMatchObject({ correct: true, key: expect.stringMatching(/^lit:/) });
});
