/**
 * What the `toonflap` server function does with a request from a signed-in pupil (docs/TOON-FLAP-PLAN.md, stage F.3). The
 * function (supabase/functions/toonflap/handler.ts) checks the sign-in and the rate first; the preview's trial backend
 * calls this with services kept in the browser (memoryServices.ts), so both run exactly the same rules. Built like
 * Robin's Berry Basket (shared/robin/server.ts).
 *
 *   load    the pupil's progress (levels, medals, flyers, trails, potions), their flyer and trail, the class's switches and the NZ day (one new level opens a day);
 *   picks   saves the flyer and trail (only ones the pupil has unlocked), and Flyer Workshop looks (colour, hat, sticker);
 *   start   makes the run's questions from the pupil's own focus (way A) with a fresh seed and keeps them: one per check,
 *           and a short confidence-builder fact per answer sign (with its gap labels; the right gap comes from the seed);
 *           the browser gets only what to show;
 *   answer  marks a check's answer once and records it;
 *   finish  replays the flaps on the kept run (it must reach the nest, no faster than real time allows), marks the answer
 *           gaps from the replay, works out the time and medal, saves the run with the new progress (unlocks, potions)
 *           and gives points for the first runs of the day.
 *   Limits (James, 20 Nov 2026): 10 level wins a day and 2 Sky Dash goes a day (config.ts); the teacher's
 *           "Unlimited today" lifts both. A break is still suggested after 30 runs.
 *   dash    starts a Sky Dash (open after level 5): its own course from the seed, one question per check (stage F.7);
 *   dash-finish  replays the dash with the server's marks (a right check is a spare feather) and the potion if one was
 *           brought and held, saves the walls flown past, the season best for the class board, and points;
 *   board   the class's Sky Dash board this season: the top ten and your own place.
 *   cup     the Weekly Cup (cup.ts): this week's 3 levels, the class board and your times; a closed week's Toon Cups are
 *           given out here (once a week, for the whole school). A finished level flight on a Cup level counts by itself.
 *
 * Nothing that counts comes from the browser: not the time, the gaps flown through, the checks, or the potions held.
 */
import { literacyFact } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { readyLevel } from '../maths/selector';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question, SkillPack } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { addDash, addRun, emptyProgress, flyersUnlocked, levelOpen, skyDashOpen, trailsUnlocked, type Progress, type Unlocks } from './collection';
import { turnsToday } from '../unlimited';
import { BREAK_AFTER_RUNS, DASH_POINTS, DASHES_A_DAY, WINS_A_DAY, POINT_RUNS_A_DAY, POINTS, SIGN_SECONDS, STEPS_PER_SECOND } from './config';
import { buildDashCourse, dashWalls, replayDash } from './dash';
import { decodeFlaps, medalFor, presentsGot, replayRun, scoreRun, type Medal, type Score } from './engine';
import { buildCourse, inSeason, isBoss, isSeasonal, levelById, seasonWords, type Course } from './levels';
import { lookAllowed, type Look } from './workshop';
import { cupLevels, cupNow, cupOpen, weekBefore, type CupBoard } from './cup';
import { gapLabels, gapsRight, rightGaps, slotPlan } from './maths';

export interface Picks {
  flyer: string;
  trail: string | null;
  /** Flyer Workshop: each unlocked flyer's colour, hat and sticker (missing: none dressed). */
  looks?: Record<string, Look>;
}

export interface Saved {
  progress: Progress;
  picks: Picks;
  /** Goes up by one on every save; a save is kept only if it still matches (0: never played). */
  version: number;
}

