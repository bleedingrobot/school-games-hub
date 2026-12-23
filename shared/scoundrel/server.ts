/**
 * What the `scoundrel` (Dungeon Scoundrel) server function does with a request from a signed-in pupil (docs/SCOUNDREL-PLAN.md).
 * The Deno function (supabase/functions/scoundrel/handler.ts) checks the sign-in and the rate first, then calls
 * `handleScoundrel` with services backed by the database; the preview and the tests call it with services kept in memory
 * (memoryServices.ts), so all run exactly the same rules. Maths is way A.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the game's own save and its version, the pupil's tallies and bests, the highest
 *                            floor cleared, the new floors left today, and the open maths set
 *   start   -> VisitReply    the open maths set if it still has questions; else a new one from the pupil's own focus, kept on the
 *                            server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next question of the open set, once, and records it. A
 *                            right answer adds one to the tally for that moment. The last answer finishes the set: points.
 *   finish  {setup, moves} -> FinishReply   a go is over. The server plays every move through again with the same rules
 *                            (rules.ts `replay`) and works out itself whether it was won, the stars, the rooms, the score, the
 *                            streak and the charms. A floor opens only after the one before it, and only so many new ones a NZ
 *                            day; replays, the Deep and the daily deck are free. The same go sent twice counts once.
 *   save    {version, stash} -> SaveReply   keeps the game's own save (coins, hideout, heroes, the half-finished go).
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday, turnsToday } from '../unlimited';
import { DEEP_AFTER, FIRST_FLOORS, HEROES, MAX_ANSWER_MS, MAX_MOVES_TEXT, MAX_STASH_BYTES, MIN_FINISH_MS, MIN_ROOMS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS, isActivity, type Activity } from './config';
import { dailySeed, replay, scoreOf, setupOk, starsOf, type Mode } from './rules';

export interface Settings {
  enabled: boolean;
  /** Today's turn switches (settings_of via turnDay): Unlimited today, a Double Turns Day. */
  unlimited?: boolean;
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** The pupil's tallies and bests, kept by the database (never sent by the browser). */
export interface Tallies extends Record<Activity, number> {
  /** Maths sets finished, and the NZ days with one. */
  visits: number;
  days: number;
  /** Goes finished and counted, and the NZ days with one. */
  finishes: number;
  finishDays: number;
  /** Bests: rooms in the Deep, daily deck score, streak of perfect bops. */
  deep: number;
  daily: number;
  streak: number;
  /** Monsters bopped, ever. */
  bopped: number;
  /** Stars for each floor, as bits (rules.ts starsOf), and how many altogether. */
  floors: Record<string, number>;
  stars: number;
  /** Every charm carried at the end of a go, by number. */
  charms: number[];
}
export const emptyTallies = (): Tallies => ({
  lucky: 0, chest: 0, sharpen: 0, revive: 0, bonus: 0, hero: 0, upgrade: 0, visits: 0, days: 0, finishes: 0, finishDays: 0,
  deep: 0, daily: 0, streak: 0, bopped: 0, floors: {}, stars: 0, charms: [],
});

/** A short stamp of a go's moves, so the same go sent twice is known. */
function textHash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = (Math.imul(h, 33) ^ text.charCodeAt(i)) >>> 0;
  return `${text.length}.${h.toString(36)}`;
}

/** What the server worked out about a finished go. */
export interface Go {
  mode: Mode;
  /** The floor cleared, or 0. */
  floor: number;
  /** Long enough (or won) to count as a go. */
  counts: boolean;
  stars: number;
  rooms: number;
  score: number;
  streak: number;
  bopped: number;
  charms: number[];
}

export interface Saved {
  stash: Record<string, unknown>;
  /** Goes up by one on every stash save; a save lands only if it still matches (0: no save yet). */
  version: number;
  tallies: Tallies;
  /** The highest level finished (0 to LEVELS): they open strictly in order. */
  level: number;
  /** The NZ day `levelToday` counts, and the new levels finished that day. */
  levelDay: string | null;
  levelToday: number;
}

/** What the database says about one finished go. */
export interface Finished {
  /** ok: counted. again: this very go was counted already. soon: too soon after the last counted one. order: a floor not open yet. today: no new floors left. */
  result: 'ok' | 'again' | 'soon' | 'order' | 'today';
  level: number;
  /** New floors cleared today. */
  used: number;
}

/** A visit as it's kept: everything needed to mark it. */
export interface KeptVisit {
  seed: string;
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
}

/** What the database says after marking one answer. */
export interface Claimed {
  /** This answer finished the visit. */
  finished: boolean;
  /** Right answers in the visit so far. */
  right: number;
}

