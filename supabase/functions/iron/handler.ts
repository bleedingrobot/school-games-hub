/**
 * The Iron Thunder server function (docs/IRON-PLAN.md, sections 6, 10 and 11). Five jobs:
 *
 *   load    the pupil's coins, races, wins and podiums, best time, how many of today's 8 races are left, cups won, the cup
 *           in progress, whether Chief's guided go is done, and best Time Trial laps;
 *   start   a race in a mode (shared/iron/race.ts): Quick Race, a Grand Prix cup race (a new cup on a tier that is open, or
 *           the next race of the cup in progress, which can always be finished even past the day's 8), Time Trial (no
 *           crates, with the ghost of your best lap), Eliminator, or Chief's guided go (never one of the 8). A seed made
 *           here, the grid from it, and 20 questions from the pupil's focus and records (way A), kept where pupils can't
 *           read them. Only what to show is sent. Refused once today's 8 are done, unless the class has "Unlimited today";
 *   answer  marks a crate's answer against the kept question, once (`iron_claim_answer`), records it, and says how it went:
 *           right (quick right = the triple) or wrong (one Oil Slick) with the right answer;
 *   finish  replays the whole race itself (`replayRace`) from the seed, the pupil's keys and each crate's weapon as the
 *           server marked it (an answer that came too late for its crate is a plain roll, at most 3 a race, marked now),
 *           and saves only what the replay says: place, time, coins (10 + 8/5/3) and hub points (2, or 4 for a podium);
 *           a cup race adds its points (15-12-10-8-6-4-2-1, from the server's places only) and the 4th race settles the
 *           cup (+5 coins for a win, ×1.5 on Gold; the next tier opens); a Time Trial keeps its best lap as the ghost;
 *   guide   Chief's guided go seen or skipped (also saved when the guided race finishes).
 *
 * Live races (Stage 6, shared/iron/live.ts): `live-open` (the host: a Lobby code; the 41st live race at once is turned
 * away), `live-join` (by code, same school, at most 4), each with the racer's 5 pit crew questions (answered through
 * `answer`, kept under the race's shared seed) and a signed ticket for the Cloudflare room; `live-start` (the grid: the
 * racers and Medium computer cars); `live-finish` (replays that racer's car alone from its keys, the loads its pit crew
 * answers earned and its recorded pushes, hits and weapons, and refuses anything that doesn't replay to the same finish;
 * the place is among the racers, from the replayed steps; coins and points for the day's first 8 live races).
 *
 * Every job checks sign-in and the teacher's switch (`iron_enabled` through `settings_of`): while it is off, nothing is
 * handed out or saved. Logic only, with the database passed in (`Services`), so handler.test.ts and the preview run it
 * without Deno.
 */
import { CARS } from '../../../shared/iron/config';
import {
  afterCupRace, cupById, cupGrid, cupWinCoins, tierOpen, type CupAfter, type CupRun, type CupsWon,
} from '../../../shared/iron/cups';
import {
  armKind, coinsFor, DONE_TODAY, MAX_QUEUED, parseFinish, pointsFor, QUESTIONS_PER_RACE, racesLeft, TRIAL_COINS, TRIAL_POINTS,
  type IronSave,
} from '../../../shared/iron/game';
import type { Arm } from '../../../shared/iron/items';
import {
  carOfRacer, IRON_EDGE, LIVE_CAP, LIVE_FULL, liveArms, liveRace, loadOf, parseLiveFinish, PIT_QUESTIONS, replayLive, rollsFit,
} from '../../../shared/iron/live';
import { buyItem, wearItem, wornOn, type GarageState } from '../../../shared/iron/garage';
import { ARENA_LIVES, isArenaMode } from '../../../shared/iron/arena';
import { arenaGame, cupRace, elimRace, guideRace, pickableTrack, quickRace, salvageHunt, trialRace, type RaceMode, type RaceSetup } from '../../../shared/iron/race';
import { boltsFound, SALVAGE_BOLTS, salvageCoins, salvagePoints } from '../../../shared/iron/salvage';
import { replayRace } from '../../../shared/iron/replay';
import { quickMsForSave } from '../../../shared/maths/config';
import { packIdOfKey } from '../../../shared/maths/focus';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { endIfWrong, makeRunQuestions, markQuestion, publicQuestion, sameAnswer, type MathsContext } from '../../../shared/maths/serverQuestions';
import type { Question } from '../../../shared/maths/skillPack';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export type SaveStatus = 'best' | 'saved' | 'duplicate' | 'done-today' | 'stale';

