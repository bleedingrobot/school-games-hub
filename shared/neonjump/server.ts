/**
 * What the `neonjump` server function does with a request from a signed-in pupil (docs/plans/neonjump/CONTRACT.md
 * "Server"). The Deno function (supabase/functions/neonjump/handler.ts) checks the sign-in and the rate first, then calls
 * `handleNeonJump` with services backed by the database; the preview calls it with services kept in the browser
 * (memoryServices.ts), so both run exactly the same rules. Built like Toon Flap (shared/toonflap/server.ts).
 *
 * Actions (`body.type`; `body.action` works too):
 *   load      -> LoadReply      progress, the class's switches, the NZ day, what opens tomorrow, point runs left
 *   start     {level, gentle} -> StartReply   a fresh seed and the run's questions from the pupil's own focus (way A):
 *             one per station, one short confidence fact per door group (with its door labels; the right lane comes from
 *             the seed) and the boss questions. The questions are kept with the run; the browser gets only what to show.
 *   answer    {seed, slot, value, ms} -> AnswerReply   marks a station or boss answer once and records it (boss answers in order)
 *   door      {seed, group, lane} -> DoorReply   marks a door group once as the robot goes through a door (for the
 *             "Shortcut!" banner): right when `lane` is the seed's right lane. A second call for the same group, with any lane,
 *             gets 200 with the first mark and `again: true`, so probing every lane tells a pupil nothing new. The answer
 *             is recorded here (once `${seed}:${slot}`); finish records only the door groups never marked here.
 *   finish    {seed, inputs} -> FinishReply   replays the inputs with the kept boss marks (it must reach the portal, no faster
 *             than real time allows), counts the items, doors and stations itself, works out the time and medal, saves
 *             the run with the new progress, records the door answers, gives points for the day's first point runs
 *   workshop  {buy} | {wear: {slot, id}} -> WorkshopReply   buys or wears a look
 *   guide     -> WorkshopReply   the guided first go is done (progress.guideDone = true), saved like a Workshop change
 *
 * Nothing that counts comes from the browser: not the time, the items, the lanes, the answers or the boss hits.
 *
 * Exports (keep stable): handleNeonJump, NeonJumpServices, Settings, MathsContext, Saved, unplayed, KeptRun,
 * FinishedRun, RunsToday, Reply, DoorSign, LoadReply, StartReply, AnswerReply, FinishReply, WorkshopReply,
 * DoorReply, makeRunQuestions, fitsSign.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { literacyFact, type LiteracyEnd } from '../literacy/show';
import { readyLevel } from '../maths/selector';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question, SkillPack } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { addRun, buyLook, emptyProgress, levelOpen, nextStep, opensTomorrow, replayBitsLeft, wearLook, type LookSlot, type Progress, type Unlocks } from './collection';
import { turnsToday } from '../unlimited';
import { POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, SIGN_SECONDS, STEPS_PER_SECOND } from './config';
import { decodeInputs, medalFor, replayRun, scoreRun, type Medal, type Score } from './engine';
import { buildCourse, levelById, levelByN, type Course } from './levels';
import { doorLabels, doorsRight, rightLanes, slotPlan } from './maths';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`neonjump_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  /** "Unlimited today" for Neon Jump (isUnlimitedFor(unlimited_days, 'neonjump')): the next level opens straight away. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: two new levels and twice the goes today (never set on an unlimited day). */
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A run as it's kept: everything needed to mark and replay it. */
export interface KeptRun {
  /** Level id, "1" to "10". */
  level: string;
  gentle: boolean;
  maths: boolean;
  /** Every question by slot: stations, then doors, then boss (maths.ts slotPlan). */
  questions: Question[];
  /** Each door group's labels, top lane first. */
  labels: number[][];
  /** Each station or boss answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished run as it's saved (the database's neonjump_finish arguments). */
export interface FinishedRun {
  inputs: string;
  seconds: number;
  medal: Medal;
  bumps: number;
  stationsRight: number;
  doorsRight: number;
  /** Bits this run earned (picked up + stomps + right doors). */
  bits: number;
  /** Data chips touched this run (0 to 3), and the gear. */
  chips: number;
  gear: boolean;
}

export interface RunsToday {
  started: number;
  finished: number;
  wins: number;
}

export interface NeonJumpServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Runs this pupil started and finished on this NZ day. */
  runsToday(player: string, day: string): Promise<RunsToday | 'busy'>;
  /** Keeps a new run (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, run: Omit<KeptRun, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's runs by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptRun | null | 'busy'>;
  /** Marks an answer once. False if that slot was already marked or the run is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open run with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedRun): Promise<boolean | 'busy'>;
  /** Saves progress after a Workshop buy or wear. False if the version moved on. */
  saveWorkshop(player: string, version: number, progress: Progress): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). A failure is only logged. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Points inside the hub's daily cap (once per `once`). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** Achievements are checked again. A failure is only logged. */
  progressChanged(player: string): Promise<void>;
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

