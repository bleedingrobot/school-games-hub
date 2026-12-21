/**
 * What the `claw` (Claw Machine) server function does with a request from a signed-in pupil (docs/CLAW-PLAN.md "Server").
 * The Deno function (supabase/functions/claw/handler.ts) checks the sign-in and the rate first, then calls `handleClaw`
 * with services backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so
 * both run exactly the same rules. Built like Menagerie (shared/menagerie/server.ts), way A, plus a play-coin wallet and
 * a toy album kept on the server.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the pupil's tallies (the wallet filled up to DAILY_COINS on a new NZ day)
 *                            and the open coin crate
 *   spend   -> SpendReply    one play coin for a go (409 `broke` when there are none)
 *   catch   {toy} -> CatchReply   a toy dropped into the prize hole: counted in the album with its stars. Only once for
 *                            each coin spent (409 `nograb` otherwise), and only toys the machine has.
 *   start   -> VisitReply    the open crate if it still has questions; else a new one from the pupil's own focus
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next question of the open crate, once. Right in a
 *                            coin top-up: COINS_RIGHT coins (wrong: COINS_WRONG). Right in a double-stars offer: the
 *                            last catch's stars again (once a catch). Super grip is only counted (the machine holds tight).
 *                            The last answer finishes the crate: points (CRATE_POINTS + one per right answer).
 *
 * Exports (keep stable): handleClaw, ClawServices, Settings, MathsContext, KeptVisit, Tallies, Claimed, Reply, LoadReply,
 * VisitReply, AnswerReply, SpendReply, CatchReply, makeCrateQuestions, emptyTallies.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { CRATE_POINTS, CRATE_QUESTIONS, MAX_ANSWER_MS, isActivity, isToy, machineOpen, toyDef, visitorAllowed, type Activity, type ToyKey } from './config';
import { nzDate } from '../kit/dayArc';

export interface Settings {
  enabled: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** The pupil's tallies, kept by the database (never sent whole by the browser). */
export interface Tallies {
  /** Play coins in the wallet now. */
  coins: number;
  grabs: number;
  catches: number;
  stars: number;
  /** Catches of each toy. */
  album: Partial<Record<ToyKey, number>>;
  /** Right answers in each maths moment. */
  coinsRight: number;
  grip: number;
  double: number;
  /** Coin crates finished, and the NZ days with one. */
  visits: number;
  days: number;
}
export const emptyTallies = (): Tallies => ({ coins: 0, grabs: 0, catches: 0, stars: 0, album: {}, coinsRight: 0, grip: 0, double: 0, visits: 0, days: 0 });

export interface KeptVisit {
  seed: string;
  questions: Question[];
  marks: Record<string, boolean>;
  open: boolean;
}

/** What the database says after marking one answer. */
export interface Claimed {
  finished: boolean;
  right: number;
  coins: number;
  stars: number;
}

export interface ClawServices {
  now(): number;
  random(): number;
  settings(player: string): Promise<Settings | null>;
  /** The tallies after filling the wallet for a new NZ day. */
  load(player: string): Promise<Tallies | 'busy'>;
  /** Takes one coin for a go: the coins left, or null if there were none. */
  spend(player: string): Promise<number | null | 'busy'>;
  /** Counts a catch for the go just paid for: the tallies after, or null if no go was waiting for one. */
  caught(player: string, toy: ToyKey, stars: number): Promise<Tallies | null | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  openVisit(player: string): Promise<KeptVisit | null | 'busy'>;
  startVisit(player: string, seed: string, questions: Question[]): Promise<boolean | 'busy'>;
  /** Marks one answer once, does what a right (or wrong) answer does for `activity`, closes the crate after its last
   *  answer. Null: already marked or the crate isn't open (or isn't theirs). */
  claim(player: string, seed: string, slot: number, right: boolean, activity: Activity): Promise<Claimed | null | 'busy'>;
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  awardPoints(player: string, points: number, once: string): Promise<void>;
  progressChanged(player: string): Promise<void>;
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

export interface VisitReply {
  seed: string;
  questions: PublicQuestion[];
  answered: number;
}

export interface LoadReply {
  enabled: boolean;
  tallies: Tallies;
  visit: VisitReply | null;
}

export interface SpendReply {
  coins: number;
}

export interface CatchReply {
  tallies: Tallies;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  finished: boolean;
  points: number;
  /** Coins and stars after this answer. */
  coins: number;
  stars: number;
  again?: true;
}

const busy = (): Reply => ({ status: 503, body: { error: 'The claw machine is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned the Claw Machine off for now.', code: 'off' } });

const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);

