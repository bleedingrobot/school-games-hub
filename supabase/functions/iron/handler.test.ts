import { expect, it } from 'vitest';
import { botInput, makeBrain } from '../../../shared/iron/bot';
import { RACES_A_DAY, type ArmReport } from '../../../shared/iron/game';
import { decodeInput, encodeLog, inputCode, makeRecorder } from '../../../shared/iron/inputs';
import type { ArmKind } from '../../../shared/iron/items';
import { memoryServices } from '../../../shared/iron/memoryServices';
import { step } from '../../../shared/iron/physics';
import { newRace, placings, type RaceSetup } from '../../../shared/iron/race';
import { inputsFor } from '../../../shared/iron/replay';
import { parseFocus } from '../../../shared/maths/focus';
import { LADDER } from '../../../shared/maths/ladder';
import { markQuestion } from '../../../shared/maths/serverQuestions';
import { seeded } from '../../../shared/seededRandom';
import { makeHandler } from './handler';

type Db = ReturnType<typeof memoryServices>;
const post = (handler: ReturnType<typeof makeHandler>, who: string, body: object) =>
  handler(new Request('http://test/iron', { method: 'POST', headers: { Authorization: `Bearer pupil:${who}` }, body: JSON.stringify(body) }))
    .then(async (r) => ({ status: r.status, body: (await r.json()) as Record<string, unknown> }));
const answerOf = (db: Db, who: string, seed: number, slot: number) => markQuestion(db.races[`${who}:${seed}`].questions[slot])!.answer;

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
});

it('marks crates once, replays the race with its weapons, refuses other pupils’ races and a 9th race today', async () => {
  const db = memoryServices({ now: () => Date.UTC(2026, 11, 2, 0) });
  const handler = makeHandler(db);
  expect((await post(handler, 'ana', { action: 'load' })).body.left).toBe(RACES_A_DAY);
  const start = await post(handler, 'ana', { action: 'start', car: 'bigstomp' });
  const seed = start.body.seed as number;
  const setup = start.body.setup as RaceSetup;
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
  // Switched off: nothing.
  db.switches.enabled = false;
  expect((await post(handler, 'ana', { action: 'load' })).body.code).toBe('off');
  expect((await handler(new Request('http://test/iron', { method: 'POST', body: '{}' }))).status).toBe(401);
});