export interface LoadReply {
  enabled: boolean;
  maths: boolean;
  unlimited: boolean;
  /** A Double Turns Day: two new levels and twice the goes today. */
  double?: boolean;
  progress: Progress;
  /** The NZ day (YYYY-MM-DD). */
  today: string;
  opensTomorrow: boolean;
  nextStep: string;
  /** Finishes left today that still earn hub points, and bits replays can still bank today. */
  pointRunsLeft: number;
  /** Goes left today (twice as many on a Double Turns Day; null: Unlimited today). */
  goesLeft: number | null;
  bitsLeftToday: number;
}

/** A door group's sign as the browser sees it: the sum and the number on each door (top lane first). */
export interface DoorSign {
  slot: number;
  group: number;
  parts: string[];
  spoken: string;
  labels: number[];
  /** Literacy: what each door shows ("igh"), as its labels are then the numbers of the choices. */
  names?: string[];
}

export interface StartReply {
  seed: string;
  level: string;
  gentle: boolean;
  maths: boolean;
  /** One question per station, in station order (slot = station index). */
  stations: PublicQuestion[];
  doors: DoorSign[];
  /** The boss questions in the order the pad asks them (slots bossBase …). */
  boss: PublicQuestion[];
  bossBase: number;
  bossCount: number;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** Sent again: the first mark stands. */
  again?: boolean;
  /** A wrong literacy answer at a station or boss pad: the answer and why. */
  end?: LiteracyEnd;
}

/** The `door` reply: `{correct, answer}`, plus `again: true` when the group was already marked (the first mark stands). */
export type DoorReply = AnswerReply;

export interface FinishReply {
  valid: true;
  score: Score;
  medal: Medal;
  items: { bits: number; bitsOf: number; chips: boolean[]; chipsOf: number; gear: boolean; cores: number; stomps: number };
  /** Each station reached: was its answer right. */
  stations: boolean[];
  /** `text`: a literacy door's finished word. */
  doors: Array<{ parts: string[]; answer: number; right: number; picked: number | null; text?: string }>;
  boss: { hits: number; beaten: boolean } | null;
  unlocks: Unlocks;
  progress: Progress;
}

export interface WorkshopReply {
  progress: Progress;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });

/** A question short enough for a door sign read while running: no instructions, no picture labels, a plain number answer. */
export function fitsSign(q: Question | null | undefined): q is Question {
  if (!q || q.prompt || q.choiceLabels || q.figure || !markQuestion(q)) return false;
  if (!Number.isFinite(q.answer) || q.answer < 0 || Math.round(q.answer * 100) !== q.answer * 100) return false;
  return q.parts.join(' ').length <= 16 && !q.parts.some((p) => p.includes('/'));
}

function confidence(pack: SkillPack, s: MathsQuestionSettings): Question | null {
  const ctx = { enabledTables: s.enabledTables, division: s.division, missingFactor: s.missingFactor, multipleChoice: false, boxes: [3, 4] };
  if (pack instanceof TimesTables) return pack.nextQuestion({ level: readyLevel(pack.stats(), s.enabledTables), ...ctx });
  return pack.nextQuestion(ctx);
}

/**
 * A run's questions by slot: one per station from the focus pack as it comes (60% focus, 30% review, 10% stretch), one
 * per door group from the pupil's confidence builders that fits a sign (falling back to any that fits), then the boss
 * questions from the pack. Every one can be marked.
 */