/** The crate's questions from the pupil's own focus (way A), each one the server can mark, no fact twice where it can help it. */
export function makeCrateQuestions(context: MathsContext, random: () => number, count = CRATE_QUESTIONS): Question[] {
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

export async function handleClaw(services: ClawServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return action === 'load' ? ok({ enabled: false, tallies: emptyTallies(), visit: null }) : off();

  if (action === 'load') {
    const [tallies, visit] = await Promise.all([services.load(player), services.openVisit(player)]);
    if (tallies === 'busy' || visit === 'busy') return busy();
    const reply: LoadReply = { enabled: true, tallies, visit: hasRoom(visit) ? visitReply(visit) : null };
    return ok(reply);
  }

  if (action === 'spend') {
    const coins = await services.spend(player);
    if (coins === 'busy') return busy();
    if (coins === null) return { status: 409, body: { error: 'Out of coins! Answer a maths question for more.', code: 'broke' } };
    const reply: SpendReply = { coins };
    return ok(reply);
  }

  if (action === 'catch') {
    if (!isToy(body.toy)) return bad();
    const toy = toyDef(body.toy);
    if (toy.rarity === 'visitor' && !visitorAllowed(toy.key, nzDate(new Date(services.now())))) {
      return { status: 409, body: { error: 'That visitor has gone home for now.', code: 'gone' } };
    }
    if (toy.machine && toy.machine !== 'bush') {
      const now = await services.load(player);
      if (now === 'busy') return busy();
      if (!machineOpen(toy.machine, now.album)) return { status: 409, body: { error: 'That machine isn’t open yet.', code: 'locked' } };
    }
    const tallies = await services.caught(player, toy.key, toy.stars);
    if (tallies === 'busy') return busy();
    if (!tallies) return { status: 409, body: { error: 'Put a coin in first.', code: 'nograb' } };
    await services.progressChanged(player);
    const reply: CatchReply = { tallies };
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
      const questions = makeCrateQuestions(context, services.random);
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
      return { status: 409, body: { error: 'That coin crate has finished. Here comes a new one!', code: 'ended' } };
    }
    const n = slot as number;
    if (n < 0 || n >= visit.questions.length) return bad();
    const marked = markQuestion(visit.questions[n]);
    if (!marked) return bad();
    const againReply = async (correct: boolean): Promise<Reply> => {
      const t = await services.load(player);
      const again: AnswerReply = { correct, answer: marked.answer, finished: false, points: 0, coins: t === 'busy' ? 0 : t.coins, stars: t === 'busy' ? 0 : t.stars, again: true };
      return ok(again);
    };
    if (String(n) in visit.marks) return againReply(visit.marks[String(n)]);
    // Questions come in order: a pupil can't skip to an easier one.
    if (n !== answeredCount(visit)) return { status: 409, body: { error: 'Answer the questions in order.', code: 'order' } };
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right, activity);
    if (claimed === 'busy') return busy();
    if (!claimed) return againReply(right);
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    let points = 0;
    if (claimed.finished) {
      points = CRATE_POINTS + claimed.right;
      await services.awardPoints(player, points, `claw:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points, coins: claimed.coins, stars: claimed.stars };
    return ok(reply);
  }

  return bad('Unknown request.');
}
