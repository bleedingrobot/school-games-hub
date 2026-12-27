/**
 * What the `diamond` server function does with a request from a signed-in pupil (docs/DIAMOND-PLAN.md, section 5).
 * The function (supabase/functions/diamond/handler.ts) checks the sign-in and the rate first; the preview's trial
 * backend calls this with services that keep everything in the browser, so both run exactly the same rules.
 *
 *   load        the pupil's progress (a new pupil starts at level 1) and the server's clock;
 *   levelStart  checks the level may start today, charges the boosts, makes the level's Hold on! questions (way A, from
 *               the pupil's focus) and keeps them with a fresh seed; sends the questions without their answers;
 *   answer      marks one Hold on! answer against the stored question, once, and records it for the maths records;
 *   levelEnd    replays the level from its seed, the recorded Drop ticks and the server's own marks, and saves what the
 *               replay says (a level ends once); gives points;
 *   buy, wear   the Claw Workshop;
 *   fit         the Fossil Museum's Fit the bone question for a new bone (no value: the question; a value: marks it, once);
 *   swap        the Bone Box: 2 spare copies of a bone for a missing bone of a skeleton already started;
 *   craft       the Jeweller's Bench: makes a piece from Gem Pouch gems and coins (docs/DIAMOND-JEWELLER-PLAN.md);
 *   polish      Polish! for a made piece: no slot starts (or picks up) a round of 3 questions from the pupil's own focus,
 *               made and kept on the server; a slot and value marks one answer, once, and records it for the maths records;
 *   wearJewel   puts a made piece on Nugget (or takes it off);
 *   hatch       a Dig Pet from a waiting egg (docs/DIAMOND-PET-PLAN.md); pickPet chooses which pet rides on the claw;
 *   treat       starts today's Treat Time: 5 questions from the pupil's focus, kept like a level's (as level 1, under
 *               `Player.treatSeed`) and marked one at a time by `answer`, which gives the pet its XP.
 *
 * Nothing that counts comes from the browser: the seed, the questions and the marks are the server's, and the result is
 * the replay's. Progress is saved only if nothing else saved it in between (a version number), so two tabs can't both
 * spend the same coins.
 */
import { otherSubject } from '../literacy/visit';
import type { FactAnswer } from '../maths/leitner';
import { endIfWrong, makeRunQuestions, markQuestion, publicQuestion, sameAnswer, seededRandom, type MathsContext } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { BOOST_IDS, FIRST_ASTEROID, FIRST_BED, FIRST_CAVERN, SLOTS, isAsteroid, isBed, isBoss, isCavern, isLevel, isRare, questionCap, type BoostId, type GemId, type Slot } from './config';
import { playLevel, type LevelResult } from './engine';
import { SWAP_COST, canSwap, fitQuestion, fittedOf, isFind, parseBone, swapChoices } from './fossils';
import { SHOOTING_STAR, spaceOf } from './space';
import { applyResult, asteroidOpen, canStart, fossilOpen, newPlayer, needsStarter, nzDate, perksNow, perksOfGo, takeBoosts, type Player } from './progress';
import { buy, wear } from './workshop';
import { POLISH_QUESTIONS, craft, markPolish, openRound, pieceOf, polishCost, publicPlayer, startPolish, wearJewel } from './jeweller';
import { TREAT_QUESTIONS, activePet, hatchPet, isPetKind, pickPet, startTreat, treatXp } from './pets';

export type DiamondAction = 'load' | 'levelStart' | 'answer' | 'levelEnd' | 'buy' | 'wear' | 'noteSeen' | 'fit' | 'swap' | 'craft' | 'polish' | 'wearJewel' | 'hatch' | 'pickPet' | 'treat';

/** Treat Time's questions are kept in the levels table as a level-1 row (the table's own checks allow levels 1 to 40). */
export const TREAT_LEVEL = 1;

/** A level as the server keeps it: the questions (with answers) never leave the server. */
export interface StoredLevel {
  seed: number;
  level: number;
  boosts: BoostId[];
  starter: boolean;
  questions: Question[];
}

export interface OpenLevel extends StoredLevel {
  /** The mark for each question slot answered so far (null: not answered). */
  marks: (boolean | null)[];
  /** Still waiting for its levelEnd. */
  open: boolean;
}