export function makeRunQuestions(context: MathsContext, course: Course, random: () => number): Question[] {
  const plan = slotPlan(course);
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const seen = new Set<string>();
  const fromPack = (count: number, into: Question[]) => {
    const start = into.length;
    for (let tries = 0; into.length - start < count && tries < count * 10; tries++) {
      const q = pickSpaceQuestion(pack, context.settings);
      if (!q || !markQuestion(q)) continue;
      if (seen.has(q.factKey) && tries < count * 6) continue;
      seen.add(q.factKey);
      into.push({ ...q, id: into.length });
    }
    while (into.length - start < count) into.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: into.length });
  };
  const out: Question[] = [];
  fromPack(plan.stations, out);
  for (let g = 0; g < plan.doors; g++) {
    if (pack.doorQuestion) {
      out.push({ ...pack.doorQuestion(course.doors[g].lanes.length), id: out.length });
      continue;
    }
    let q: Question | null = null;
    for (let tries = 0; tries < 12 && !fitsSign(q); tries++) q = tries < 6 ? confidence(pack, context.settings) : pickSpaceQuestion(pack, context.settings);
    if (!fitsSign(q)) q = new TimesTables().nextQuestion({ level: 1, multipleChoice: false });
    out.push({ ...(q as Question), id: out.length });
  }
  fromPack(plan.boss, out);
  return out;
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const SLOTS: readonly LookSlot[] = ['visor', 'antenna', 'trail', 'shell'];

function levelFrom(v: unknown) {
  if (typeof v === 'string') return levelById(v);
  if (typeof v === 'number' && Number.isInteger(v)) return levelByN(v);
  return undefined;
}

