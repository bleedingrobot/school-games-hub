/**
 * The Century Club server function (docs/plans/ladder-100/PLAN.md). Two jobs:
 *
 *   start    checks the class has Century Club on and the day isn't full, works out what the pupil may ask (My step, Past
 *            steps, something new) from their records, makes a set of 10 questions, keeps them where pupils can't read
 *            them and sends only what to show. Speed sets also carry each answer scrambled, so the pad can flash at once.
 *   answers  marks 1 to 10 answers of a set against the kept questions (each slot once), counts them on the day (guesses
 *            don't count) and records them in the pupil's maths records like any game answer.
 */
import { centuryView, hideAnswer, makeSet, skillsFor } from '../../../shared/century/choices';
import { CHECKPOINT_POINTS, DAILY_MAX, GUESS_MS, MAX_ANSWER_MS, MODES, PICKS, SET_SIZE, SETS_KEPT, type Mode, type Pick } from '../../../shared/century/config';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { markQuestion, publicQuestion, sameAnswer, type MathsContext, type PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export interface StoredSet {
  mode: Mode;
  pick: Pick;
  questions: Question[];
  answered: Record<string, { value: number; right: boolean }>;
}

export interface DayRow {
  answered: number;
  right_answers: number;
  speed: number;
  chill: number;
  speed_sets: number;
  chill_sets: number;
  best_flame: number;
  done_at: string | null;
}

export interface Recorded {
  claimed: number[];
  reached: number[];
  setDone: boolean;
  day: DayRow | null;
}

export interface Services {
  userIdFor(token: string): Promise<string | null>;
  /** Century Club switched on for this pupil's class (null if it can't be read: then it goes ahead). */
  switchedOn(player: string): Promise<boolean | null>;
  /** Answers counted today (null if it can't be read). */
  countedToday(player: string): Promise<number | null>;
  mathsContext(player: string): Promise<MathsContext | null>;
  /** Keeps the timing switches fresh (Admin > Ladder timing), so Speed knows which skills have a clock. */
  loadTiming(): Promise<void>;
  storeSet(player: string, seed: string, mode: Mode, pick: Pick, skills: string[], questions: Question[]): Promise<boolean>;
  loadSet(player: string, seed: string): Promise<StoredSet | null | 'busy'>;
  record(player: string, seed: string, items: { slot: number; value: number; right: boolean; counts: boolean }[], flame: number): Promise<Recorded | 'busy'>;
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  now(): number;
  randomHex(bytes: number): string;
}

export interface StartReply {
  seed: string;
  mode: Mode;
  pick: Pick;
  skills: string[];
  questions: PublicQuestion[];
  /** Speed only: each answer scrambled (shared/century/choices.ts showAnswer). */
  checks?: string[];
  counted: number;
}

/** Requests one pupil may make a minute: Chill sends one answer at a time. */
export const MAX_REQUESTS_PER_MINUTE = 90;
const FULL = `That's ${DAILY_MAX} today: amazing! Come back tomorrow for more.`;

const cleanMs = (ms: unknown) => (typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 ? Math.round(Math.min(ms, MAX_ANSWER_MS)) : MAX_ANSWER_MS);

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleCentury(request: Request): Promise<Response> {
    const cors = corsHeaders(request.headers.get('Origin'));
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

    const token = bearerToken(request);
    const player = token ? await services.userIdFor(token) : null;
    if (!player) return reply(401, { error: 'Please sign in again.' });
    if (!limiter.allow(player, MAX_REQUESTS_PER_MINUTE)) return reply(429, { error: 'Slow down a little!' });

    const body = (await readJsonBody(request)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') return reply(400, { error: "That couldn't be read." });

    if (body.action === 'start') {
      const mode = MODES.find((m) => m === body.mode);
      const pick = PICKS.find((p) => p === body.pick);
      const skill = typeof body.skill === 'string' && body.skill.length <= 60 ? body.skill : undefined;
      if (!mode || !pick || (body.skill !== undefined && body.skill !== null && skill === undefined)) return reply(400, { error: "That choice couldn't be read." });
      if ((await services.switchedOn(player)) === false) return reply(403, { error: 'Century Club is switched off for your class.', code: 'off' });
      const counted = await services.countedToday(player);
      if (counted !== null && counted >= DAILY_MAX) return reply(409, { error: FULL, code: 'full' });
      const context = await services.mathsContext(player);
      if (!context) return reply(503, { error: "We couldn't load your ladder just now." });
      await services.loadTiming();
      const view = centuryView(context.facts, context.focus, context.settings);
      const skills = skillsFor(view, mode, pick, skill);
      if (!skills) return reply(400, { error: mode === 'speed' ? 'That has no quick facts to do. Try Chill and think.' : "That can't be picked right now.", code: 'not-allowed' });
      const seed = services.randomHex(16);
      const questions = makeSet(context, skills, mode, seed);
      if (questions.length === 0) return reply(400, { error: "There's nothing to ask there yet. Try another.", code: 'empty' });
      if (!(await services.storeSet(player, seed, mode, pick, skills, questions))) return reply(503, { error: "The set couldn't start." });
      const started: StartReply = {
        seed,
        mode,
        pick,
        skills,
        questions: questions.map((q, slot) => publicQuestion(q, slot)),
        ...(mode === 'speed' ? { checks: questions.map((q, slot) => hideAnswer(seed, slot, markQuestion(q)?.answer ?? NaN)) } : {}),
        counted: counted ?? 0,
      };
      return reply(200, started);
    }

    if (body.action === 'answers') {
      const { seed, items } = body;
      const flame = Number.isInteger(body.flame) && (body.flame as number) >= 0 ? Math.min(body.flame as number, 1000) : 0;
      if (typeof seed !== 'string' || !/^[0-9a-f]{16,40}$/.test(seed) || !Array.isArray(items) || items.length < 1 || items.length > SET_SIZE) {
        return reply(400, { error: "Those answers couldn't be read." });
      }
      const set = await services.loadSet(player, seed);
      if (set === 'busy') return reply(503, { error: "We couldn't check your answers just now." });
      if (!set) return reply(400, { error: "That set couldn't be found." });
      const marked: { slot: number; value: number; right: boolean; counts: boolean; key: string; answer: number; ms: number }[] = [];
      for (const raw of items) {
        const item = raw as Record<string, unknown> | null;
        const slot = item?.slot;
        const value = item?.value;
        if (!Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1_000_000_000) {
          return reply(400, { error: "Those answers couldn't be read." });
        }
        const q = markQuestion(set.questions[slot as number]);
        if (!q) return reply(400, { error: "That answer couldn't be marked." });
        if (marked.some((m) => m.slot === slot)) continue;
        const ms = cleanMs(item?.ms);
        const right = sameAnswer(value, q.answer);
        // Past steps are practice only (James, 3 Dec 2026): they never count to the 100, so no checkpoints, chest or game rewards.
        marked.push({ slot: slot as number, value, right, counts: set.pick !== 'past' && (right || ms >= GUESS_MS), key: q.key, answer: q.answer, ms });
      }
      const saved = await services.record(
        player,
        seed,
        marked.map(({ slot, value, right, counts }) => ({ slot, value, right, counts })),
        flame,
      );
      if (saved === 'busy') return reply(503, { error: "We couldn't save your answers just now." });
      const claimed = new Set(saved.claimed);
      const fresh = marked.filter((m) => claimed.has(m.slot));
      if (fresh.length) {
        try {
          await services.recordAnswers(
            player,
            `${seed}:${fresh.map((m) => m.slot).join(',')}`,
            fresh.map((m) => ({ key: m.key, correct: m.right, ms: m.ms, at: services.now(), ...(m.right ? {} : { given: m.value }) })),
          );
        } catch {
          console.error('century: the maths records could not be updated');
        }
      }
      return reply(200, {
        results: marked.map((m) => ({ slot: m.slot, right: m.right, answer: m.answer, counted: claimed.has(m.slot) && m.counts })),
        reached: saved.reached,
        setDone: saved.setDone,
        day: saved.day,
      });
    }

    return reply(400, { error: "That couldn't be read." });
  };
}

export { CHECKPOINT_POINTS, DAILY_MAX, SETS_KEPT };
