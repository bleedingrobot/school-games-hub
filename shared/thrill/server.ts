/**
 * What the `thrill` server function does with a request from a signed-in pupil (docs/THRILL-PLAN.md). The Deno function
 * (supabase/functions/thrill/handler.ts) checks the sign-in and the rate first, then calls `handleThrill` with services backed
 * by the database; the preview and the tests call it with services kept in memory (memoryServices.ts), so both run exactly the
 * same rules. Built like Tiny Town's (shared/tinytown/server.ts).
 *
 * Actions (`body.type`):
 *   load    -> LoadReply      the class's switches, progress, the saved park (gzipped OpenCoaster save, base64) and which
 *                             scenario it is, grants left today, the next-step line. A grant left open is finished first,
 *                             without points.
 *   grant   -> GrantReply     a new park grant: a fresh seed and GRANT_QUESTIONS questions from the pupil's own focus (way A),
 *                             kept with the grant; the browser gets only what to show. None with maths off. Refused when the
 *                             day's grants are used up (not on an Unlimited day).
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks one question once and records it
 *   finish  {seed} -> FinishReply   closes the grant: park money for its right answers (an unanswered question counts wrong),
 *                             saved with the progress; points for the day's first POINT_GRANTS_A_DAY grants. The browser
 *                             adds the money to the open park.
 *   save    {park, scenario, name} -> SaveReply   the park as the game saved it. Its header is read back (park.ts): rides,
 *                             guests, rating and a won scenario go on the progress for achievements and the trophy.
 *   guide   -> { progress }   the first-go guide is done
 *
 * Nothing about maths comes from the browser: the server makes and marks every question and decides every grant.
 *
 * Exports (keep stable): handleThrill, ThrillServices, Settings, MathsContext, Saved, unplayed, KeptGrant, GrantsToday, Reply,
 * LoadReply, GrantReply, AnswerReply, FinishReply, SaveReply, makeGrantQuestions.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { turnsToday } from '../unlimited';
import { GRANT_QUESTIONS, GRANTS_A_DAY, MAX_PARK_TEXT, POINT_GRANTS_A_DAY, POINTS } from './config';
import { readParkText } from './park';
import { addGrant, addPark, emptyProgress, nextStep, readProgress, type Progress } from './progress';

export interface Saved {
  progress: Progress;
  /** The park (gzipped OpenCoaster save, base64), or null before the first save. */
  park: string | null;
  /** Which scenario the park is, and its name. */
  scenario: string | null;
  name: string | null;
  /** Rides in the saved park (for the next-step line without reading the park again). */
  rides: number;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), park: null, scenario: null, name: null, rides: 0, version: 0 });

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`thrill_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  unlimited?: boolean;
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A park grant as it's kept: its questions (empty with maths off) and the answers marked so far. */
export interface KeptGrant {
  maths: boolean;
  questions: Question[];
  marks: Record<string, boolean>;
  open: boolean;
}

export interface GrantsToday {
  started: number;
  finished: number;
}

export interface ThrillServices {
  now(): number;
  random(): number;
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  grantsToday(player: string, day: string): Promise<GrantsToday | 'busy'>;
  openGrant(player: string): Promise<{ seed: string; grant: KeptGrant } | null | 'busy'>;
  /** Keeps a new grant. False if the pupil has used this seed before. */
  startGrant(player: string, seed: string, grant: Pick<KeptGrant, 'maths' | 'questions'>): Promise<boolean | 'busy'>;
  grant(player: string, seed: string): Promise<KeptGrant | null | 'busy'>;
  /** Marks an answer once. False if that slot was already marked or the grant is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open grant with its result and saves the progress, together. False if it was closed or the version moved on. */
  finishGrant(player: string, seed: string, version: number, progress: Progress, right: number, cash: number): Promise<boolean | 'busy'>;
  saveProgress(player: string, version: number, progress: Progress): Promise<boolean | 'busy'>;
  /** Saves the park with its scenario and the progress, together. False if the version moved on. */
  savePark(player: string, version: number, progress: Progress, park: string, scenario: string, name: string, rides: number): Promise<boolean | 'busy'>;
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  awardPoints(player: string, points: number, once: string): Promise<void>;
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
  double: boolean;
  progress: Progress;
  park: string | null;
  scenario: string | null;
  name: string | null;
  rides: number;
  /** Park money from a grant left open last time, for the browser to add to the park (cents). */
  owed: number;
  today: string;
  /** Grants left today (null: Unlimited today). */
  grantsLeft: number | null;
  pointGrantsLeft: number;
  nextStep: string;
}

export interface GrantReply {
  seed: string;
  maths: boolean;
  questions: PublicQuestion[];
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  again?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface FinishReply {
  right: number;
  /** Park money to add (cents). */
  cash: number;
  perfect: boolean;
  points: number;
  progress: Progress;
  grantsLeft: number | null;
}

export interface SaveReply {
  progress: Progress;
  rides: number;
  /** This save won its scenario for the first time. */
  won?: boolean;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const again = (): Reply => ({ status: 409, body: { error: 'Try again.', code: 'again' } });

/** A grant's questions from the focus pack (60% focus, 30% review, 10% stretch), every one markable, few repeats. */
export function makeGrantQuestions(context: MathsContext, random: () => number, count = GRANT_QUESTIONS): Question[] {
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

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const isScenario = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,60}$/.test(v);
const cleanName = (v: unknown): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 80) : '') || 'My park';

async function loadSaved(services: ThrillServices, player: string): Promise<Saved | 'busy'> {
  const s = await services.load(player);
  return s === 'busy' ? s : { ...s, progress: readProgress(s.progress) };
}

const rightIn = (grant: KeptGrant): number =>
  grant.maths ? grant.questions.reduce((n, _q, i) => n + (grant.marks[String(i)] === true ? 1 : 0), 0) : GRANT_QUESTIONS;

/** Closes an open grant: its money goes on the progress (with the version check, retried if the park was saved meanwhile). */
async function closeGrant(
  services: ThrillServices, player: string, seed: string, grant: KeptGrant,
): Promise<{ saved: Saved; right: number; cash: number; perfect: boolean } | 'gone' | 'busy'> {
  const right = rightIn(grant);
  for (let tries = 0; tries < 3; tries++) {
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return 'busy';
    const added = addGrant(saved.progress, right, grant.maths);
    const done = await services.finishGrant(player, seed, saved.version, added.progress, right, added.cash);
    if (done === 'busy') return 'busy';
    if (done) return { saved: { ...saved, progress: added.progress, version: saved.version + 1 }, right, cash: added.cash, perfect: added.perfect };
    const still = await services.grant(player, seed);
    if (still === 'busy') return 'busy';
    if (!still || !still.open) return 'gone';
  }
  return 'busy';
}

export async function handleThrill(services: ThrillServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const day = nzDate(new Date(services.now()));

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled && action !== 'load') return { status: 403, body: { error: 'Thrill Park isn’t switched on for your class yet.', code: 'off' } };
  const unlimited = settings.unlimited === true;
  const double = !unlimited && settings.double === true;
  const allowance = turnsToday(GRANTS_A_DAY, double);

  if (action === 'load') {
    // A grant left open (the pupil left mid-grant) is finished now, without points; its money comes back as `owed` for the
    // browser to put in the park once it is open.
    const open = await services.openGrant(player);
    if (open === 'busy') return busy();
    let owed = 0;
    if (open) {
      const closed = await closeGrant(services, player, open.seed, open.grant);
      if (closed === 'busy') return busy();
      if (closed !== 'gone') owed = closed.cash;
    }
    const [saved, grants] = await Promise.all([loadSaved(services, player), services.grantsToday(player, day)]);
    if (saved === 'busy' || grants === 'busy') return busy();
    const grantsLeft = unlimited ? null : Math.max(0, allowance - grants.started);
    const reply: LoadReply = {
      enabled: settings.enabled, maths: settings.maths, unlimited, double, progress: saved.progress,
      park: saved.park, scenario: saved.scenario, name: saved.name, rides: saved.rides, today: day, grantsLeft, owed,
      pointGrantsLeft: Math.max(0, POINT_GRANTS_A_DAY - grants.finished),
      nextStep: nextStep(saved.progress, saved.park ? saved.rides : null, grantsLeft),
    };
    return ok(reply);
  }

  if (action === 'guide') {
    for (let tries = 0; tries < 3; tries++) {
      const saved = await loadSaved(services, player);
      if (saved === 'busy') return busy();
      const next: Progress = { ...saved.progress, guideDone: true };
      const done = await services.saveProgress(player, saved.version, next);
      if (done === 'busy') return busy();
      if (done) return ok({ progress: next });
    }
    return again();
  }

  if (action === 'grant') {
    const open = await services.openGrant(player);
    if (open === 'busy') return busy();
    if (open) {
      const closed = await closeGrant(services, player, open.seed, open.grant);
      if (closed === 'busy') return busy();
    }
    if (!unlimited) {
      const grants = await services.grantsToday(player, day);
      if (grants === 'busy') return busy();
      if (grants.started >= allowance) {
        return { status: 409, body: { error: `That’s all ${allowance} park grants for today. Come back tomorrow for more!`, code: 'turns' } };
      }
    }
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeGrantQuestions(context, services.random);
    }
    const seed = seedText(services.random);
    const kept = await services.startGrant(player, seed, { maths: settings.maths, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: GrantReply = { seed, maths: settings.maths, questions: questions.map((q, slot) => publicQuestion(q, slot)) };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const grant = await services.grant(player, seed);
    if (grant === 'busy') return busy();
    if (!grant) return { status: 404, body: { error: 'That park grant isn’t yours.', code: 'not-yours' } };
    const n = slot as number;
    if (!grant.maths || n < 0 || n >= grant.questions.length) return bad();
    const marked = markQuestion(grant.questions[n]);
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const second: AnswerReply = { correct: grant.marks[String(n)] ?? false, answer: marked.answer, again: true, ...endIfWrong(grant.questions[n], grant.marks[String(n)] ?? false) };
      return ok(second);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(grant.questions[n], right) };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed } = body;
    if (!isSeed(seed)) return bad();
    const grant = await services.grant(player, seed);
    if (grant === 'busy') return busy();
    if (!grant) return { status: 404, body: { error: 'That park grant isn’t yours.', code: 'not-yours' } };
    if (!grant.open) return { status: 409, body: { error: 'That park grant is already paid.', code: 'ended' } };
    const closed = await closeGrant(services, player, seed, grant);
    if (closed === 'busy') return busy();
    if (closed === 'gone') return { status: 409, body: { error: 'That park grant is already paid.', code: 'ended' } };
    const grants = await services.grantsToday(player, day);
    const finishedBefore = grants === 'busy' ? POINT_GRANTS_A_DAY : grants.finished - 1;
    let points = 0;
    if (finishedBefore < POINT_GRANTS_A_DAY) {
      points = POINTS.grant + (closed.perfect ? POINTS.perfect : 0);
      await services.awardPoints(player, points, `thrill:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      right: closed.right, cash: closed.cash, perfect: closed.perfect, points, progress: closed.saved.progress,
      grantsLeft: unlimited ? null : grants === 'busy' ? null : Math.max(0, allowance - grants.started),
    };
    return ok(reply);
  }

  if (action === 'save') {
    const scenario = body.scenario;
    if (!isScenario(scenario)) return bad();
    const facts = await readParkText(body.park, MAX_PARK_TEXT);
    if (!facts) return bad('That park couldn’t be read.');
    const name = cleanName(body.name);
    for (let tries = 0; tries < 3; tries++) {
      const saved = await loadSaved(services, player);
      if (saved === 'busy') return busy();
      const progress = addPark(saved.progress, facts, scenario);
      const done = await services.savePark(player, saved.version, progress, body.park as string, scenario, name, facts.rides);
      if (done === 'busy') return busy();
      if (done) {
        const won = progress.wins.length > saved.progress.wins.length;
        if (won || progress.ridesBest > saved.progress.ridesBest || progress.guestsBest > saved.progress.guestsBest) {
          await services.progressChanged(player);
        }
        const reply: SaveReply = { progress, rides: facts.rides, ...(won ? { won } : {}) };
        return ok(reply);
      }
    }
    return again();
  }

  return bad();
}