/** What a finish saves beside the race itself (record_iron_race in the migration). */
export interface RaceExtras {
  mode: RaceMode;
  /** A cup race: the cup run it was raced in (race 0 = a new cup, which replaces any other), the run to keep and the cups won. */
  expect?: { cup: string; tier: number; race: number };
  run?: CupRun | null;
  cups?: CupsWon;
  /** A Time Trial: its best lap, kept as the ghost if it beats the last one. */
  trial?: { track: string; lap: number; setup: RaceSetup; inputs: string };
  /** What the replay found, for the achievements: orange boosts, crates answered right, a Derby won with every life. */
  feats?: { orange: number; crates: number; flawless: boolean };
}

/** The ghost of a pupil's best Time Trial lap: the race it came from (setup and keys) and the lap's length in steps. */
export interface Ghost {
  lap: number;
  setup: RaceSetup;
  inputs: string;
}

/** `garageRaw`: the garage exactly as kept, so a Garage save can check nothing changed since it was read. */
type Loaded = Omit<IronSave, 'left'> & { today: number; garageRaw: unknown };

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
  settings(player: string): Promise<{ enabled: boolean; unlimited: boolean; /** A Century Chest Double Turns Day: twice the 8 races. */ double?: boolean } | null>;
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
  load(player: string): Promise<Loaded | 'busy'>;
  /**
   * Saves a replayed race in one locked step: counts a seed once, refuses a 9th race today unless `unlimited`, adds the
   * coins and keeps the best time, and gives the hub points (none for races past the day's 8); then the cup run, cups won
   * or Time Trial ghost (`extras`). 'stale' = the cup run has moved on since this race started (nothing saved).
   */
  record(player: string, race: { seed: number; place: number; steps: number; bestLap: number; coins: number; points: number; inputs: string; unlimited: boolean; extras: RaceExtras }): Promise<{ status: SaveStatus; today: number; coins: number } | 'busy'>;
  /** The ghost of the pupil's best Time Trial lap on a track (null if none yet). */
  ghost(player: string, track: string): Promise<Ghost | null | 'busy'>;
  /** Chief's guided go: seen. */
  guideDone(player: string): Promise<boolean>;
  /** The Garage: keeps `garage` and takes `cost` coins only if the kept garage is still `expect`. Coins left, or null. */
  saveGarage(player: string, expect: unknown, garage: GarageState, cost: number): Promise<number | null | 'busy'>;
  /** Live races (missing: no Cloudflare room, so the Live button says they're off). */
  live?: LiveServices;
  random(): number;
  now(): number;
}

/** A live race as kept (iron_live_load). */
export interface LiveRow {
  id: number;
  seed: number;
  track: string;
  setup: RaceSetup | null;
  started: boolean;
  racers: { racer: number; player: string; car: string; name: string; steps: number | null }[];
}

export type LiveJoined = { id: number; seed: number; track: string; racer: number; name: string; started: boolean };