export interface ScoundrelServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  /** Null: never played. */
  load(player: string): Promise<Saved | null | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** The pupil's open visit, or null. */
  openVisit(player: string): Promise<KeptVisit | null | 'busy'>;
  /** Keeps a new visit (closing any other open one). False if the seed was used before. */
  startVisit(player: string, seed: string, questions: Question[]): Promise<boolean | 'busy'>;
  /** Marks one answer of an open visit once, adding to the tally for `activity` when right, and closes the visit after its
   *  last answer. Null: already marked or the visit isn't open (or isn't theirs). */
  claim(player: string, seed: string, slot: number, right: boolean, activity: Activity): Promise<Claimed | null | 'busy'>;
  /** Saves the stash's own save if the version still matches (0: first save). False if it moved on. */
  saveStash(player: string, version: number, stash: Record<string, unknown>): Promise<boolean | 'busy'>;
  /** Counts a finished go once (by `once`), checking order, the day's new floors (`allowed`, null: unlimited) and the gap in one step. */
  finishGo(player: string, once: string, go: Go, gapMs: number, allowed: number | null): Promise<Finished | 'busy'>;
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

export interface VisitReply {
  seed: string;
  questions: PublicQuestion[];
  /** Questions answered so far (the next one to ask is this slot). */
  answered: number;
}

export interface LoadReply {
  enabled: boolean;
  stash: Record<string, unknown> | null;
  version: number;
  tallies: Tallies;
  visit: VisitReply | null;
  /** The highest level finished. */
  level: number;
  /** New floors still allowed today, null when unlimited. */
  leftToday: number | null;
  /** Today's NZ date. */
  today: string;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** This answer finished the visit (with the points given). */
  finished: boolean;
  points: number;
  /** Already marked before (sent twice): the first mark. */
  again?: true;
}

export interface SaveReply {
  version: number;
}

export interface FinishReply {
  /** False: too soon after the last counted go, or too short to count (nothing changed). */
  counted: boolean;
  /** What the server saw when it played the go through again. */
  won: boolean;
  stars: number;
  rooms: number;
  score: number;
  level: number;
  leftToday: number | null;
  tallies: Tallies;
}

const busy = (): Reply => ({ status: 503, body: { error: 'Dungeon Scoundrel is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned Dungeon Scoundrel off for now.', code: 'off' } });

const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);

/** The visit's questions from the pupil's own focus (way A), each one the server can mark, no fact twice where it can help it. */
export function makeVisitQuestions(context: MathsContext, random: () => number, count = VISIT_QUESTIONS): Question[] {
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const seen = new Set<string>();
  const out: Question[] = [];
  for (let tries = 0; out.length < count && tries < count * 10; tries++) {
    const q = pickSpaceQuestion(pack, context.settings);
    if (!q || !markQuestion(q)) continue;
    if (seen.has(q.factKey) && tries < count * 6) continue;
    seen.add(q.factKey);
    out.push({ ...q, id: out.length });
  }
  while (out.length < count) out.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: out.length });
  return out;
}

const answeredCount = (v: KeptVisit) => Object.keys(v.marks).length;
const visitReply = (v: KeptVisit): VisitReply => ({
  seed: v.seed,
  questions: v.questions.map((q, slot) => publicQuestion(q, slot)),
  answered: answeredCount(v),
});
const hasRoom = (v: KeptVisit | null): v is KeptVisit => !!v && v.open && answeredCount(v) < v.questions.length;

function stashOk(v: unknown): v is Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  if ((v as { v?: unknown }).v !== 1) return false;
  try {
    return JSON.stringify(v).length <= MAX_STASH_BYTES;
  } catch {
    return false;
  }
}

type Floors = Pick<Saved, 'level' | 'levelDay' | 'levelToday'>;
const usedToday = (saved: Floors | null, today: string) => (saved && saved.levelDay === today ? saved.levelToday : 0);

/** New floors allowed today, null when unlimited: enough to have won the first FIRST_FLOORS, then NEW_LEVELS_A_DAY (doubled on a Double Turns Day). */
export function allowedToday(saved: Floors | null, settings: Settings, today: string): number | null {
  if (settings.unlimited) return null;
  const before = (saved?.level ?? 0) - usedToday(saved, today);
  return Math.max(turnsToday(NEW_LEVELS_A_DAY, settings.double === true), FIRST_FLOORS - before);
}

/** New floors still allowed today. */
function leftToday(saved: Floors | null, settings: Settings, today: string): number | null {
  const allowed = allowedToday(saved, settings, today);
  return allowed === null ? null : Math.max(0, allowed - usedToday(saved, today));
}