export interface Saved {
  player: Player;
  /** Goes up by one on every save; a save is kept only if it still matches. */
  version: number;
}

export interface DiamondServices {
  /** Is the game switched on for this pupil's class? Null if it can't be read. */
  enabled(player: string): Promise<boolean | null>;
  /** Has the teacher switched on unlimited new levels for today? Missing: no. */
  unlimited?(player: string): Promise<boolean>;
  /** Is it a Century Chest Double Turns Day (two new levels today)? Missing: no. */
  double?(player: string): Promise<boolean>;
  /** The pupil's school year (null if not known). Missing: not known. Only for the Fossil Museum's Fit the bone questions. */
  year?(player: string): Promise<number | null>;
  /** The pupil's maths records, the class's question settings and their focus (null if they can't be read). */
  mathsContext(player: string): Promise<MathsContext | null>;
  /** The pupil's progress (version 0 and a new player if they've never played). */
  load(player: string): Promise<Saved | 'busy'>;
  /**
   * Saves the progress after paying for boosts and keeps the new level (any other open level is closed). False if the
   * version moved on or the seed was used before.
   */
  start(player: string, version: number, state: Player, level: StoredLevel): Promise<boolean | 'busy'>;
  /** One of this pupil's levels by its seed (null: not theirs, or never started). */
  level(player: string, seed: number): Promise<OpenLevel | null | 'busy'>;
  /** Marks a question slot of an open level, once (false if it was already, or the level has ended). */
  answer(player: string, seed: number, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /**
   * Closes an open level with what its replay said and saves the progress, together. False if the level was already
   * closed or the version moved on.
   */
  end(player: string, seed: number, version: number, state: Player, ending: { drops: number[]; finish: number | null; result: LevelResult }): Promise<boolean | 'busy'>;
  /**
   * Opens any Game Coins pouches a quest gave this pupil, if the save is still at this version (docs/QUEST-REWARDS-PLAN.md).
   * Returns the coins added and the save's new version, or null if there was nothing to open or the save moved on.
   */
  openPouches?(player: string, version: number): Promise<{ amount: number; version: number } | null | 'busy'>;
  /** Saves the progress (the Workshop). False if the version moved on. */
  save(player: string, version: number, state: Player): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). A failure is only logged. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Gives hub points (once per `once`). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** Tells the hub the pupil's achievement counts may have changed. */
  progressChanged(player: string): Promise<void>;
  random(): number;
  now(): number;
}

export interface DiamondReply {
  status: number;
  body: Record<string, unknown>;
}

/** The longest an answer is said to have taken, for the maths records. */
const MAX_ANSWER_MS = 120_000;
/** No level runs longer than this many ticks (playLevel stops here whatever it's sent). */
const MAX_TICK = 18_000;
/** More Drop presses than a level could ever count. */
const MAX_DROPS = 400;
/** Tries at a save before giving up (another request saved in between). */
const TRIES = 4;

const ok = (body: Record<string, unknown>): DiamondReply => ({ status: 200, body });
const no = (status: number, error: string, extra: Record<string, unknown> = {}): DiamondReply => ({ status, body: { error, ...extra } });
const busy = () => no(503, 'The mine couldn’t be reached just now. Try again in a moment.');
const unreadable = () => no(400, 'That couldn’t be read.');

const isSeed = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 2 ** 32;
const isTick = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= MAX_TICK;

function readBoosts(v: unknown): BoostId[] | null {
  if (!Array.isArray(v) || v.length > BOOST_IDS.length) return null;
  if (!v.every((b) => typeof b === 'string' && (BOOST_IDS as readonly string[]).includes(b))) return null;
  return new Set(v).size === v.length ? (v as BoostId[]) : null;
}

/** The field seed kept for a level left unfinished (undefined: none). */
function fieldOf(p: Player, level: number): number | undefined {
  const f = p.fields?.[String(level)];
  return isSeed(f) ? f : undefined;
}

function withoutField(fields: Player['fields'], level: number): Player['fields'] {
  const rest = { ...(fields ?? {}) };
  delete rest[String(level)];
  return rest;
}

