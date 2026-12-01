/**
 * The Iron Thunder server function (docs/IRON-PLAN.md, section 6). Four jobs:
 *
 *   load    the pupil's coins, races, wins and podiums, best time, and how many of today's 8 races are left;
 *   start   a Quick Race for the chosen car: a seed made here, the grid from it (shared/iron/race.ts `quickRace`), and 20
 *           questions from the pupil's focus and records (way A), kept where pupils can't read them. Only what to show is
 *           sent. Refused once today's 8 are done, unless the class has "Unlimited today";
 *   answer  marks a crate's answer against the kept question, once (`iron_claim_answer`), records it, and says how it went:
 *           right (quick right = the triple) or wrong (one Oil Slick) with the right answer;
 *   finish  replays the whole race itself (`replayRace`) from the seed, the pupil's keys and each crate's weapon as the
 *           server marked it (an answer that came too late for its crate is a plain roll, at most 3 a race, marked now),
 *           and saves only what the replay says: place, time, coins (10 + 8/5/3) and hub points (2, or 4 for a podium).
 *
 * Every job checks sign-in and the teacher's switch (`iron_enabled` through `settings_of`): while it is off, nothing is
 * handed out or saved. Logic only, with the database passed in (`Services`), so handler.test.ts and the preview run it
 * without Deno.
 */
import { CARS } from '../../../shared/iron/config';
import {
  armKind, coinsFor, DONE_TODAY, MAX_QUEUED, parseFinish, pointsFor, QUESTIONS_PER_RACE, racesLeft, type IronSave,
} from '../../../shared/iron/game';
import type { Arm } from '../../../shared/iron/items';
import { quickRace, type RaceSetup } from '../../../shared/iron/race';
import { replayRace } from '../../../shared/iron/replay';
import { quickMsForSave } from '../../../shared/maths/config';
import { packIdOfKey } from '../../../shared/maths/focus';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { makeRunQuestions, markQuestion, publicQuestion, sameAnswer, type MathsContext } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export type SaveStatus = 'best' | 'saved' | 'duplicate' | 'done-today';

/** A race's kept grid and questions, and the answers marked so far ({ "<slot>": { value, right, quick } }). */
export interface StoredRace {
  setup: RaceSetup;
  questions: Question[];
  answered: Record<string, { value: number; right: boolean; quick: boolean }>;
}

export interface Services {
  /** Who owns this sign-in token? Null if it's missing, expired or fake. */
  userIdFor(token: string): Promise<string | null>;
  /** The class's switch and "Unlimited today" for this pupil; null if they can't be read. */
  settings(player: string): Promise<{ enabled: boolean; unlimited: boolean } | null>;
  /** The pupil's maths records, the class's question settings and their focus (null if they can't be read). */
  mathsContext(player: string): Promise<MathsContext | null>;
  /** Keeps a race's grid and questions where pupils can't read them. False if they couldn't be kept. */
  storeRace(player: string, seed: number, setup: RaceSetup, questions: Question[]): Promise<boolean>;
  /** A race this pupil started (null if not theirs or unknown), or 'busy'. */
  loadRace(player: string, seed: number): Promise<StoredRace | null | 'busy'>;
  /** Marks a slot answered, once. False if it was answered already. */
  claimAnswer(player: string, seed: number, slot: number, value: number, right: boolean, quick: boolean): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (counted once by `once`). Never stops a race if it fails. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** The pupil's Iron Thunder and races finished today (NZ day). */
  load(player: string): Promise<Omit<IronSave, 'left'> & { today: number } | 'busy'>;
  /**
   * Saves a replayed race in one locked step: counts a seed once, refuses a 9th race today unless `unlimited`, adds the
   * coins and keeps the best time, and gives the hub points (none for races past the day's 8).
   */
  record(player: string, race: { seed: number; place: number; steps: number; bestLap: number; coins: number; points: number; inputs: string; unlimited: boolean }): Promise<{ status: SaveStatus; today: number; coins: number } | 'busy'>;
  random(): number;
  now(): number;
}