export async function handleScoundrel(services: ScoundrelServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  const today = nzToday(new Date(services.now()));
  if (!settings.enabled) {
    return action === 'load' ? ok({ enabled: false, stash: null, version: 0, tallies: emptyTallies(), visit: null, level: 0, leftToday: 0, today }) : off();
  }

  if (action === 'load') {
    const [saved, visit] = await Promise.all([services.load(player), services.openVisit(player)]);
    if (saved === 'busy' || visit === 'busy') return busy();
    const reply: LoadReply = {
      enabled: true,
      stash: saved?.stash ?? null,
      version: saved?.version ?? 0,
      tallies: saved?.tallies ?? emptyTallies(),
      visit: hasRoom(visit) ? visitReply(visit) : null,
      level: saved?.level ?? 0,
      leftToday: leftToday(saved, settings, today),
      today,
    };
    return ok(reply);
  }

  if (action === 'start') {
    const open = await services.openVisit(player);
    if (open === 'busy') return busy();
    if (hasRoom(open)) return ok(visitReply(open));
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    for (let tries = 0; tries < 3; tries++) {
      const seed = seedText(services.random);
      const questions = makeVisitQuestions(context, services.random);
      const kept = await services.startVisit(player, seed, questions);
      if (kept === 'busy') return busy();
      if (kept) return ok(visitReply({ seed, questions, marks: {}, open: true }));
    }
    return busy();
  }

  if (action === 'answer') {
    const { seed, slot, value, ms, activity } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || !isActivity(activity)) return bad();
    const visit = await services.openVisit(player);
    if (visit === 'busy') return busy();
    if (!visit || visit.seed !== seed) {
      return { status: 409, body: { error: 'That maths set has finished. Here comes a new one!', code: 'ended' } };
    }
    const n = slot as number;
    if (n < 0 || n >= visit.questions.length) return bad();
    const marked = markQuestion(visit.questions[n]);
    if (!marked) return bad();
    if (String(n) in visit.marks) {
      const again: AnswerReply = { correct: visit.marks[String(n)], answer: marked.answer, finished: false, points: 0, again: true };
      return ok(again);
    }
    // Questions come in order: a pupil can't skip to an easier one.
    if (n !== answeredCount(visit)) return { status: 409, body: { error: 'Answer the questions in order.', code: 'order' } };
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right, activity);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const again: AnswerReply = { correct: right, answer: marked.answer, finished: false, points: 0, again: true };
      return ok(again);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    let points = 0;
    if (claimed.finished) {
      points = VISIT_POINTS + claimed.right;
      await services.awardPoints(player, points, `scoundrel:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points };
    return ok(reply);
  }

  if (action === 'save') {
    const { version, stash } = body;
    if (!Number.isInteger(version) || (version as number) < 0 || !stashOk(stash)) return bad();
    const saved = await services.saveStash(player, version as number, stash);
    if (saved === 'busy') return busy();
    if (!saved) {
      const now = await services.load(player);
      if (now === 'busy') return busy();
      return { status: 409, body: { error: 'Your game was saved on another device.', code: 'moved', version: now?.version ?? 0, stash: now?.stash ?? null } };
    }
    const reply: SaveReply = { version: (version as number) + 1 };
    return ok(reply);
  }

  if (action === 'finish') {
    const { setup, moves } = body;
    if (!setupOk(setup)) return { status: 409, body: { error: 'The game has changed since this go began. Start a new one!', code: 'old' } };
    if (typeof moves !== 'string' || moves.length > MAX_MOVES_TEXT) return bad();
    const end = replay(setup, moves ? moves.split(' ') : []);
    if (!end || (end.phase !== 'won' && end.phase !== 'lost')) return bad('That go didn’t add up.');
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    const level = saved?.level ?? 0;
    if (HEROES[setup.hero].after > level || (setup.mode === 'deep' && level < DEEP_AFTER)) return bad('That isn’t open yet.');
    // The daily deck is today's, or yesterday's when midnight came in the middle.
    if (setup.mode === 'daily' && ![0, 86_400_000].some((ago) => dailySeed(nzToday(new Date(services.now() - ago))) === setup.seed)) return bad('That isn’t today’s deck.');
    const won = end.phase === 'won';
    const go: Go = {
      mode: setup.mode, floor: won ? setup.floor : 0, counts: won || end.cleared >= MIN_ROOMS, stars: starsOf(end), rooms: end.cleared, score: scoreOf(end),
      streak: end.best, bopped: end.monsters, charms: end.charms,
    };
    const allowed = allowedToday(saved, settings, today);
    let done: Finished = { result: 'soon', level, used: usedToday(saved, today) };
    if (go.counts) {
      const r = await services.finishGo(player, `${setup.mode}${setup.floor}:${setup.seed}:${textHash(moves)}`, go, MIN_FINISH_MS, allowed);
      if (r === 'busy') return busy();
      done = r;
    }
    const left = leftToday({ level: done.level, levelDay: today, levelToday: done.used }, settings, today);
    if (done.result === 'order') return { status: 409, body: { error: 'Clear the floor before this one first.', code: 'order', level: done.level, leftToday: left } };
    if (done.result === 'today') {
      return { status: 409, body: { error: 'That’s the new floors for today. A new one opens tomorrow.', code: 'today', level: done.level, leftToday: left } };
    }
    if (done.result === 'ok') await services.progressChanged(player);
    const now = done.result === 'ok' ? await services.load(player) : saved;
    const reply: FinishReply = {
      counted: done.result === 'ok' || done.result === 'again', won, stars: go.stars, rooms: go.rooms, score: go.score,
      level: done.level, leftToday: left, tallies: (now === 'busy' ? null : now?.tallies) ?? emptyTallies(),
    };
    return ok(reply);
  }

  return bad('Unknown request.');
}