/**
 * Whether a go's end digs a new field next time: it passed, or caught its rare gem or a monster or a Rare Bone Book find,
 * or a Shooting Star or a rare space find (else the same field again).
 */
export function newFieldAfter(result: Pick<LevelResult, 'passed' | 'caught' | 'monsters' | 'fossils' | 'space'>): boolean {
  return result.passed || result.monsters.length > 0 || Object.keys(result.caught).some((g) => isRare(g as GemId)) || (result.fossils ?? []).some((d) => isFind(d.bone))
    || (result.space ?? []).some((f) => f.id === SHOOTING_STAR || spaceOf(f.id)?.tier === 'rare');
}

/** The level's questions: the pupil's own focus, made from the level's seed. Null if their maths can't be read. */
async function questionsFor(services: DiamondServices, player: string, seed: number, level: number): Promise<Question[] | null> {
  const context = await services.mathsContext(player);
  if (!context) return null;
  const questions = makeRunQuestions(context, questionCap(level), seededRandom(`diamond-${seed}`));
  return questions.length ? questions : null;
}

/** Treat Time's questions: the same question maker as Hold on!, from the pupil's own focus. Null if their maths can't be read. */
async function treatQuestions(services: DiamondServices, player: string, seed: number): Promise<Question[] | null> {
  const context = await services.mathsContext(player);
  if (!context) return null;
  const questions = makeRunQuestions(context, TREAT_QUESTIONS, seededRandom(`diamond-treat-${seed}`));
  return questions.length ? questions : null;
}

/** Are these kept questions of the other subject from the one picked now? False if that can't be read: they stay. */
async function changedSubject(services: DiamondServices, player: string, kept: Question[]): Promise<boolean> {
  const context = await services.mathsContext(player);
  return !!context && otherSubject(kept, !!context.focus?.makePack);
}

/** Could this level be a Treat Time (only then is the save read on an answer)? */
const maybeTreat = (lvl: StoredLevel) => lvl.level === TREAT_LEVEL && !lvl.starter && lvl.boosts.length === 0 && lvl.questions.length <= TREAT_QUESTIONS;

/** Every reply goes out through here: an open Polish! round's questions (they hold their answers) never leave the server. */
export async function handleDiamond(services: DiamondServices, player: string, body: Record<string, unknown>): Promise<DiamondReply> {
  const r = await handle(services, player, body);
  const p = r.body.player as Player | undefined;
  return p && typeof p === 'object' ? { ...r, body: { ...r.body, player: publicPlayer(p) } } : r;
}