export const unplayed = (): Saved => ({ progress: emptyProgress(), picks: { flyer: 'fantail', trail: null }, version: 0 });

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch: anything but 'off' means checks ask questions and answer gaps have numbers. */
  maths: boolean;
  /** Pause at each answer sign until Go: on for levels 3 to 5 unless the teacher turns it off. */
  readTime: boolean;
  /** The teacher's "Unlimited today" switch for Toon Flap: the daily wins and dashes are lifted. Missing means off. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: twice the daily wins and dashes (an unlimited day beats it). Missing means off. */
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A run as it's kept: everything needed to mark and replay it. */
export interface KeptRun {
  level: string;
  gentle: boolean;
  maths: boolean;
  questions: Question[];
  /** The numbers on each answer wall's gaps (bottom to top). */
  labels: number[][];
  /** Each check marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

export interface FinishedRun {
  flaps: string;
  seconds: number;
  medal: Medal;
  bumps: number;
  checksRight: number;
  gapsRight: number;
  potion: boolean;
}

/** A finished Sky Dash, as it's saved. */
export interface FinishedDash {
  flaps: string;
  /** Flying seconds. */
  seconds: number;
  walls: number;
  bumps: number;
  checksRight: number;
  potion: boolean;
}

/** One line of the class's Sky Dash board. */
export interface BoardRow {
  place: number;
  name: string;
  walls: number;
  me: boolean;
}

export interface DashBoard {
  rows: BoardRow[];
  /** Your own line, even when you're not in the top ten (null: no dash this season). */
  mine: BoardRow | null;
}

export interface RunsToday {
  started: number;
  finished: number;
  wins: number;
  dashes: number;
}

/** Wins and Sky Dash goes left today (null: Unlimited today is on). */
export interface TurnsLeft {
  winsLeft: number | null;
  dashesLeft: number | null;
}

export function turnsLeft(today: RunsToday, unlimited: boolean, double = false): TurnsLeft {
  if (unlimited) return { winsLeft: null, dashesLeft: null };
  return { winsLeft: Math.max(0, turnsToday(WINS_A_DAY, double) - today.wins), dashesLeft: Math.max(0, turnsToday(DASHES_A_DAY, double) - today.dashes) };
}

export interface ToonFlapServices {
  now(): number;
  random(): number;
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Runs this pupil started and finished on this NZ day; `wins` are levels finished, `dashes` Sky Dashes started. */
  runsToday(player: string, day: string): Promise<RunsToday | 'busy'>;
  /** Keeps a new run (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, run: Omit<KeptRun, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's runs by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptRun | null | 'busy'>;
  /** Marks a check once. False if that slot was already marked or the run is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open run with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedRun): Promise<boolean | 'busy'>;
  savePicks(player: string, picks: Picks): Promise<boolean | 'busy'>;
  /**
   * Closes an open dash with its result, saves the progress and keeps the season best for the board, together. Says the
   * season best before this dash (0: none yet). False if it was closed or the version moved on.
   */
  dashFinish(player: string, seed: string, version: number, progress: Progress, result: FinishedDash): Promise<{ before: number } | false | 'busy'>;
  /** The class's Sky Dash board this season (pupils only). */
  board(player: string): Promise<DashBoard | 'busy'>;
  /** Keeps a pupil's best time on a Weekly Cup level this week (week = its Monday). */
  cupSave(player: string, week: string, level: string, seconds: number): Promise<void>;
  /** The class's Weekly Cup board for a week, and this pupil's own times. */
  cupBoard(player: string, week: string, levels: string[]): Promise<Pick<CupBoard, 'rows' | 'mine' | 'times'> | 'busy'>;
  /** Gives a closed week's Toon Cups to each class's top 3 (safe to call again). A failure is only logged. */
  cupAwards(week: string, levels: string[]): Promise<void>;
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

/** An answer sign as the browser sees it: the sum to show and the number on each gap. */
export interface GapSign {
  slot: number;
  parts: string[];
  spoken: string;
  labels: number[];
  /** A literacy sign: what each gap says. */
  names?: string[];
}

export interface StartReply extends TurnsLeft {
  seed: string;
  level: string;
  gentle: boolean;
  maths: boolean;
  checks: PublicQuestion[];
  signs: GapSign[];
  readTime: boolean;
}

export interface DashFinishReply {
  walls: number;
  seconds: number;
  feathersUsed: number;
  potionUsed: boolean;
  /** A new best this season (the board's), and ever (the pupil's own). */
  seasonBest: boolean;
  newBest: boolean;
  best: number;
  progress: Progress;
  board: DashBoard | null;
}

export interface FinishReply {
  valid: boolean;
  score: Score;
  medal: Medal;
  unlocks: Unlocks;
  progress: Progress;
  signs: Array<{ parts: string[]; answer: number; right: number; picked: number | null; /** A literacy sign's finished word. */ text?: string }>;
  /** Presents grabbed and on the course (levels with presents only). */
  presents?: { got: number; of: number };
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });

/** A question short enough for a sign read while flying: no instructions, no picture labels, a plain number answer. */
export function fitsSign(q: Question | null | undefined): q is Question {
  if (!q || q.prompt || q.choiceLabels || !markQuestion(q)) return false;
  if (!Number.isFinite(q.answer) || q.answer < 0 || Math.round(q.answer * 100) !== q.answer * 100) return false;
  return q.parts.join(' ').length <= 16 && !q.parts.some((p) => p.includes('/'));
}

function confidence(pack: SkillPack, s: MathsQuestionSettings): Question | null {
  const ctx = { enabledTables: s.enabledTables, division: s.division, missingFactor: s.missingFactor, multipleChoice: false, boxes: [3, 4] };
  if (pack instanceof TimesTables) return pack.nextQuestion({ level: readyLevel(pack.stats(), s.enabledTables), ...ctx });
  return pack.nextQuestion(ctx);
}

/**
 * A run's questions: one per check from the focus pack as it comes (60% focus, 30% review, 10% stretch), then one per
 * answer sign from the pupil's confidence builders that fits a sign (falling back to any that fits). Every one can be marked.
 */
export function makeRunQuestions(context: MathsContext, course: Course, random: () => number): Question[] {
  const plan = slotPlan(course);
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const out: Question[] = [];
  const seen = new Set<string>();
  for (let tries = 0; out.length < plan.checks && tries < plan.checks * 10; tries++) {
    const q = pickSpaceQuestion(pack, context.settings);
    if (!q || !markQuestion(q)) continue;
    if (seen.has(q.factKey) && tries < plan.checks * 6) continue;
    seen.add(q.factKey);
    out.push({ ...q, id: out.length });
  }
  for (let g = 0; g < plan.gaps; g++) {
    // Literacy: a short word with a gap on the sign, a few letters on each gap (every wall with a sign has the same number).
    if (pack.doorQuestion) {
      out.push({ ...pack.doorQuestion(course.walls[course.signs[g].wall].gaps.length), id: out.length });
      continue;
    }
    let q: Question | null = null;
    for (let tries = 0; tries < 12 && !fitsSign(q); tries++) q = tries < 6 ? confidence(pack, context.settings) : pickSpaceQuestion(pack, context.settings);
    if (!fitsSign(q)) q = new TimesTables().nextQuestion({ level: 1, multipleChoice: false });
    if (q) out.push({ ...q, id: out.length });
  }
  return out;
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const isFlyer = (v: unknown): v is string => typeof v === 'string' && /^[a-z-]{2,30}$/.test(v);

/** The saved flyer and trail, or the fantail and no trail if they aren't unlocked (any more: unlocks got harder on 11 Nov 2026). */
function keptPicks(saved: Saved, today: string): Picks {
  const flyer = flyersUnlocked(saved.progress, today).includes(saved.picks.flyer) ? saved.picks.flyer : 'fantail';
  const trail = saved.picks.trail !== null && trailsUnlocked(saved.progress).includes(saved.picks.trail) ? saved.picks.trail : null;
  const flyers = flyersUnlocked(saved.progress, today);
  const looks = Object.fromEntries(Object.entries(saved.picks.looks ?? {}).filter(([id, l]) => flyers.includes(id) && lookAllowed(saved.progress, l)));
  return { flyer, trail, ...(Object.keys(looks).length ? { looks } : {}) };
}

export async function handleToonFlap(services: ToonFlapServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.action;
  if (action === 'load') {
    const day = nzDate(new Date(services.now()));
    const [settings, saved, today] = await Promise.all([services.settings(player), services.load(player), services.runsToday(player, day)]);
    if (!settings || saved === 'busy' || today === 'busy') return busy();
    return { status: 200, body: { enabled: settings.enabled, maths: settings.maths, readTime: settings.readTime, progress: saved.progress, picks: keptPicks(saved, day), today: day, ...turnsLeft(today, settings.unlimited === true, settings.double === true) } };
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Toon Flap isn’t switched on for your class yet.', code: 'off' } };

  if (action === 'picks') {
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    const flyer = body.flyer;
    const trail = body.trail === null ? null : body.trail;
    if (!isFlyer(flyer) || (trail !== null && !isFlyer(trail))) return bad();
    const unlocked = flyersUnlocked(saved.progress, nzDate(new Date(services.now())));
    if (!unlocked.includes(flyer) || (trail !== null && !trailsUnlocked(saved.progress).includes(trail))) {
      return { status: 409, body: { error: 'That one isn’t unlocked yet.', code: 'locked' } };
    }
    // Workshop looks: missing keeps the saved ones; each must be for an unlocked flyer and made of unlocked things.
    let looks = saved.picks.looks;
    if (body.looks !== undefined) {
      if (!body.looks || typeof body.looks !== 'object' || Array.isArray(body.looks)) return bad();
      const sent = Object.entries(body.looks as Record<string, unknown>);
      if (sent.length > 60) return bad();
      for (const [id, look] of sent) {
        if (!unlocked.includes(id) || !lookAllowed(saved.progress, look)) return { status: 409, body: { error: 'That one isn’t unlocked yet.', code: 'locked' } };
      }
      looks = Object.fromEntries(sent.filter(([, l]) => Object.keys(l as object).length > 0)) as Record<string, Look>;
    }
    const picks: Picks = { flyer, trail, ...(looks && Object.keys(looks).length ? { looks } : {}) };
    const ok = await services.savePicks(player, picks);
    if (ok === 'busy') return busy();
    if (body.looks !== undefined) await services.progressChanged(player); // Workshop Wizard
    return { status: 200, body: { picks } };
  }

  if (action === 'start') {
    const def = typeof body.level === 'string' ? levelById(body.level) : undefined;
    if (!def) return bad();
    const gentle = body.gentle === true;
    const [saved, today] = await Promise.all([services.load(player), services.runsToday(player, nzDate(new Date(services.now())))]);
    if (saved === 'busy' || today === 'busy') return busy();
    if (isSeasonal(def) && !inSeason(def, nzDate(new Date(services.now())))) return { status: 409, body: { error: `${def.name} is a special level for ${seasonWords(def)}.`, code: 'locked' } };
    if (!levelOpen(saved.progress, def.n, nzDate(new Date(services.now())))) {
      const why = isSeasonal(def) ? 'Finish Toon Garden first, then this special level opens.'
        : isBoss(def) ? `Finish ${levelById(def.boss!.after)?.name ?? 'the level before'} first, then ${def.name} comes out to fight.`
          : 'That level isn’t open yet. One new level opens each day.';
      return { status: 409, body: { error: why, code: 'locked' } };
    }
    if (today.started >= BREAK_AFTER_RUNS) return { status: 429, body: { error: 'Time for a break? Your wings need a rest. Come back tomorrow!', code: 'break' } };
    if (!settings.unlimited && today.wins >= turnsToday(WINS_A_DAY, settings.double === true)) return { status: 429, body: { error: `That’s ${turnsToday(WINS_A_DAY, settings.double === true)} wins today. Great flying! Come back tomorrow.`, code: 'done-today' } };
    const course = buildCourse(def, gentle);
    const seed = seedText(services.random);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeRunQuestions(context, course, services.random);
    }
    const plan = slotPlan(course);
    const right = rightGaps(course, seed);
    const labels = course.signs.map((sign, i) => {
      const q = questions[plan.checks + i];
      return q ? gapLabels(q.answer, course.walls[sign.wall].gaps.length, right[i], seed, q.choices) : [];
    });
    const kept = await services.start(player, seed, { level: def.id, gentle, maths: settings.maths, questions, labels });
    if (kept === 'busy') return busy();
    if (!kept) return { status: 409, body: { error: 'Try again.', code: 'again' } };
    const reply: StartReply = {
      seed,
      level: def.id,
      gentle,
      maths: settings.maths,
      checks: questions.slice(0, plan.checks).map((q, slot) => publicQuestion(q, slot)),
      signs: settings.maths
        ? course.signs.map((_, i) => {
          const q = questions[plan.checks + i];
          return { slot: plan.checks + i, parts: q?.parts ?? [], spoken: q?.spoken ?? '', labels: labels[i], ...(q?.literacy ? { names: labels[i].map((l) => q.choiceLabels?.[l] ?? '') } : {}) };
        })
        : [],
      readTime: settings.readTime,
      ...turnsLeft(today, settings.unlimited === true, settings.double === true),
    };
    return { status: 200, body: reply as unknown as Record<string, unknown> };
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    const def = levelById(run.level);
    const n = slot as number;
    const course = run.level === 'dash' ? buildDashCourse(seed) : def ? buildCourse(def, run.gentle) : null;
    if (!course || n < 0 || n >= slotPlan(course).checks) return bad();
    const marked = markQuestion(run.questions[n]);
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right);
    if (claimed === 'busy') return busy();
    // Asked again (a retry): the first mark stands and nothing is recorded twice.
    if (!claimed) return { status: 200, body: { correct: run.marks[String(n)] ?? false, answer: marked.answer, again: true, ...endIfWrong(run.questions[n], run.marks[String(n)] ?? false) } };
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    return { status: 200, body: { correct: right, answer: marked.answer, ...endIfWrong(run.questions[n], right) } };
  }

  // An answer gap flown through (World 2, 17 Dec 2026): says at once if it was the right one, so Brick Town's wall can burst
  // and bosses can be hit. The first pick of each gap is kept; at the finish a gap only counts if the flight's own first
  // pick matches what was asked here, so asking about one gap and flying another earns nothing.
  if (action === 'gap') {
    const { seed, sign, pick } = body;
    if (!isSeed(seed) || !Number.isInteger(sign) || !Number.isInteger(pick)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run || run.level === 'dash') return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    const def = levelById(run.level);
    if (!def || !run.maths) return bad();
    const course = buildCourse(def, run.gentle);
    const i = sign as number;
    if (i < 0 || i >= course.signs.length || (pick as number) < 0 || (pick as number) >= course.walls[course.signs[i].wall].gaps.length) return bad();
    const right = rightGaps(course, seed)[i] === pick;
    const slot = slotPlan(course).checks + i;
    const claimed = await services.claim(player, seed, slot, right);
    if (claimed === 'busy') return busy();
    return { status: 200, body: { right: claimed ? right : run.marks[String(slot)] === true } };
  }

  if (action === 'dash') {
    const [saved, today] = await Promise.all([services.load(player), services.runsToday(player, nzDate(new Date(services.now())))]);
    if (saved === 'busy' || today === 'busy') return busy();
    if (!skyDashOpen(saved.progress)) return { status: 409, body: { error: 'Finish Donut Town (level 5) to open Sky Dash.', code: 'locked' } };
    if (today.started >= BREAK_AFTER_RUNS) return { status: 429, body: { error: 'Time for a break? Your wings need a rest. Come back tomorrow!', code: 'break' } };
    if (!settings.unlimited && today.dashes >= turnsToday(DASHES_A_DAY, settings.double === true)) return { status: 429, body: { error: `That’s your ${turnsToday(DASHES_A_DAY, settings.double === true)} Sky Dashes for today. Come back tomorrow!`, code: 'done-today' } };
    const seed = seedText(services.random);
    const course = buildDashCourse(seed);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeRunQuestions(context, course, services.random);
    }
    const kept = await services.start(player, seed, { level: 'dash', gentle: false, maths: settings.maths, questions, labels: [] });
    if (kept === 'busy') return busy();
    if (!kept) return { status: 409, body: { error: 'Try again.', code: 'again' } };
    const reply: StartReply = {
      seed, level: 'dash', gentle: false, maths: settings.maths,
      checks: questions.map((q, slot) => publicQuestion(q, slot)), signs: [], readTime: false,
      ...turnsLeft({ ...today, dashes: today.dashes + 1 }, settings.unlimited === true, settings.double === true),
    };
    return { status: 200, body: reply as unknown as Record<string, unknown> };
  }