/** Requests one pupil may make a minute (a race is a start, up to 20 answers and a finish). */
export const MAX_REQUESTS_PER_MINUTE = 60;
const MAX_ANSWER_MS = 60_000;
const OFF = 'Iron Thunder is switched off for your class.';

/** Quick enough for the triple: under the pack's quick time (an untimed pack's right answers are always quick). */
export const isQuick = (key: string, ms: number): boolean => ms < quickMsForSave(packIdOfKey(key));

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleIron(request: Request): Promise<Response> {
    const cors = corsHeaders(request.headers.get('Origin'));
    const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

    const token = bearerToken(request);
    const player = token ? await services.userIdFor(token) : null;
    if (!player) return reply(401, { error: 'Please sign in again.' });
    if (!limiter.allow(player, MAX_REQUESTS_PER_MINUTE)) return reply(429, { error: 'Slow down a little!' });

    const body = (await readJsonBody(request)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') return reply(400, { error: "That couldn't be read." });

    // The teacher's switch, checked on every request. If it can't be read nothing is handed out.
    const settings = await services.settings(player);
    if (!settings) return reply(503, { error: "We couldn't reach the race track just now." });
    if (!settings.enabled) return reply(403, { error: OFF, code: 'off' });

    if (body.action === 'load') {
      const saved = await services.load(player);
      if (saved === 'busy') return reply(503, { error: "We couldn't load your garage just now." });
      const { today, ...rest } = saved;
      const save: IronSave = { ...rest, left: racesLeft(today, settings.unlimited) };
      return reply(200, save);
    }

    if (body.action === 'start') {
      const car = CARS.find((c) => c.id === body.car);
      if (!car) return reply(400, { error: "That car couldn't be found." });
      const saved = await services.load(player);
      if (saved === 'busy') return reply(503, { error: "We couldn't start the race just now." });
      const left = racesLeft(saved.today, settings.unlimited);
      if (left === 0) return reply(409, { error: DONE_TODAY, code: 'done-today' });
      const seed = 1 + Math.floor(services.random() * 0x7ffffffe);
      const setup = quickRace(car.id, seed);
      // No maths records (or no questions): the race still goes, every crate a plain roll.
      const context = await services.mathsContext(player);
      const questions = context ? makeRunQuestions(context, QUESTIONS_PER_RACE, () => services.random()) : [];
      if (!(await services.storeRace(player, seed, setup, questions))) return reply(503, { error: "We couldn't start the race just now." });
      return reply(200, { seed, setup, questions: questions.map((q, i) => publicQuestion(q, i)), left });
    }

    if (body.action === 'answer') {
      const { seed, slot, answer } = body;
      if (!Number.isInteger(seed) || !Number.isInteger(slot) || typeof answer !== 'number' || !Number.isFinite(answer) || Math.abs(answer) > 1_000_000) {
        return reply(400, { error: "That answer couldn't be read." });
      }
      const stored = await services.loadRace(player, seed as number);
      if (stored === 'busy') return reply(503, { error: "We couldn't check your answer just now." });
      const marked = stored ? markQuestion(stored.questions[slot as number]) : null;
      if (!marked) {
        console.warn('iron: refused an answer (no such question)');
        return reply(400, { error: "That answer couldn't be marked." });
      }
      const ms = readMs(body.ms);
      const result = await markOnce(services, player, seed as number, slot as number, answer, ms, marked);
      if (result === 'busy') return reply(503, { error: "We couldn't check your answer just now." });
      if (!result) return reply(400, { error: "You've already answered that one.", code: 'answered' });
      return reply(200, { right: result.right, quick: result.quick, answer: marked.answer, kind: armKind(result) });
    }

    if (body.action === 'finish') {
      const report = parseFinish(body);
      if (!report) return reply(400, { error: "That race couldn't be read." });
      const stored = await services.loadRace(player, report.seed);
      if (stored === 'busy') return reply(503, { error: "We couldn't save your race just now." });
      if (!stored) {
        // Logs say what was wrong, never who sent it.
        console.warn('iron: refused a finish (not their race)');
        return reply(400, { error: "That race couldn't be saved." });
      }
      // Plain rolls (no answer in time) only for crates that had a question, at most 3; their answers are marked now.
      const plainSlots = report.arms.filter(([slot, , plain]) => plain === 1 && slot < stored.questions.length).map(([slot]) => slot);
      if (plainSlots.length > MAX_QUEUED) {
        console.warn('iron: refused a finish (too many plain rolls)');
        return reply(400, { error: "That race couldn't be saved." });
      }
      for (const [slot, value, ms] of report.queued) {
        const marked = plainSlots.includes(slot) ? markQuestion(stored.questions[slot]) : null;
        if (!marked || String(slot) in stored.answered) continue;
        const result = await markOnce(services, player, report.seed, slot, value, readMs(ms), marked);
        if (result === 'busy') return reply(503, { error: "We couldn't save your race just now." });
      }
      // Each crate's weapon as the server marked it: plain, or from the answer (none marked = wrong).
      const you = stored.setup.cars.findIndex((c) => c.bot === undefined);
      const arms: Arm[] = report.arms.map(([slot, step, plain]) => ({
        step,
        kind: plain === 1 || slot >= stored.questions.length ? 'plain' : armKind(stored.answered[String(slot)]),
      }));
      const setup: RaceSetup = { ...stored.setup, arms: stored.setup.cars.map((_, k) => (k === you ? arms : [])) };
      const replay = replayRace(setup, stored.setup.cars.map((_, k) => (k === you ? report.log : null)));
      const me = replay.cars[you];
      if (!me || me.finished < 0) {
        console.warn('iron: refused a finish (the replay did not finish)');
        return reply(400, { error: "That race couldn't be saved." });
      }
      const coins = coinsFor(me.place);
      const saved = await services.record(player, {
        seed: report.seed, place: me.place, steps: me.finished, bestLap: me.bestLap, coins, points: pointsFor(me.place), inputs: report.inputs, unlimited: settings.unlimited,
      });
      if (saved === 'busy') return reply(503, { error: "We couldn't save your race just now." });
      if (saved.status === 'done-today') return reply(409, { error: DONE_TODAY, code: 'done-today' });
      return reply(200, {
        result: saved.status, place: me.place, steps: me.finished, bestLap: me.bestLap, coins: saved.status === 'duplicate' ? 0 : coins,
        totalCoins: saved.coins, left: racesLeft(saved.today, settings.unlimited),
        order: replay.cars.map((c) => ({ carId: c.carId, place: c.place, finished: c.finished })),
      });
    }

    return reply(400, { error: "That couldn't be read." });
  };
}

const readMs = (ms: unknown): number => Math.round(Math.min(typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 ? ms : MAX_ANSWER_MS, MAX_ANSWER_MS));

/** Marks one answer, claims its slot once and records it. Null if it was answered already. */
async function markOnce(
  services: Services, player: string, seed: number, slot: number, value: number, ms: number, marked: { answer: number; key: string },
): Promise<{ right: boolean; quick: boolean } | null | 'busy'> {
  const right = sameAnswer(value, marked.answer);
  const quick = right && isQuick(marked.key, ms);
  const claimed = await services.claimAnswer(player, seed, slot, value, right, quick);
  if (claimed === 'busy') return 'busy';
  if (!claimed) return null;
  try {
    await services.recordAnswers(player, `${seed}:${slot}`, [{ key: marked.key, correct: right, ms, at: services.now(), given: value }]);
  } catch {
    // The maths records are a bonus: if they can't be updated the race still goes on.
    console.error('iron: the maths records could not be updated');
  }
  return { right, quick };
}