export interface LiveServices {
  open(player: string, seed: number, track: string, car: string, cap: number): Promise<{ id: number; code: string; racer: number; name: string } | 'full' | 'busy'>;
  join(player: string, code: string, car: string): Promise<LiveJoined | 'none' | 'started' | 'full' | 'school' | 'busy'>;
  load(id: number): Promise<LiveRow | null | 'busy'>;
  start(player: string, id: number, setup: RaceSetup): Promise<RaceSetup | null | 'busy'>;
  /** `place`: an arena game's place among the racers (from the room's signed order); a race's comes from the replayed steps. */
  record(player: string, id: number, steps: number, bestLap: number, inputs: string, place?: number): Promise<{ status: 'saved' | 'extra' | 'duplicate'; place: number; racers: number; coins: number; total: number } | 'busy'>;
  /** An arena game's final order (car numbers, first to last), if the room signed it for this race; else null. */
  result(fin: string, id: number): Promise<number[] | null>;
  /** A signed ticket for the race's Cloudflare room. */
  ticket(id: number, player: string, racer: number, car: string, name: string, wear: string[]): Promise<{ url: string; ticket: string }>;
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
      const { today, garageRaw: _raw, ...rest } = saved;
      const save: IronSave = { ...rest, left: racesLeft(today, settings.unlimited, settings.double) };
      return reply(200, save);
    }

    if (body.action === 'buy' || body.action === 'wear') {
      const saved = await services.load(player);
      if (saved === 'busy') return reply(503, { error: "We couldn't reach the Garage just now." });
      let garage: GarageState;
      let cost = 0;
      if (body.action === 'buy') {
        const bought = buyItem(saved.garage, saved.coins, body.item);
        if (bought === 'unknown') return reply(400, { error: "That isn't in the Garage." });
        if (bought === 'owned') return reply(409, { error: 'You have that already.', code: 'owned' });
        if (bought === 'coins') return reply(409, { error: 'Not enough coins yet: win some races!', code: 'coins' });
        garage = bought.garage;
        cost = saved.coins - bought.coins;
      } else {
        const worn = wearItem(saved.garage, body.car, body.slot, body.item ?? null);
        if (!worn) return reply(400, { error: "That can't be worn." });
        garage = worn;
      }
      const left = await services.saveGarage(player, saved.garageRaw, garage, cost);
      if (left === 'busy') return reply(503, { error: "We couldn't reach the Garage just now." });
      if (left === null) return reply(409, { error: 'Your Garage changed: try again.', code: 'stale' });
      return reply(200, { coins: left, garage });
    }

    if (body.action === 'guide') {
      if (!(await services.guideDone(player))) return reply(503, { error: "We couldn't save that just now." });
      return reply(200, { guide: true });
    }

    if (body.action === 'start') {
      const car = CARS.find((c) => c.id === body.car);
      if (!car) return reply(400, { error: "That car couldn't be found." });
      const mode: RaceMode = body.mode === undefined ? 'quick' : (body.mode as RaceMode);
      if (!['quick', 'cup', 'trial', 'elim', 'guide', 'salvage'].includes(mode) && !isArenaMode(mode)) return reply(400, { error: "That race couldn't be found." });
      // Quick Race, Time Trial, Eliminator and the arena games: the track the pupil picked (Scrapyard if none). Cups bring their own.
      const track = body.track === undefined ? 'scrapyard' : body.track;
      if (!pickableTrack(track)) return reply(400, { error: "That track couldn't be found." });
      const saved = await services.load(player);
      if (saved === 'busy') return reply(503, { error: "We couldn't start the race just now." });
      const left = racesLeft(saved.today, settings.unlimited, settings.double);
      const seed = 1 + Math.floor(services.random() * 0x7ffffffe);
      let setup: RaceSetup;
      let carryOn = false;
      if (mode === 'cup') {
        const cup = cupById(body.cup);
        const tier = body.tier;
        if (!cup || !Number.isInteger(tier) || !tierOpen(saved.cups, cup.id, tier as number)) return reply(409, { error: 'Win the tier before to open that one.', code: 'locked' });
        const run = saved.run;
        // The cup in progress (same cup and tier) carries on with its own grid, even past the day's 8.
        carryOn = !!run && run.cup === cup.id && run.tier === tier;
        setup = carryOn && run ? cupRace(cup, run.tier, run.race, run.grid, seed) : cupRace(cup, tier as number, 0, cupGrid(cup, car.id, seed), seed);
      } else if (mode === 'trial') setup = trialRace(car.id, seed, track);
      else if (mode === 'elim') setup = elimRace(car.id, seed, track);
      else if (mode === 'salvage') setup = salvageHunt(car.id, seed, track);
      else if (isArenaMode(mode)) setup = arenaGame(mode, car.id, seed, track);
      else if (mode === 'guide') setup = guideRace(car.id, seed);
      else setup = quickRace(car.id, seed, track);
      // Chief's guided go is never one of the 8; a cup in progress can always be finished.
      if (left === 0 && mode !== 'guide' && !carryOn) return reply(409, { error: DONE_TODAY, code: 'done-today' });
      // Time Trial has no crates, so no questions. No maths records (or no questions): every crate a plain roll.
      const context = mode === 'trial' ? null : await services.mathsContext(player);
      const questions = context ? makeRunQuestions(context, QUESTIONS_PER_RACE, () => services.random()) : [];
      if (!(await services.storeRace(player, seed, setup, questions))) return reply(503, { error: "We couldn't start the race just now." });
      const ghost = mode === 'trial' ? await services.ghost(player, setup.track) : null;
      return reply(200, { seed, setup, questions: questions.map((q, i) => publicQuestion(q, i)), left, ghost: ghost === 'busy' ? null : ghost });
    }

    if (typeof body.action === 'string' && body.action.startsWith('live-')) {
      const live = IRON_EDGE ? services.live : undefined;
      if (!live) return reply(503, { error: "Live races aren't on just now. Try a solo race!", code: 'no-live' });
      return handleLive(services, live, player, body, reply);
    }

    if (body.action === 'answer') {
      const { seed, slot, answer } = body;
      if (!Number.isInteger(seed) || !Number.isInteger(slot) || typeof answer !== 'number' || !Number.isFinite(answer) || Math.abs(answer) > 1_000_000_000) {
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
      return reply(200, { right: result.right, quick: result.quick, answer: marked.answer, kind: armKind(result), ...endIfWrong(stored?.questions[slot as number], result.right) });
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
      // Stage 8a: what the replay shows for the achievements (orange boosts, and a Derby's lives at the end).
      let orange = 0;
      let lives = 0;
      let bolts = 0;
      const replay = replayRace(setup, stored.setup.cars.map((_, k) => (k === you ? report.log : null)), {
        onStep: (race, events) => {
          for (const e of events) if (e.kind === 'boost-orange' && e.car === you) orange++;
          lives = race.world.arena?.lives[you] ?? 0;
          if (race.world.salvage) bolts = boltsFound(race.world.salvage);
        },
      });
      const me = replay.cars[you];
      if (!me || me.finished < 0) {
        console.warn('iron: refused a finish (the replay did not finish)');
        return reply(400, { error: "That race couldn't be saved." });
      }
      const order = replay.cars.map((c) => ({ carId: c.carId, place: c.place, finished: c.finished }));
      const mode: RaceMode = stored.setup.mode ?? 'quick';

      // Chief's guided go: nothing to win, never one of the 8; it only says the guide is done.
      if (mode === 'guide') {
        await services.guideDone(player);
        const now = await services.load(player);
        return reply(200, {
          result: 'guide', place: me.place, steps: me.finished, bestLap: me.bestLap, coins: 0, totalCoins: now === 'busy' ? 0 : now.coins,
          left: now === 'busy' ? null : racesLeft(now.today, settings.unlimited, settings.double), order,
        });
      }

      // Salvage Hunt pays by the bolts found (salvage.ts); a Time Trial as a finish.
      let coins = mode === 'trial' ? TRIAL_COINS : mode === 'salvage' ? salvageCoins(bolts) : coinsFor(me.place);
      const points = mode === 'trial' ? TRIAL_POINTS : mode === 'salvage' ? salvagePoints(bolts) : pointsFor(me.place);
      const crates = Object.values(stored.answered).filter((a) => a.right).length;
      const extras: RaceExtras = { mode, feats: { orange, crates, flawless: mode === 'derby' && me.place === 1 && lives === ARENA_LIVES } };
      let cup: (CupAfter & { cup: string; tier: number; race: number; bonus: number }) | null = null;
      let unlimited = settings.unlimited;
      if (mode === 'cup' && stored.setup.cup) {
        const { id, tier, race } = stored.setup.cup;
        const loaded = await services.load(player);
        if (loaded === 'busy') return reply(503, { error: "We couldn't save your race just now." });
        // Race 0 starts the cup afresh; later races must be the next race of the cup in progress.
        const run: CupRun | null = race === 0
          ? { cup: id, tier, grid: stored.setup.cars.map((c) => c.carId), race: 0, points: stored.setup.cars.map(() => 0) }
          : loaded.run && loaded.run.cup === id && loaded.run.tier === tier && loaded.run.race === race ? loaded.run : null;
        if (!run) {
          // The cup has moved on: this race was saved already (sent twice: 'duplicate') or is out of date ('stale').
          const again = await services.record(player, {
            seed: report.seed, place: me.place, steps: me.finished, bestLap: me.bestLap, coins: 0, points: 0, inputs: report.inputs, unlimited: true,
            extras: { mode, expect: { cup: id, tier, race } },
          });
          if (again === 'busy') return reply(503, { error: "We couldn't save your race just now." });
          if (again.status !== 'duplicate') return reply(409, { error: 'That cup has moved on since this race started.', code: 'stale' });
          return reply(200, {
            result: 'duplicate', place: me.place, steps: me.finished, bestLap: me.bestLap, coins: 0, totalCoins: again.coins,
            left: racesLeft(again.today, settings.unlimited, settings.double), order, cup: null,
          });
        }
        const after = afterCupRace(run, replay.cars.map((c) => c.place));
        const bonus = after.won ? cupWinCoins(tier) : 0;
        coins += bonus;
        extras.expect = { cup: id, tier, race };
        extras.run = after.run;
        if (after.won) extras.cups = { ...loaded.cups, [id]: Math.max(loaded.cups[id] ?? 0, tier + 1) };
        cup = { ...after, cup: id, tier, race, bonus };
        // A cup already started can always be finished, even past the day's 8 (those races earn no hub points).
        if (race > 0) unlimited = true;
      }
      if (mode === 'trial') extras.trial = { track: stored.setup.track, lap: me.bestLap, setup: stored.setup, inputs: report.inputs };

      // Salvage Hunt is driven alone: a win only for every bolt (so it doesn't hand out wins and podiums).
      const place = mode === 'salvage' ? (bolts >= SALVAGE_BOLTS ? 1 : 4) : me.place;
      const saved = await services.record(player, {
        seed: report.seed, place, steps: me.finished, bestLap: me.bestLap, coins, points, inputs: report.inputs, unlimited, extras,
      });
      if (saved === 'busy') return reply(503, { error: "We couldn't save your race just now." });
      if (saved.status === 'done-today') return reply(409, { error: DONE_TODAY, code: 'done-today' });
      if (saved.status === 'stale') return reply(409, { error: 'That cup has moved on since this race started.', code: 'stale' });
      const duplicate = saved.status === 'duplicate';
      return reply(200, {
        result: saved.status, place, steps: me.finished, bestLap: me.bestLap, coins: duplicate ? 0 : coins,
        totalCoins: saved.coins, left: racesLeft(saved.today, settings.unlimited, settings.double), order, ...(mode === 'salvage' ? { bolts } : {}),
        cup: duplicate || !cup ? null : { cup: cup.cup, tier: cup.tier, race: cup.race, points: cup.points, table: cup.table, done: cup.done, place: cup.place, won: cup.won, bonus: cup.bonus },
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

type Reply = (status: number, body: object) => Response;
const NOT_NOW = "We couldn't reach the race track just now.";
const JOIN_ERRORS: Record<string, [number, string]> = {
  none: [404, "There's no live race with that code."],
  started: [409, 'That race has already started.'],
  full: [409, 'That race is full (4 racers).'],
  school: [403, "That race is at another school."],
};

/** The live race jobs (live-open, live-join, live-start, live-finish). */
async function handleLive(services: Services, live: LiveServices, player: string, body: Record<string, unknown>, reply: Reply): Promise<Response> {
  /** The racer's pit crew: their 5 questions kept under the race's seed (kept once), what to show and how each went. */
  const pitCrew = async (seed: number, track: string, car: string) => {
    const context = await services.mathsContext(player);
    const questions = context ? makeRunQuestions(context, PIT_QUESTIONS, () => services.random()) : [];
    const setup: RaceSetup = { track, seed, cars: [{ carId: car }], mode: 'live' };
    if (!(await services.storeRace(player, seed, setup, questions))) return null;
    const stored = await services.loadRace(player, seed);
    if (!stored || stored === 'busy') return null;
    return {
      questions: stored.questions.map((q, i) => publicQuestion(q, i)),
      loads: stored.questions.map((_, i) => (String(i) in stored.answered ? loadOf(stored.answered[String(i)]) : null)),
    };
  };

  if (body.action === 'live-open' || body.action === 'live-join') {
    const car = CARS.find((c) => c.id === body.car);
    if (!car) return reply(400, { error: "That car couldn't be found." });
    let joined: LiveJoined & { code?: string };
    if (body.action === 'live-open') {
      const track = body.track === undefined ? 'scrapyard' : body.track;
      if (!pickableTrack(track)) return reply(400, { error: "That track couldn't be found." });
      const seed = 1 + Math.floor(services.random() * 0x7ffffffe);
      const opened = await live.open(player, seed, track, car.id, LIVE_CAP);
      if (opened === 'busy') return reply(503, { error: NOT_NOW });
      if (opened === 'full') return reply(409, { error: LIVE_FULL, code: 'full' });
      joined = { id: opened.id, code: opened.code, seed, track, racer: opened.racer, name: opened.name, started: false };
    } else {
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      if (!/^[0-9]{4}$/.test(code)) return reply(400, { error: 'A race code is 4 numbers.' });
      const got = await live.join(player, code, car.id);
      if (got === 'busy') return reply(503, { error: NOT_NOW });
      if (typeof got === 'string') return reply(JOIN_ERRORS[got][0], { error: JOIN_ERRORS[got][1], code: got });
      joined = { ...got, code };
    }
    const pit = await pitCrew(joined.seed, joined.track, car.id);
    if (!pit) return reply(503, { error: NOT_NOW });
    // The Garage looks this car wears, so the other racers see them (looks only; a busy load just races plain).
    const saved = await services.load(player);
    const wear = saved === 'busy' ? [] : wornOn(saved.garage, car.id);
    const room = await live.ticket(joined.id, player, joined.racer, car.id, joined.name, wear);
    return reply(200, { ...joined, ...pit, room });
  }

  const id = body.id;
  if (!Number.isSafeInteger(id) || (id as number) <= 0) return reply(400, { error: "That race couldn't be found." });
  const row = await live.load(id as number);
  if (row === 'busy') return reply(503, { error: NOT_NOW });
  const mine = row?.racers.find((r) => r.player === player);
  if (!row || !mine) return reply(404, { error: "That race couldn't be found." });

  if (body.action === 'live-start') {
    // The host picks a race or an arena game (Stage 7b); a race already started keeps its grid.
    const mode = body.mode === undefined || body.mode === 'race' ? 'race' : isArenaMode(body.mode) ? body.mode : null;
    if (!mode) return reply(400, { error: "That game couldn't be found." });
    const setup = row.setup ?? liveRace(row.racers.map((r) => ({ racer: r.racer, carId: r.car })), row.seed, row.track, mode);
    const started = await live.start(player, row.id, setup);
    if (started === 'busy' || !started) return reply(503, { error: NOT_NOW });
    return reply(200, { setup: started });
  }

  if (body.action === 'live-finish') {
    const report = parseLiveFinish(body);
    const refuse = (why: string) => {
      // Logs say what was wrong, never who sent it.
      console.warn(`iron: refused a live finish (${why})`);
      return reply(400, { error: "That race couldn't be saved." });
    };
    if (!report) return refuse('out of shape');
    if (!row.setup) return refuse('not started');
    const me = carOfRacer(row.setup, mine.racer);
    if (me < 0) return refuse('not in the grid');
    const stored = await services.loadRace(player, row.seed);
    if (stored === 'busy') return reply(503, { error: NOT_NOW });
    const loads = Array.from({ length: PIT_QUESTIONS }, (_, i) => loadOf(stored?.answered[String(i)]));
    const arms = liveArms(report.arms, loads);
    if (!arms) return refuse('better loads than the answers');
    if (!rollsFit(report.arms, report.rolls)) return refuse('weapons that do not fit the loads');
    // An arena game: the place is the racer's among the racers in the room's signed order (the score came from every
    // device through the room, so this car's own replay can't settle it; arena.ts).
    if (isArenaMode(row.setup.mode)) {
      const order = report.fin ? await live.result(report.fin, row.id) : null;
      if (!order || order.length !== row.setup.cars.length || !order.includes(me)) return refuse('no signed result');
      const racers = order.filter((k) => row.setup!.cars[k]?.racer !== undefined);
      const place = racers.indexOf(me) + 1;
      const saved = await live.record(player, row.id, report.steps, 0, report.inputs, place);
      if (saved === 'busy') return reply(503, { error: "We couldn't save your race just now." });
      return reply(200, { result: saved.status, place: saved.place, racers: saved.racers, coins: saved.coins, totalCoins: saved.total, steps: report.steps, bestLap: 0 });
    }
    const again = replayLive(row.setup, me, report.log, arms, report.pushes, report.hits, report.rolls);
    if (again.finished < 0 || again.finished !== report.steps) return refuse('the replay did not finish the same');
    const saved = await live.record(player, row.id, again.finished, again.bestLap, report.inputs);
    if (saved === 'busy') return reply(503, { error: "We couldn't save your race just now." });
    return reply(200, { result: saved.status, place: saved.place, racers: saved.racers, coins: saved.coins, totalCoins: saved.total, steps: again.finished, bestLap: again.bestLap });
  }

  return reply(400, { error: "That couldn't be read." });
}