  if (action === 'dash-finish') {
    const { seed } = body;
    if (!isSeed(seed) || typeof body.flaps !== 'string') return bad();
    const flaps = decodeFlaps(body.flaps);
    if (!flaps) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), services.load(player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run || run.level !== 'dash') return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const course = buildDashCourse(seed);
    const right = course.perches.map((_, slot) => run.marks[String(slot)] === true);
    const potion = body.potion === true && saved.progress.potions > 0;
    const replay = replayDash(course, flaps, right, potion);
    if (!replay.valid || replay.dash.run.mode !== 'done') return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'not-done' } };
    const d = replay.dash;
    if (services.now() - run.startedAt < (d.run.t / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'too-fast' } };
    }
    const walls = dashWalls(d);
    const added = addDash(saved.progress, walls, d.potionUsed);
    const checksRight = right.slice(0, d.run.perches).filter(Boolean).length;
    const today = await services.runsToday(player, nzDate(new Date(services.now())));
    const done = await services.dashFinish(player, seed, saved.version, added.progress, {
      flaps: body.flaps, seconds: d.run.t / STEPS_PER_SECOND, walls, bumps: d.run.bumps, checksRight, potion: d.potionUsed,
    });
    if (done === 'busy') return busy();
    if (!done) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const seasonBest = walls > done.before && walls > 0;
    const finishedToday = today === 'busy' ? POINT_RUNS_A_DAY : today.finished;
    if (finishedToday < POINT_RUNS_A_DAY) await services.awardPoints(player, DASH_POINTS.dash + (seasonBest ? DASH_POINTS.newBest : 0), `toonflap:${seed}`);
    await services.progressChanged(player);
    const board = await services.board(player);
    const reply: DashFinishReply = {
      walls, seconds: d.run.t / STEPS_PER_SECOND, feathersUsed: d.feathersUsed, potionUsed: d.potionUsed,
      seasonBest, newBest: added.newBest, best: added.progress.dashBest ?? walls, progress: added.progress,
      board: board === 'busy' ? null : board,
    };
    return { status: 200, body: reply as unknown as Record<string, unknown> };
  }

  if (action === 'cup') {
    const { week, open } = cupNow(new Date(services.now()));
    const levels = cupLevels(week);
    const closed = open ? weekBefore(week) : week;
    await services.cupAwards(closed, cupLevels(closed));
    const board = await services.cupBoard(player, week, levels);
    if (board === 'busy') return busy();
    const reply: CupBoard = { week, levels, open, ...board };
    return { status: 200, body: reply as unknown as Record<string, unknown> };
  }

  if (action === 'board') {
    const board = await services.board(player);
    return board === 'busy' ? busy() : { status: 200, body: board as unknown as Record<string, unknown> };
  }

  if (action === 'finish') {
    const { seed } = body;
    if (!isSeed(seed) || typeof body.flaps !== 'string') return bad();
    const flaps = decodeFlaps(body.flaps);
    if (!flaps) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), services.load(player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const def = levelById(run.level);
    if (!def) return bad();
    const course = buildCourse(def, run.gentle);
    const replay = replayRun(course, flaps);
    if (!replay.valid || replay.state.outcome !== 'finished') return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'not-done' } };
    // Real time can't be shorter than the flying (hovering only adds time), so a made-up run can't be quicker than playing.
    if (services.now() - run.startedAt < (replay.state.t / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'too-fast' } };
    }
    const plan = slotPlan(course);
    const right = rightGaps(course, seed);
    const checks = course.perches.slice(0, replay.state.perches).map((_, slot) => run.marks[String(slot)] === true);
    // A gap asked about while flying ('gap') counts only if that first answer was right too.
    const gapsOk = run.maths ? gapsRight(replay.state.picks.map((p, i) => (run.marks[String(plan.checks + i)] === false ? null : p)), right) : 0;
    const potion = body.potion === true && saved.progress.potions > 0 && replay.state.bumps > 0;
    const score = scoreRun(replay.state, { checksRight: checks.filter(Boolean).length, gapsRight: gapsOk, potion, tailwindSteps: course.tailwind });
    const medal = medalFor(course, score.seconds, run.maths, run.gentle);
    const gifts = presentsGot(replay.state);
    const added = addRun(saved.progress, {
      level: def.id, maths: run.maths, seconds: score.seconds, medal, bumps: replay.state.bumps, checks, rightGaps: gapsOk, potionUsed: score.potion,
      ...(course.presents.length ? { presents: gifts, presentsOf: course.presents.length } : {}),
      ...(replay.state.bounces ? { bounces: replay.state.bounces } : {}),
      ...(replay.state.ported?.some(Boolean) ? { portals: replay.state.ported.filter(Boolean).length } : {}),
      // A boss is hit by each right answer gap (with maths off, by each answer wall flown through).
      ...(isBoss(def) ? { hits: run.maths ? gapsOk : replay.state.picks.filter((x) => x !== null).length } : {}),
    }, nzDate(new Date(services.now())));
    const today = await services.runsToday(player, nzDate(new Date(services.now())));
    const done = await services.finish(player, seed, saved.version, added.progress, {
      flaps: body.flaps, seconds: score.seconds, medal, bumps: replay.state.bumps, checksRight: checks.filter(Boolean).length, gapsRight: gapsOk, potion: score.potion,
    });
    if (done === 'busy') return busy();
    if (!done) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    // The Weekly Cup: a flight (not Gentle wings) on one of this week's levels counts while it is open.
    const cup = cupNow(new Date(services.now()));
    if (cup.open && !run.gentle && cupOpen(added.progress) && cupLevels(cup.week).includes(def.id)) await services.cupSave(player, cup.week, def.id, score.seconds);
    // The answer gaps count as maths answers too (picked while flying, so counted as steady, not quick).
    if (run.maths) {
      const gapAnswers: FactAnswer[] = [];
      course.signs.forEach((_, i) => {
        const marked = markQuestion(run.questions[plan.checks + i]);
        const picked = replay.state.picks[i];
        if (marked && picked !== null) gapAnswers.push({ key: marked.key, correct: picked === right[i], ms: SIGN_SECONDS * 1000, at: services.now() });
      });
      if (gapAnswers.length) await services.recordAnswers(player, `${seed}:gaps`, gapAnswers);
    }
    const finishedToday = today === 'busy' ? POINT_RUNS_A_DAY : today.finished;
    if (finishedToday < POINT_RUNS_A_DAY) {
      const points = POINTS.finish + (added.unlocks.firstFinish ? POINTS.firstFinish : 0) + (added.unlocks.newGold ? POINTS.newGold : 0);
      await services.awardPoints(player, points, `toonflap:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true,
      score,
      medal,
      unlocks: added.unlocks,
      progress: added.progress,
      signs: course.signs.map((_, i) => {
        const q = run.questions[plan.checks + i];
        return {
          parts: q?.parts ?? [], answer: q?.answer ?? NaN, right: right[i], picked: replay.state.picks[i],
          ...(q?.literacy ? { text: literacyFact(q.parts[0], q.choiceLabels?.[q.answer] ?? '') } : {}),
        };
      }),
      ...(course.presents.length ? { presents: { got: gifts, of: course.presents.length } } : {}),
    };
    return { status: 200, body: reply as unknown as Record<string, unknown> };
  }

  return bad();
}