export async function handleNeonJump(services: NeonJumpServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const today = () => nzDate(new Date(services.now()));

  if (action === 'load') {
    const day = today();
    const [settings, saved, runs] = await Promise.all([services.settings(player), services.load(player), services.runsToday(player, day)]);
    if (!settings || saved === 'busy' || runs === 'busy') return busy();
    const unlimited = settings.unlimited === true;
    const double = !unlimited && settings.double === true;
    const reply: LoadReply = {
      enabled: settings.enabled, maths: settings.maths, unlimited, double, progress: saved.progress, today: day,
      opensTomorrow: opensTomorrow(saved.progress, day, unlimited, double), nextStep: nextStep(saved.progress, day, unlimited, double),
      pointRunsLeft: Math.max(0, POINT_RUNS_A_DAY - runs.finished), bitsLeftToday: replayBitsLeft(saved.progress, day),
      goesLeft: unlimited ? null : Math.max(0, turnsToday(RUNS_A_DAY, double) - runs.started),
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Neon Jump isn’t switched on for your class yet.', code: 'off' } };
  const unlimited = settings.unlimited === true;
  const double = !unlimited && settings.double === true;

  if (action === 'guide') {
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    const next: Progress = { ...saved.progress, guideDone: true };
    const done = await services.saveWorkshop(player, saved.version, next);
    if (done === 'busy') return busy();
    if (!done) return { status: 409, body: { error: 'Try again.', code: 'again' } };
    const reply: WorkshopReply = { progress: next };
    return ok(reply);
  }

  if (action === 'workshop') {
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    let next;
    if (typeof body.buy === 'string') next = buyLook(saved.progress, body.buy);
    else if (body.wear && typeof body.wear === 'object') {
      const { slot, id } = body.wear as Record<string, unknown>;
      if (!SLOTS.includes(slot as LookSlot) || (id !== null && typeof id !== 'string')) return bad();
      next = wearLook(saved.progress, slot as LookSlot, id as string | null);
    } else return bad();
    if ('refused' in next) {
      const why = { unknown: 'That isn’t in the Workshop.', locked: 'That one isn’t unlocked yet.', owned: 'You have that already.', 'not-owned': 'Buy that first.', bits: 'Not enough bits yet.', gears: 'Not enough golden gears yet.' }[next.refused];
      return { status: 409, body: { error: why, code: next.refused } };
    }
    const saved2 = await services.saveWorkshop(player, saved.version, next);
    if (saved2 === 'busy') return busy();
    if (!saved2) return { status: 409, body: { error: 'Try again.', code: 'again' } };
    const reply: WorkshopReply = { progress: next };
    return ok(reply);
  }

  if (action === 'start') {
    const def = levelFrom(body.level);
    if (!def) return bad();
    const gentle = body.gentle === true;
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    if (!levelOpen(saved.progress, def.n, today(), unlimited, double)) {
      return { status: 409, body: { error: 'That level isn’t open yet. One new level opens each day.', code: 'locked' } };
    }
    if (!unlimited) {
      const runs = await services.runsToday(player, today());
      if (runs === 'busy') return busy();
      if (runs.started >= turnsToday(RUNS_A_DAY, double)) {
        return { status: 409, body: { error: `That’s your ${turnsToday(RUNS_A_DAY, double)} goes for today. Come back tomorrow!`, code: 'turns' } };
      }
    }
    const course = buildCourse(def, gentle);
    const seed = seedText(services.random);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeRunQuestions(context, course, services.random);
    }
    const plan = slotPlan(course);
    const right = rightLanes(course, seed);
    const labels = course.doors.map((d, i) => {
      const q = questions[plan.stations + i];
      return q ? doorLabels(q.answer, d.lanes.length, right[i], seed, q.choices) : [];
    });
    const kept = await services.start(player, seed, { level: def.id, gentle, maths: settings.maths, questions, labels });
    if (kept === 'busy') return busy();
    if (!kept) return { status: 409, body: { error: 'Try again.', code: 'again' } };
    const reply: StartReply = {
      seed,
      level: def.id,
      gentle,
      maths: settings.maths,
      stations: questions.slice(0, plan.stations).map((q, slot) => publicQuestion(q, slot)),
      doors: settings.maths
        ? course.doors.map((d, i) => {
          const q = questions[plan.stations + i];
          return { slot: d.slot, group: d.i, parts: q?.parts ?? [], spoken: q?.spoken ?? '', labels: labels[i], ...(q?.literacy ? { names: labels[i].map((l) => q.choiceLabels?.[l] ?? '') } : {}) };
        })
        : [],
      boss: questions.slice(plan.bossBase).map((q, i) => publicQuestion(q, plan.bossBase + i)),
      bossBase: plan.bossBase,
      bossCount: settings.maths ? plan.boss : 0,
    };
    return ok(reply);
  }

  // Show me on a literacy question asks for the answer and why; it is never marked by that.
  if (action === 'answer' || action === 'show') {
    const { seed, slot, value, ms } = body;
    const show = action === 'show';
    if (!isSeed(seed) || !Number.isInteger(slot) || (!show && (typeof value !== 'number' || !Number.isFinite(value)))) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    const def = levelById(run.level);
    if (!def || !run.maths) return bad();
    const plan = slotPlan(buildCourse(def, run.gentle));
    const n = slot as number;
    const isStation = n >= 0 && n < plan.stations;
    const isBoss = n >= plan.bossBase && n < plan.bossBase + plan.boss;
    if (!isStation && !isBoss) return bad();
    // The pad asks the boss questions in order, and the replay uses them in order: no skipping ahead.
    if (isBoss) for (let k = plan.bossBase; k < n; k++) if (!(String(k) in run.marks)) return { status: 409, body: { error: 'Answer the boss questions in order.', code: 'order' } };
    if (show) return run.questions[n]?.end ? ok({ ...run.questions[n].end }) : bad();
    const marked = markQuestion(run.questions[n]);
    if (!marked) return bad();
    const right = sameAnswer(value as number, marked.answer);
    const claimed = await services.claim(player, seed, n, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const again: AnswerReply = { correct: run.marks[String(n)] ?? false, answer: marked.answer, again: true, ...endIfWrong(run.questions[n], run.marks[String(n)] ?? false) };
      return ok(again);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value as number }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(run.questions[n], right) };
    return ok(reply);
  }

  if (action === 'door') {
    const { seed, group, lane } = body;
    if (!isSeed(seed) || !Number.isInteger(group) || !Number.isInteger(lane)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    const def = levelById(run.level);
    if (!def || !run.maths) return bad();
    if (!run.open) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const course = buildCourse(def, run.gentle);
    const g = group as number;
    const l = lane as number;
    const door = course.doors[g];
    if (!door || l < 0 || l >= door.lanes.length) return bad();
    const marked = markQuestion(run.questions[door.slot]);
    if (!marked) return bad();
    const right = l === rightLanes(course, seed)[g];
    const claimed = await services.claim(player, seed, door.slot, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const again: DoorReply = { correct: run.marks[String(door.slot)] ?? false, answer: marked.answer, again: true };
      return ok(again);
    }
    await services.recordAnswers(player, `${seed}:${door.slot}`, [
      { key: marked.key, correct: right, ms: SIGN_SECONDS * 1000, at: services.now(), ...(right ? {} : { given: run.labels[g]?.[l] }) },
    ]);
    const reply: DoorReply = { correct: right, answer: marked.answer };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed } = body;
    if (!isSeed(seed) || typeof body.inputs !== 'string') return bad();
    const masks = decodeInputs(body.inputs);
    if (!masks) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), services.load(player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const def = levelById(run.level);
    if (!def) return bad();
    const course = buildCourse(def, run.gentle);
    const plan = slotPlan(course);
    const bossRight = Array.from({ length: plan.boss }, (_, i) => run.marks[String(plan.bossBase + i)] === true);
    const replay = replayRun(course, masks, bossRight, { maths: run.maths });
    if (!replay.valid) return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'not-done' } };
    const s = replay.state;
    // Real time can't be shorter than the running (docking only adds time), so a made-up run can't be quicker than playing.
    if (services.now() - run.startedAt < (s.t / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'too-fast' } };
    }
    const right = rightLanes(course, seed);
    const stations = course.stations.filter((st) => s.docked[st.i]).map((st) => run.maths && run.marks[String(st.i)] === true);
    const stationsRight = stations.filter(Boolean).length;
    // A door counts only if the replay crossed it in the right lane and, when the door action marked it, that mark was right.
    const doorMark = (i: number): boolean | undefined => run.marks[String(course.doors[i].slot)];
    const doorsOk = run.maths ? doorsRight(s.doors.map((p, i) => (doorMark(i) === false ? null : p)), right) : 0;
    const score = scoreRun(s, { stationsRight, doorsRight: doorsOk });
    const medal = medalFor(course, score.seconds, run.maths, run.gentle);
    const day = today();
    const runs = await services.runsToday(player, day);
    const record = {
      level: def.id, maths: run.maths, gentle: run.gentle, seconds: score.seconds, medal, bumps: s.bumps, stationsRight, doorsRight: doorsOk,
      bitsGot: s.bits, stomps: s.stomps, chips: s.chips, gear: s.gear,
    };
    // Finishing any run ends the guided first go. If the save moved on meanwhile (the Workshop or the guide in another
    // tab saved first), load it again and redo the sum, so a finished run is never lost to a version clash.
    let current = saved;
    let added = addRun({ ...current.progress, guideDone: true }, record, day, unlimited, double);
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, {
        inputs: body.inputs, seconds: score.seconds, medal, bumps: s.bumps, stationsRight, doorsRight: doorsOk,
        bits: added.unlocks.bitsEarned, chips: s.chips.filter(Boolean).length, gear: s.gear,
      });
      if (done === 'busy') return busy();
      if (done) break;
      const [again, fresh] = await Promise.all([services.run(player, seed), services.load(player)]);
      if (again === 'busy' || fresh === 'busy') return busy();
      if (!again || !again.open || tries >= 2) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
      current = fresh;
      added = addRun({ ...current.progress, guideDone: true }, record, day, unlimited, double);
    }
    // The doors count as maths answers too (picked while running, so counted as steady, not quick), unless the door
    // action already recorded them.
    if (run.maths) {
      const answers: FactAnswer[] = [];
      course.doors.forEach((d, i) => {
        const marked = markQuestion(run.questions[d.slot]);
        const picked = s.doors[i];
        if (marked && picked !== null && doorMark(i) === undefined) {
          const good = picked === right[i];
          answers.push({ key: marked.key, correct: good, ms: SIGN_SECONDS * 1000, at: services.now(), ...(good ? {} : { given: run.labels[i]?.[picked] }) });
        }
      });
      if (answers.length) await services.recordAnswers(player, `${seed}:doors`, answers);
    }
    const finishedToday = runs === 'busy' ? POINT_RUNS_A_DAY : runs.finished;
    if (finishedToday < POINT_RUNS_A_DAY) {
      const points = POINTS.finish + (added.unlocks.firstFinish ? POINTS.firstFinish : 0) + (added.unlocks.newGold ? POINTS.newGold : 0);
      await services.awardPoints(player, points, `neonjump:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true,
      score,
      medal,
      items: { bits: s.bits, bitsOf: course.bitsOf, chips: [...s.chips], chipsOf: course.chipsOf, gear: s.gear, cores: s.cores, stomps: s.stomps },
      stations,
      doors: course.doors.map((d, i) => {
        const q = run.questions[d.slot];
        return {
          parts: q?.parts ?? [], answer: q?.answer ?? NaN, right: right[i], picked: s.doors[i],
          ...(q?.literacy ? { text: literacyFact(q.parts[0], q.choiceLabels?.[q.answer] ?? '') } : {}),
        };
      }),
      boss: s.boss ? { hits: s.boss.hits, beaten: s.boss.beaten } : null,
      unlocks: added.unlocks,
      progress: added.progress,
    };
    return ok(reply);
  }

  return bad();
}