async function handle(services: DiamondServices, player: string, body: Record<string, unknown>): Promise<DiamondReply> {
  const on = await services.enabled(player);
  if (on === null) return busy();
  if (!on) return no(403, 'Diamond Drop is not switched on for your class.', { code: 'game-off' });
  const now = () => new Date(services.now());
  const unlimited = (await services.unlimited?.(player)) === true;
  const double = !unlimited && (await services.double?.(player)) === true;

  if (body.action === 'load') {
    const s = await services.load(player);
    if (s === 'busy') return busy();
    // A quest's coin pouch is opened right after loading (a pupil who has never played has no save to add to).
    const pouch = s.version > 0 ? await services.openPouches?.(player, s.version) : null;
    if (pouch && pouch !== 'busy' && pouch.amount > 0) {
      s.player.coins += pouch.amount;
      s.version = pouch.version;
      return ok({ player: s.player, now: services.now(), unlimited, double, pouch: { amount: pouch.amount } });
    }
    return ok({ player: s.player, now: services.now(), unlimited, double });
  }

  if (body.action === 'levelStart') {
    const level = body.level;
    const boosts = readBoosts(body.boosts ?? []);
    // A digging level (1 to 40) or a Burrow Boss fight (101 to 104).
    if (!isLevel(level as number) || !boosts) return unreadable();
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      if (!canStart(s.player, level as number, now(), unlimited, double)) {
        const locked = isBoss(level as number)
          ? true
          : isAsteroid(level as number)
          ? !asteroidOpen(s.player) || (level as number) > FIRST_ASTEROID + (s.player.rocks?.deepest ?? 0)
          : isBed(level as number)
          ? !fossilOpen(s.player) || (level as number) > FIRST_BED + (s.player.beds?.deepest ?? 0)
          : isCavern(level as number)
            ? s.player.lifetime.found === 0 || (level as number) > FIRST_CAVERN + (s.player.caves?.deepest ?? 0)
            : (level as number) > s.player.deepest + 1;
        return no(409, locked ? 'That level is still locked.' : 'That level opens tomorrow.', { code: 'not-open' });
      }
      const paid = takeBoosts(s.player, level as number, boosts);
      if (!paid.ok) return no(400, paid.reason === 'coins' ? 'Not enough coins for those boosts.' : 'Those boosts can’t be used.');
      const seed = Math.floor(services.random() * 2 ** 32);
      // A level left unfinished comes back with the same field (no fishing for rare gems by leaving and coming back).
      // A boss fight has nothing rare to fish for: every fight is its own seed.
      const field = isBoss(level as number) ? seed : fieldOf(s.player, level as number) ?? seed;
      if (!isBoss(level as number)) paid.player = { ...paid.player, fields: { ...(paid.player.fields ?? {}), [String(level)]: field } };
      // The go's perks (the riding pet's level, a worn 3-sparkle jewel) are kept with it, so the replay gives the same powers
      // and gem coins as the browser (no perks: nothing kept, and the go plays exactly as before). A boss fight keeps them
      // too, so the pet rides along; the engine gives it no powers or gem perks there (engine.ts startLevel).
      const perks = perksNow(s.player);
      if (perks.pet || perks.jewel) paid.player.goPerks = { seed, ...perks };
      const questions = await questionsFor(services, player, seed, level as number);
      if (!questions) return busy();
      const starter = level === 1 && needsStarter(s.player);
      const kept = await services.start(player, s.version, paid.player, { seed, level: level as number, boosts, starter, questions });
      if (kept === 'busy') return busy();
      if (kept) {
        return ok({ seed, field, level, boosts, starter, questions: questions.map((q, slot) => publicQuestion(q, slot)), player: paid.player, ...(perks.pet ? { pet: perks.pet } : {}), ...(perks.jewel ? { jewel: true } : {}) });
      }
    }
    return busy();
  }

  if (body.action === 'answer') {
    const { seed, slot, value } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1_000_000_000) {
      return no(400, 'That answer couldn’t be read.');
    }
    const lvl = await services.level(player, seed);
    if (lvl === 'busy') return busy();
    // Only the pupil's own open level (another pupil's seed is never found here).
    if (!lvl || !lvl.open) return no(409, 'That level has ended.', { code: 'gone' });
    const marked = markQuestion(lvl.questions[slot as number]);
    if (!marked) return no(400, 'That answer couldn’t be marked.');
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.answer(player, seed, slot as number, right);
    if (claimed === 'busy') return busy();
    if (!claimed) return no(400, 'You’ve already answered that one.', { code: 'answered' });
    const end = endIfWrong(lvl.questions[slot as number], right);
    const ms = typeof body.ms === 'number' && Number.isFinite(body.ms) && body.ms >= 0 ? Math.min(body.ms, MAX_ANSWER_MS) : MAX_ANSWER_MS;
    try {
      await services.recordAnswers(player, `diamond:${seed}:${slot}`, [{ key: marked.key, correct: right, ms: Math.round(ms), at: services.now(), ...(right ? {} : { given: value }) }]);
    } catch {
      // The maths records are a bonus: the game goes on without them.
    }
    // A Treat Time answer feeds the pet: +10 right, +2 wrong (the mark above was kept once, so this happens once).
    if (maybeTreat(lvl)) {
      for (let tries = 0; tries < TRIES; tries++) {
        const s = await services.load(player);
        if (s === 'busy') return busy();
        if (s.player.treatSeed !== seed) break;
        const fed = treatXp(s.player, right);
        const kept = await services.save(player, s.version, fed.player);
        if (kept === 'busy') return busy();
        if (kept) {
          await services.progressChanged(player);
          return ok({ correct: right, answer: marked.answer, xp: fed.xp, player: fed.player, ...end });
        }
      }
    }
    return ok({ correct: right, answer: marked.answer, ...end });
  }

  if (body.action === 'levelEnd') {
    const { seed, drops, finish } = body;
    if (!isSeed(seed) || !Array.isArray(drops) || drops.length > MAX_DROPS || !drops.every(isTick) || !(finish === null || finish === undefined || isTick(finish))) {
      return unreadable();
    }
    for (let tries = 0; tries < TRIES; tries++) {
      const lvl = await services.level(player, seed);
      if (lvl === 'busy') return busy();
      if (!lvl) return no(409, 'That level couldn’t be found.', { code: 'gone' });
      if (!lvl.open) return no(409, 'That level has already ended.', { code: 'ended' });
      const s = await services.load(player);
      if (s === 'busy') return busy();
      // Treat Time is never a dig.
      if (s.player.treatSeed === seed) return no(409, 'That level couldn’t be found.', { code: 'gone' });
      // The server's replay: its own seed, boosts and marks, and only the Drop ticks from the browser.
      const result = playLevel({
        level: lvl.level, seed, drops: drops as number[], finish: (finish ?? null) as number | null,
        boosts: lvl.boosts, marks: lvl.marks.map((m) => m === true), starter: lvl.starter,
        // Every go keeps its level's field in the save until it ends; a go from before that used its own seed.
        field: fieldOf(s.player, lvl.level) ?? seed,
        // The perks kept when this go started (none kept: no pet, no sparkly jewel).
        ...perksOfGo(s.player, seed),
      });
      const applied = applyResult(s.player, result, now(), unlimited, double);
      // A new field only after a passed go, or one that caught its rare gem or a monster. A go left or run out without
      // that keeps the same field, so pressing Leave to reroll the rare gem or the monsters gets nothing (James, 2 Dec 2026).
      if (newFieldAfter(result)) applied.player = { ...applied.player, fields: withoutField(applied.player.fields, lvl.level) };
      const kept = await services.end(player, seed, s.version, applied.player, { drops: drops as number[], finish: (finish ?? null) as number | null, result });
      if (kept === 'busy') return busy();
      if (kept) {
        if (applied.points > 0) await services.awardPoints(player, applied.points, `diamond:${seed}`);
        await services.progressChanged(player);
        return ok({ result, coins: applied.coins, points: applied.points, newLevel: applied.newLevel, earned: applied.earned, newRare: applied.newRare, newMonsters: applied.newMonsters, newBones: applied.newBones, newFinds: applied.newFinds, newSpace: applied.newSpace, petXp: applied.petXp, ...(applied.boss ? { boss: applied.boss } : {}), player: applied.player });
      }
    }
    return busy();
  }

  if (body.action === 'noteSeen') {
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      if (!s.player.note) return ok({ player: s.player });
      const next: Player = { ...s.player };
      delete next.note;
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) return ok({ player: next });
    }
    return busy();
  }

  if (body.action === 'fit') {
    // Fit the bone (docs/DIAMOND-FOSSILS-PLAN.md): the question comes from the bone, the pupil's year and how many bones of
    // its skeleton are already on, so asking again gives the same one; a mark is kept once and the bone goes on either way.
    const { bone, value } = body;
    if (typeof bone !== 'string' || !parseBone(bone) || !(value === undefined || (typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1_000_000_000))) {
      return unreadable();
    }
    const year = services.year ? await services.year(player) : null;
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const museum = s.player.lifetime.fossils ?? {};
      const page = museum[bone];
      if (!page || page.count < 1) return no(400, 'You haven’t found that bone yet.');
      if (page.fit !== undefined) return no(400, 'That bone is already on.', { code: 'answered' });
      const q = fitQuestion(bone, year, fittedOf(museum, parseBone(bone)!.skeleton));
      if (!q) return unreadable();
      if (value === undefined) return ok({ question: { text: q.text, choices: q.choices ?? null, bar: q.bar } });
      const right = value === q.answer;
      const next: Player = { ...s.player, lifetime: { ...s.player.lifetime, fossils: { ...museum, [bone]: { ...page, fit: right } } } };
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) {
        await services.progressChanged(player);
        return ok({ correct: right, answer: q.answer, player: next });
      }
    }
    return busy();
  }

  if (body.action === 'swap') {
    const { bone } = body;
    if (typeof bone !== 'string' || !parseBone(bone)) return unreadable();
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const museum = s.player.lifetime.fossils ?? {};
      if (!canSwap(museum, bone)) return no(400, `You need ${SWAP_COST} spare copies of that bone to swap.`);
      const choices = swapChoices(museum);
      if (!choices.length) return no(400, 'There’s no missing bone to swap for yet.', { code: 'nothing' });
      const got = choices[Math.floor(services.random() * choices.length)];
      const today = nzDate(now());
      const fossils = { ...museum, [bone]: { ...museum[bone]!, count: museum[bone]!.count - SWAP_COST }, [got]: { count: 1, first: today } };
      const next: Player = { ...s.player, lifetime: { ...s.player.lifetime, fossils } };
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) {
        await services.progressChanged(player);
        return ok({ got, player: next });
      }
    }
    return busy();
  }

  if (body.action === 'craft' || body.action === 'wearJewel') {
    // The Jeweller's Bench: make a piece (gems from the pouch, coins), or put one on Nugget (null takes it off).
    const { piece } = body;
    if (body.action === 'craft' ? typeof piece !== 'string' || !pieceOf(piece) : !(piece === null || (typeof piece === 'string' && pieceOf(piece)))) return unreadable();
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const next = body.action === 'craft' ? craft(s.player, piece as string, nzDate(now())) : wearJewel(s.player, piece as string | null);
      if (!next) return no(400, body.action === 'craft' ? 'You can’t make that one yet.' : 'You haven’t made that piece yet.');
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) {
        if (body.action === 'craft') await services.progressChanged(player);
        return ok({ player: next });
      }
    }
    return busy();
  }

  if (body.action === 'polish') {
    // Polish! (docs/DIAMOND-JEWELLER-PLAN.md): 3 questions from the pupil's own focus, made and kept here like Hold on!'s.
    // A right answer adds a sparkle; a wrong one never takes the piece away. A re-polish can only add sparkles.
    const { piece, slot, value } = body;
    if (typeof piece !== 'string' || !pieceOf(piece)) return unreadable();
    if (slot === undefined) {
      for (let tries = 0; tries < TRIES; tries++) {
        const s = await services.load(player);
        if (s === 'busy') return busy();
        // A round left open (the pop-up closed, or the page reloaded) carries on, free.
        const open = openRound(s.player, piece);
        if (open?.questions) {
          // Not one answered yet and of the other subject: fresh questions, in the round already paid for.
          if (open.marks.every((m) => m === null) && (await changedSubject(services, player, open.questions))) {
            const context = await services.mathsContext(player);
            if (!context) return busy();
            const questions = makeRunQuestions(context, POLISH_QUESTIONS, seededRandom(`diamond-polish-${open.id}`));
            const next = { ...s.player, polish: { ...open, questions, marks: questions.map(() => null) } };
            const kept = await services.save(player, s.version, next);
            if (kept === 'busy') return busy();
            if (!kept) continue;
            return ok({ questions: questions.map((q, i) => publicQuestion(q, i)), marks: next.polish.marks, player: next });
          }
          return ok({ questions: open.questions.map((q, i) => publicQuestion(q, i)), marks: open.marks, player: s.player });
        }
        const cost = polishCost(s.player, piece);
        if (cost === null) return no(400, s.player.lifetime.jewels?.[piece] ? 'That piece already has every sparkle.' : 'You haven’t made that piece yet.', { code: 'polished' });
        if (cost > s.player.coins) return no(400, `A polish costs ${cost} coins.`, { code: 'coins' });
        const context = await services.mathsContext(player);
        if (!context) return busy();
        const round = Math.floor(services.random() * 2 ** 32);
        const questions = makeRunQuestions(context, POLISH_QUESTIONS, seededRandom(`diamond-polish-${round}`));
        const next = startPolish(s.player, piece, round, questions);
        if (!next) return busy();
        const kept = await services.save(player, s.version, next);
        if (kept === 'busy') return busy();
        if (kept) return ok({ questions: questions.map((q, i) => publicQuestion(q, i)), marks: next.polish!.marks, cost, player: next });
      }
      return busy();
    }
    if (!Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1_000_000_000) return no(400, 'That answer couldn’t be read.');
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const round = s.player.polish;
      if (!round || round.piece !== piece || !round.questions) return no(409, 'That polish has ended.', { code: 'gone' });
      const marked = markQuestion(round.questions[slot as number]);
      if (!marked) return no(400, 'That answer couldn’t be marked.');
      const right = sameAnswer(value, marked.answer);
      const next = markPolish(s.player, slot as number, right);
      if (!next) return no(400, 'You’ve already answered that one.', { code: 'answered' });
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) {
        const ms = typeof body.ms === 'number' && Number.isFinite(body.ms) && body.ms >= 0 ? Math.min(body.ms, MAX_ANSWER_MS) : MAX_ANSWER_MS;
        try {
          await services.recordAnswers(player, `diamond-polish:${round.id}:${slot}`, [{ key: marked.key, correct: right, ms: Math.round(ms), at: services.now(), ...(right ? {} : { given: value }) }]);
        } catch {
          // The maths records are a bonus: the polish goes on without them.
        }
        await services.progressChanged(player);
        return ok({ correct: right, answer: marked.answer, sparkles: next.lifetime.jewels![piece]!.sparkles, player: next, ...endIfWrong(round.questions[slot as number], right) });
      }
    }
    return busy();
  }

  if (body.action === 'hatch' || body.action === 'pickPet') {
    const { kind } = body;
    if (!isPetKind(kind)) return unreadable();
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const next = body.action === 'hatch' ? hatchPet(s.player, kind, nzDate(now())) : pickPet(s.player, kind);
      if (!next) return no(400, body.action === 'hatch' ? 'There’s no egg to hatch that pet from yet.' : 'That pet hasn’t hatched yet.');
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) {
        if (body.action === 'hatch') await services.progressChanged(player);
        return ok({ player: next });
      }
    }
    return busy();
  }

  if (body.action === 'treat') {
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      if (!activePet(s.player)) return no(400, 'Hatch a pet first.');
      const today = nzDate(now());
      const again = s.player.treatDate === today;
      if (again) {
        // Today's Treat Time, if some of it is still to answer (the pupil left and came back).
        const open = s.player.treatSeed !== undefined ? await services.level(player, s.player.treatSeed) : null;
        if (open === 'busy') return busy();
        if (!open || !open.open || open.marks.every((m) => m !== null)) return no(409, 'Treat Time is done for today. Come back tomorrow!', { code: 'done' });
        // Not one answered yet and of the other subject: fresh ones below (the day's treat is already counted).
        if (open.marks.some((m) => m !== null) || !(await changedSubject(services, player, open.questions))) {
          return ok({ seed: open.seed, questions: open.questions.map((q, slot) => publicQuestion(q, slot)), marks: open.marks, player: s.player });
        }
      }
      const seed = Math.floor(services.random() * 2 ** 32);
      const questions = await treatQuestions(services, player, seed);
      if (!questions) return busy();
      const next = again ? { ...s.player, treatSeed: seed } : startTreat(s.player, today, seed);
      const kept = await services.start(player, s.version, next, { seed, level: TREAT_LEVEL, boosts: [], starter: false, questions });
      if (kept === 'busy') return busy();
      if (kept) {
        await services.progressChanged(player);
        return ok({ seed, questions: questions.map((q, slot) => publicQuestion(q, slot)), marks: questions.map(() => null), player: next });
      }
    }
    return busy();
  }

  if (body.action === 'buy' || body.action === 'wear') {
    const { id, slot } = body;
    if (body.action === 'buy' ? typeof id !== 'string' : !(SLOTS as readonly unknown[]).includes(slot) || !(id === null || typeof id === 'string')) {
      return unreadable();
    }
    for (let tries = 0; tries < TRIES; tries++) {
      const s = await services.load(player);
      if (s === 'busy') return busy();
      const next = body.action === 'buy' ? buy(s.player, id as string, now()) : wear(s.player, slot as Slot, id as string | null);
      if (!next) return no(400, body.action === 'buy' ? 'You can’t buy that one yet.' : 'That upgrade isn’t yours yet.');
      const kept = await services.save(player, s.version, next);
      if (kept === 'busy') return busy();
      if (kept) return ok({ player: next });
    }
    return busy();
  }

  return unreadable();
}

/** A fresh pupil, as `load` sees one who has never played. */
export const unplayed = (): Saved => ({ player: newPlayer(), version: 0 });
