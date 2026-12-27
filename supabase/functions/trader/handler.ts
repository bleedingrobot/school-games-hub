/**
 * The Star Trader server function (docs/TRADER-PLAN.md, section 10). The server keeps each pupil's game and works out
 * every move itself with the shared rules (shared/trader/server.ts); the browser only asks. Jobs:
 *
 *   load   today's game (made on first play, rolled to a new day when it is one), the school's galaxy seed, the teacher's
 *          settings, and today's maths questions (without their answers);
 *   act    a batch of moves (trades, fuel, the shipyard, the bank, a jump), checked in order, all or nothing;
 *   fight  one round of the pirate fight in progress (charging the lasers carries a maths answer);
 *   junk   steering through space junk (a maths answer);
 *   deal   a friendly trader's offer, taken or left.
 *
 * The Star Forge's sharing (docs/TRADER-SYSTEM-PLAN.md, section 7), while the Forge is on:
 *   gallery  every classmate's system with a built sun (own first), with links to their pictures and the stickers;
 *   sticker  leave, change or take back a sticker on a classmate's system;
 *   picture  save the gallery picture the pupil's browser drew (at most once every few minutes).
 *
 * Cargo gifts (A.9): `gifts` gives the gift box; sending and opening are `act` moves (`gift`, `openGift`).
 *
 * The school's shared market (stage T.4): prices are read with the school's push when a pupil lands (load and jump) and
 * fixed for the visit; a trade's push on the school's prices is saved in the same database step as the game, so it counts
 * once. The news comes back in the load and jump replies the pupil already gets, never as a request of its own.
 *
 * Every request carries the game version it was worked out from and a request id: a request sent twice counts once (the
 * first reply is sent again), and one made from an old version (another tab or device moved the game on) is refused with
 * the current game, so nothing is lost or counted twice. A refused request never uses up a question.
 */
import { turnsToday } from '../../../shared/unlimited';
import type { Question } from '../../../shared/maths/skillPack';
import { endIfWrong, publicQuestion, seededRandom, type PublicQuestion } from '../../../shared/maths/serverQuestions';
import { otherSubject } from '../../../shared/literacy/visit';
import { OTHER_SUBJECT_DAY, QUESTIONS_PER_DAY, gateOptions, gateQuestion, makeDayQuestions, markQuestion, sameAnswer, type MathsContext } from '../../../shared/trader/questions';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { CARRY_MAX_CREDITS } from '../../../shared/trader/config';
import { makeGalaxy, type Galaxy } from '../../../shared/trader/galaxy';
import { designProblem, emptyDesign, forgeCost, nameText, type SystemDesign } from '../../../shared/trader/system';
import { isPlayerId, type GiftMate, type GiftWaiting } from '../../../shared/trader/gifts';
import { MAX_PICTURE_BYTES, isSticker, isWebp, type GalleryEntry, type StickerId } from '../../../shared/trader/gallery';
import {
  applyBatch,
  applyDeal,
  applyFight,
  applyJunk,
  newGame,
  netWorthOf,
  rollDay,
  seasonGame,
  type Action,
  type Ask,
  type Carry,
  type FightMove,
  type Game,
  type JunkMove,
  type Mark,
  type Reply,
  type Settings,
} from '../../../shared/trader/server';
import type { LiveReport } from '../../../shared/trader/flight';
import { withJobs } from '../../../shared/trader/quests';
import { newsFor, type NewsItem } from '../../../shared/trader/news';
import { EMPTY_VIEW, pushesFrom, type MarketPush, type SchoolView } from '../../../shared/trader/schoolMarket';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

/** What the teacher has set for a pupil's class. */
export interface ClassSettings extends Settings {
  enabled: boolean;
}

export interface Saved {
  game: Game;
  version: number;
  season: number;
}

/** A system saved at the end of last season, waiting for its owner to choose (docs/TRADER-SYSTEM-PLAN.md, 1.2). */
export interface SeasonSystem {
  design: SystemDesign;
  carry: Carry;
}

export interface StoredDay {
  questions: Question[];
  answered: Record<string, { value: number; right: boolean }>;
}

export interface SaveArgs {
  expectedVersion: number;
  game: Game;
  day: number;
  netWorth: number;
  season: number;
  requestId: string;
  reply: unknown;
  claims: Record<string, { value: number; right: boolean }>;
  /** What the trades do to the school's market, applied in the same database step as the save. */
  market: MarketPush[];
}

export interface Services {
  userIdFor(token: string): Promise<string | null>;
  now(): number;
  randomHex(bytes: number): string;
  random(): number;
  /** The teacher's switches for the pupil's class (null if they can't be read). */
  settings(player: string): Promise<ClassSettings | null>;
  /** The school's galaxy seed and season (null if it can't be read). */
  schoolSeed(player: string): Promise<{ seed: string; season: number } | null>;
  /** The saved game: null for a new pupil, 'busy' if it can't be read. */
  loadGame(player: string): Promise<Saved | null | 'busy'>;
  /** The reply to a request already handled, if any. */
  request(player: string, requestId: string): Promise<unknown | null | 'busy'>;
  /** A day's question list: null if there is none, 'busy' if it can't be read. */
  loadDay(player: string, day: number): Promise<StoredDay | null | 'busy'>;
  storeDay(player: string, day: number, questions: Question[]): Promise<boolean>;
  mathsContext(player: string): Promise<MathsContext | null>;
  /** Has the player picked Literacy? Null if it can't be read. */
  literacyOn(player: string): Promise<boolean | null>;
  /** The school's market today (pushes and recent news rows). Null if it can't be read: prices are then normal. */
  market(player: string, day: number): Promise<SchoolView | null>;
  /** The pupil's system from last season, if they have not chosen what to do with it yet. 'busy' if it can't be read. */
  seasonSystem(player: string): Promise<SeasonSystem | null | 'busy'>;
  /** Records the choice (once). A picture path (for 'fresh') adds the picture to the profile album. False if it could not be recorded. */
  chooseSeason(player: string, choice: 'keep' | 'fresh', picture: string | null, name: string): Promise<boolean>;
  /** Opens waiting quest Game Coins pouches for a save at this version: the credits added and the new version, or null (nothing to open, or the save moved on). */
  openPouches(player: string, version: number): Promise<{ amount: number; version: number } | null>;
  /** The quests the pupil has ever finished (the Quest Log's keepsakes, kept through a New Season). Empty if it can't be read. */
  questLog(player: string): Promise<string[]>;
  /** Saves; gives the new version, null if the saved game has moved on, 'busy' if the database could not be reached. */
  save(player: string, args: SaveArgs): Promise<number | null | 'busy'>;
  /** Adds answers to the pupil's maths records (counted once by `once`). The game goes on if this fails. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** The class gallery: classmates' systems with a built sun, own first (without picture links). 'busy' if it can't be read. */
  gallery(player: string): Promise<GalleryRow[] | 'busy'>;
  /** Short-lived links to the saved pictures of these players (only those that exist). */
  pictureLinks(players: string[]): Promise<Record<string, string>>;
  /** Leaves (or with null takes back) a sticker: 'ok', or why not. */
  giveSticker(visitor: string, owner: string, sticker: StickerId | null): Promise<'ok' | 'own' | 'class' | 'none' | 'busy'>;
  /** The gift box (A.9): classmates who play, and the gifts waiting for this pupil. */
  giftBox(player: string): Promise<{ classmates: GiftMate[]; waiting: GiftWaiting[] } | 'busy'>;
  /** One gift waiting for this pupil (not yet opened), or null. */
  giftOf(player: string, id: number): Promise<{ good: number; qty: number } | null | 'busy'>;
  /** Notes a picture being saved now: false if the last was too recent or there is no built sun. */
  mayDraw(player: string): Promise<boolean | 'busy'>;
  /** Saves the pupil's gallery picture (replacing the last). */
  storePicture(player: string, webp: Uint8Array): Promise<boolean>;
}

/** A gallery row as the database gives it: `drawn` says a picture was saved. */
export type GalleryRow = Omit<GalleryEntry, 'picture'> & { drawn: boolean };

export const MAX_REQUESTS_PER_MINUTE = 90;
const MAX_ACTIONS = 40;

/** The day number the game uses: whole days since 1970 on the New Zealand calendar, so a new day starts at New Zealand midnight. */
export function nzDay(ms: number): number {
  const [y, m, d] = new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Pacific/Auckland' }).split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

const galaxies = new Map<string, Galaxy>();
const galaxyFor = (seed: string): Galaxy => {
  let g = galaxies.get(seed);
  if (!g) {
    if (galaxies.size > 20) galaxies.clear();
    g = makeGalaxy(seed);
    galaxies.set(seed, g);
  }
  return g;
};

const REQUEST_ID = /^[A-Za-z0-9_-]{8,80}$/;

function parseAsk(raw: unknown): Ask | undefined | 'bad' {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'object') return 'bad';
  const a = raw as Record<string, unknown>;
  if (!Number.isInteger(a.slot) || (a.slot as number) < 0 || (a.slot as number) > 200) return 'bad';
  if (typeof a.value !== 'number' || !Number.isFinite(a.value)) return 'bad';
  return { slot: a.slot as number, value: a.value, ms: typeof a.ms === 'number' && Number.isFinite(a.ms) ? a.ms : 120_000 };
}

/**
 * A junk run's answer gates (F.1): the numbers on the gates for the next few questions, sent only while a run is waiting,
 * so the run can put them in the lanes. The server still marks each one when it is flown through.
 */
function junkGates(game: Game, day: StoredDay | null | 'busy'): { slot: number; options: number[]; question?: PublicQuestion }[] | null {
  if (game.pending?.kind !== 'junk' || !day || day === 'busy') return null;
  const out: { slot: number; options: number[]; question?: PublicQuestion }[] = [];
  for (let slot = game.asked; slot < Math.min(QUESTIONS_PER_DAY, day.questions.length, game.asked + 3); slot++) {
    const q = gateQuestion(day.questions, slot);
    const options = gateOptions(q, seededRandom(`trader-gates:${game.t.day}:${game.t.jumpNo}:${slot}`));
    // A literacy gate asks its own short question, so it goes with its numbers.
    if (options) out.push({ slot, options, ...(q && q !== day.questions[slot] ? { question: publicQuestion(q, slot) } : {}) });
  }
  return out;
}

/** Untrusted moves from the browser, made safe to hand to the rules (null if anything is not understood). */
export function parseActions(raw: unknown): Action[] | null {
  if (!Array.isArray(raw) || raw.length > MAX_ACTIONS) return null;
  const out: Action[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const a = item as Record<string, unknown>;
    switch (a.type) {
      case 'trade': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad' || !Array.isArray(a.plan)) return null;
        out.push({ type: 'trade', plan: a.plan as number[], ...(ask ? { ask } : {}) });
        break;
      }
      case 'refuel':
        out.push({ type: 'refuel', units: a.units as number });
        break;
      case 'repair':
        out.push({ type: 'repair', points: a.points as number });
        break;
      case 'buyShip':
        out.push({ type: 'buyShip', ship: a.ship as number, ...(a.keep === true ? { keep: true } : {}) });
        break;
      case 'swapShip':
      case 'sellShip':
        out.push({ type: a.type, index: a.index as number });
        break;
      case 'paint':
        if (typeof a.part !== 'string' || typeof a.value !== 'string' || a.value.length > 40) return null;
        out.push({ type: 'paint', part: a.part as 'paint', value: a.value });
        break;
      case 'hire':
      case 'pet':
        if (typeof (a.type === 'hire' ? a.job : a.id) !== 'string') return null;
        out.push(a.type === 'hire' ? { type: 'hire', job: a.job as string } : { type: 'pet', id: a.id as string });
        break;
      case 'fire':
        out.push({ type: 'fire', index: a.index as number });
        break;
      case 'alien': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad') return null;
        out.push({ type: 'alien', ...(ask ? { ask } : {}), ...(a.flee === true ? { flee: true } : {}), ...(typeof a.pick === 'number' ? { pick: a.pick } : {}) });
        break;
      }
      case 'grid':
      case 'translator':
      case 'convoy':
      case 'sonic':
      case 'capture':
      case 'defend':
      case 'queen':
        out.push({ type: a.type });
        break;
      case 'rift':
        out.push({ type: 'rift', to: a.to as number });
        break;
      case 'alienGoods':
        out.push({ type: 'alienGoods', good: a.good as number, qty: a.qty as number });
        break;
      case 'ending':
        if (a.pick !== 'peace' && a.pick !== 'victory') return null;
        out.push({ type: 'ending', pick: a.pick });
        break;
      case 'alienBuild':
        if (a.tech !== 'plasma' && a.tech !== 'phase' && a.tech !== 'warp') return null;
        out.push({ type: 'alienBuild', tech: a.tech });
        break;
      case 'glimGift':
        out.push({ type: 'glimGift', good: a.good as number });
        break;
      case 'alienBounty':
        if (typeof a.id !== 'string' || a.id.length > 20) return null;
        out.push({ type: 'alienBounty', id: a.id });
        break;
      case 'probe': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad') return null;
        out.push({ type: 'probe', ...(ask ? { ask } : {}) });
        break;
      }
      case 'kraken': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad') return null;
        out.push({ type: 'kraken', ...(ask ? { ask } : {}), ...(a.letGo === true ? { letGo: true } : {}) });
        break;
      }
      case 'sellPearl':
        out.push({ type: 'sellPearl' });
        break;
      case 'wormhole':
        out.push({ type: 'wormhole' });
        break;
      case 'cloak':
        out.push({ type: 'cloak' });
        break;
      case 'wreck':
      case 'mine': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad') return null;
        if (a.type === 'wreck') out.push({ type: 'wreck', ...(a.room !== undefined ? { room: a.room as number } : {}), ...(ask ? { ask } : {}), ...(a.leave === true ? { leave: true } : {}) });
        else out.push({ type: 'mine', ...(ask ? { ask } : {}), ...(a.start === true ? { start: true } : {}), ...(a.stop === true ? { stop: true } : {}) });
        break;
      }
      case 'gift':
        if (!isPlayerId(a.to)) return null;
        out.push({ type: 'gift', to: a.to, good: a.good as number, qty: a.qty as number });
        break;
      case 'openGift':
        // The good and amount come from the database (filled in before the batch is worked out).
        out.push({ type: 'openGift', id: a.id as number, good: -1, qty: 0 });
        break;
      case 'coveTrade':
        if (!Array.isArray(a.plan)) return null;
        out.push({ type: 'coveTrade', plan: a.plan as number[] });
        break;
      case 'patrol': {
        const ask = parseAsk(a.ask);
        if (ask === 'bad') return null;
        out.push({ type: 'patrol', run: a.run === true, ...(ask ? { ask } : {}) });
        break;
      }
      case 'buyWeapon':
        out.push({ type: 'buyWeapon', index: a.index as number });
        break;
      case 'buyShield':
        out.push({ type: 'buyShield', index: a.index as number });
        break;
      case 'buyPod':
        out.push({ type: 'buyPod' });
        break;
      case 'buyTank':
        out.push({ type: 'buyTank' });
        break;
      case 'buySpecial':
        if (typeof a.id !== 'string' || a.id.length > 20) return null;
        out.push({ type: 'buySpecial', id: a.id });
        break;
      case 'borrow':
        out.push({ type: 'borrow', amount: a.amount as number });
        break;
      case 'repay':
        out.push({ type: 'repay', amount: a.amount as number });
        break;
      case 'moon':
        out.push({ type: 'moon' });
        break;
      case 'forge':
        // The rules check the whole design (designProblem) before anything is charged.
        out.push({ type: 'forge', design: a.design as SystemDesign });
        break;
      case 'jump':
        out.push({ type: 'jump', dest: a.dest as number });
        break;
      case 'captain':
        if (typeof a.id !== 'string' || a.id.length > 8) return null;
        out.push({ type: 'captain', id: a.id });
        break;
      case 'quest-take':
        if (typeof a.id !== 'string' || a.id.length > 16) return null;
        out.push({ type: 'quest-take', id: a.id });
        break;
      case 'quest-pickup':
      case 'quest-deliver':
      case 'quest-fight':
        // The rules check the step number (a whole number, a real step, at the right planet).
        out.push({ type: a.type, step: a.step as number });
        break;
      case 'quest-drop':
        out.push({ type: 'quest-drop' });
        break;
      default:
        return null;
    }
  }
  return out;
}

/** What the choice screen shows: the system's name and worth, and the ship and credits a fresh start would keep (credits are capped). */
function seasonChoiceOf(w: SeasonSystem) {
  return {
    name: `The ${nameText(w.design.name)} System`,
    worth: forgeCost(emptyDesign(), w.design).worth,
    carry: { ship: Number.isInteger(w.carry.ship) ? w.carry.ship : 0, credits: Math.max(0, Math.min(CARRY_MAX_CREDITS, Math.floor(Number(w.carry.credits) || 0))) },
  };
}

/** A base64 .webp gallery picture, or null unless it is a small one. */
function webpOf(raw: unknown): Uint8Array | null {
  if (typeof raw !== 'string' || raw.length > Math.ceil(MAX_PICTURE_BYTES / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) return null;
  try {
    const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    return bytes.length <= MAX_PICTURE_BYTES && isWebp(bytes) ? bytes : null;
  } catch {
    return null;
  }
}

/** The saved picture's path: null if there is none, 'bad' unless it is a plain file path inside the pupil's own folder. */
function pictureOf(raw: unknown, player: string): string | null | 'bad' {
  if (raw === undefined || raw === null) return null;
  if (typeof raw !== 'string' || raw.length > 200 || !raw.startsWith(`${player}/`) || raw.includes('..') || !/^[A-Za-z0-9/_.-]+$/.test(raw)) return 'bad';
  return raw;
}

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleTrader(request: Request): Promise<Response> {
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
    const today = nzDay(services.now());

    const settings = await services.settings(player);
    if (!settings) return reply(503, { error: "We couldn't load Star Trader just now." });
    if (!settings.enabled) return reply(403, { error: 'Star Trader is not switched on for your class yet.', off: true });
    const school = await services.schoolSeed(player);
    if (!school) return reply(503, { error: "We couldn't load Star Trader just now." });
    const galaxy = galaxyFor(school.seed);
    const classSettings: Settings = { jumpsPerDay: settings.jumpsPerDay, loans: settings.loans, maths: settings.maths, forge: settings.forge === true, forgeTyping: settings.forgeTyping !== false, unlimited: settings.unlimited === true, double: settings.double === true, allQuests: settings.allQuests === true };
    /** The school's market today. If it can't be read, prices are normal and there is no news (the game goes on). */
    const readMarket = async (): Promise<SchoolView> => (await services.market(player, today)) ?? EMPTY_VIEW;
    const news = (view: SchoolView): NewsItem[] => newsFor(galaxy, today, view);
    /** The school's pushes right now, so the star chart and the market can show what other planets pay (they can still change before you land). */
    const prices = (view: SchoolView): [number, number, number][] => view.pushes.map(([p, g, push]) => [p, g, push]);

    /** Today's question list, made on first use. Null when maths is off or can't be made. */
    const dayQuestions = async (): Promise<StoredDay | null | 'busy'> => {
      if (!settings.maths) return null;
      let context: MathsContext | null | undefined;
      const listAt = async (key: number): Promise<StoredDay | null | 'busy'> => {
        const stored = await services.loadDay(player, key);
        if (stored) return stored;
        context ??= await services.mathsContext(player);
        const list = context ? makeDayQuestions(context, QUESTIONS_PER_DAY, () => services.random()) : [];
        if (!list.length || !(await services.storeDay(player, key, list))) return null;
        return services.loadDay(player, key);
      };
      const day = await listAt(today);
      if (day === 'busy' || !day) return day;
      const literacy = context ? !!context.focus?.makePack : await services.literacyOn(player);
      if (literacy === null || !otherSubject(day.questions, literacy)) return day;
      // Switched Maths or Literacy today: the other list, with what has been answered still kept (and saved) on the day's own.
      const other = await listAt(today + OTHER_SUBJECT_DAY);
      return other === 'busy' || !other ? other : { questions: other.questions, answered: day.answered };
    };

    if (body.action === 'load') {
      // Sent with a load by a pupil whose last season's system is waiting: what to do with it, and (for 'fresh') where the saved picture is.
      const choice = body.seasonChoice;
      if (choice !== undefined && choice !== 'keep' && choice !== 'fresh') return reply(400, { error: "That couldn't be read." });
      const picture = pictureOf(body.picture, player);
      if (picture === 'bad') return reply(400, { error: "That couldn't be read." });
      const view = await readMarket();
      const pushes = pushesFrom(view);
      for (let attempt = 0; attempt < 2; attempt++) {
        const saved = await services.loadGame(player);
        if (saved === 'busy') return reply(503, { error: "We couldn't load your game just now." });
        let game: Game;
        let chosen: { choice: 'keep' | 'fresh'; name: string } | null = null;
        if (saved) game = saved.game;
        else {
          // No game this season: a system saved at the last New Season waits for its owner's choice, and nothing else happens until it comes.
          const waiting = await services.seasonSystem(player);
          if (waiting === 'busy') return reply(503, { error: "We couldn't load your game just now." });
          if (waiting && !designProblem(waiting.design)) {
            if (choice !== 'keep' && choice !== 'fresh') {
              return reply(200, {
                galaxySeed: school.seed,
                season: school.season,
                day: today,
                seasonChoice: seasonChoiceOf(waiting),
                settings: { jumpsPerDay: turnsToday(settings.jumpsPerDay, settings.double === true), loans: settings.loans, maths: settings.maths, forge: settings.forge === true, forgeTyping: settings.forgeTyping !== false, unlimited: settings.unlimited === true, double: settings.double === true, allQuests: settings.allQuests === true },
              });
            }
            game = seasonGame(galaxy, today, classSettings, choice, waiting, pushes);
            chosen = { choice, name: `The ${nameText(waiting.design.name)} System` };
          } else game = newGame(galaxy, today, classSettings, pushes);
        }
        // A new day, then (once all five quests are done this season) the day's delivery jobs, made here from the pupil's seed.
        const rolled = withJobs(galaxy, rollDay(galaxy, game, today, classSettings, pushes), `${school.seed}:${player}`);
        let version = saved?.version ?? 0;
        if (!saved || rolled !== game) {
          game = rolled;
          const newVersion = await services.save(player, {
            expectedVersion: version,
            game,
            day: today,
            netWorth: netWorthOf(galaxy, game),
            season: school.season,
            requestId: `load-${services.randomHex(8)}`,
            reply: { loaded: true },
            claims: {},
            market: [],
          });
          if (newVersion === 'busy') return reply(503, { error: "We couldn't load your game just now." });
          if (newVersion === null) continue;
          version = newVersion;
          // The game exists now, so the choice is never asked again; if this fails the row just stays pending, unseen.
          if (chosen && !(await services.chooseSeason(player, chosen.choice, picture, chosen.name))) console.error('trader: the season choice could not be recorded');
        }
        // A quest's Game Coins pouch, opened now that the day and season are done and saved (the database adds the same credits).
        const pouch = await services.openPouches(player, version);
        if (pouch) {
          game = { ...game, t: { ...game.t, credits: game.t.credits + pouch.amount } };
          version = pouch.version;
        }
        const day = await dayQuestions();
        if (day === 'busy') return reply(503, { error: "We couldn't load your game just now." });
        const questions: PublicQuestion[] = day ? day.questions.slice(0, QUESTIONS_PER_DAY).map((q, slot) => publicQuestion(q, slot)) : [];
        const gates = junkGates(game, day);
        const questLog = await services.questLog(player);
        return reply(200, {
          questLog,
          ...(pouch ? { pouch: { amount: pouch.amount } } : {}),
          galaxySeed: school.seed,
          season: school.season,
          game,
          version,
          day: today,
          questions,
          ...(gates ? { gates } : {}),
          settings: { jumpsPerDay: turnsToday(settings.jumpsPerDay, settings.double === true), loans: settings.loans, maths: settings.maths, forge: settings.forge === true, forgeTyping: settings.forgeTyping !== false, unlimited: settings.unlimited === true, double: settings.double === true, allQuests: settings.allQuests === true },
          news: news(view),
          prices: prices(view),
        });
      }
      return reply(409, { error: 'Your game changed on another screen. Please try again.' });
    }

    if (body.action === 'gifts') {
      // The gift box (A.9): classmates to send to and the gifts waiting to be opened.
      const box = await services.giftBox(player);
      if (box === 'busy') return reply(503, { error: "We couldn't load your gifts just now." });
      return reply(200, box);
    }

    if (body.action === 'gallery' || body.action === 'sticker' || body.action === 'picture') {
      if (!classSettings.forge) return reply(400, { error: 'The Star Forge is not switched on for your class.' });
      if (body.action === 'gallery') {
        const rows = await services.gallery(player);
        if (rows === 'busy') return reply(503, { error: "We couldn't load the gallery just now." });
        const shown = rows.filter((r) => r.design && !designProblem(r.design));
        const links = await services.pictureLinks(shown.filter((r) => r.drawn).map((r) => r.id));
        const systems: GalleryEntry[] = shown.map(({ drawn: _drawn, ...r }) => ({ ...r, picture: links[r.id] ?? null }));
        return reply(200, { systems });
      }
      if (body.action === 'sticker') {
        const sticker = body.sticker === null ? null : isSticker(body.sticker) ? body.sticker : undefined;
        if (sticker === undefined || typeof body.owner !== 'string' || !/^[A-Za-z0-9-]{1,64}$/.test(body.owner)) return reply(400, { error: "That couldn't be read." });
        const done = await services.giveSticker(player, body.owner, sticker);
        if (done === 'busy') return reply(503, { error: "We couldn't save that just now." });
        if (done === 'own') return reply(400, { error: "You can't give your own system a sticker." });
        if (done === 'class') return reply(400, { error: 'You can only give stickers to classmates.' });
        if (done === 'none') return reply(400, { error: "That system isn't built yet." });
        return reply(200, { sticker });
      }
      const webp = webpOf(body.picture);
      if (!webp) return reply(400, { error: "That picture couldn't be read." });
      const may = await services.mayDraw(player);
      if (may === 'busy') return reply(503, { error: "We couldn't save that just now." });
      if (!may) return reply(200, { saved: false });
      return reply(200, { saved: await services.storePicture(player, webp) });
    }

    const requestId = body.requestId;
    if (typeof requestId !== 'string' || !REQUEST_ID.test(requestId) || !Number.isInteger(body.version)) {
      return reply(400, { error: "That couldn't be read." });
    }
    const wanted = body.action;
    if (wanted !== 'act' && wanted !== 'fight' && wanted !== 'junk' && wanted !== 'deal') return reply(400, { error: "That couldn't be read." });

    // A request sent twice is answered with the first reply.
    const already = await services.request(player, requestId);
    if (already === 'busy') return reply(503, { error: "We couldn't check that just now." });
    if (already) return reply(200, already as object);

    const saved = await services.loadGame(player);
    if (saved === 'busy') return reply(503, { error: "We couldn't load your game just now." });
    if (!saved) {
      const waiting = await services.seasonSystem(player);
      if (waiting && waiting !== 'busy') return reply(409, { error: 'Choose what to do with your solar system first.', stale: true, seasonChoice: true });
      return reply(409, { error: 'Open the game first.', stale: true });
    }
    if (saved.version !== body.version || saved.game.t.day !== today) {
      return reply(409, { error: 'Your game has moved on. Reloading it.', stale: true, version: saved.version });
    }

    // Marking: answers are checked against today's list. Nothing is kept until the whole request works (the save keeps them).
    const day = await dayQuestions();
    if (day === 'busy') return reply(503, { error: "We couldn't check your answer just now." });
    const claims: Record<string, { value: number; right: boolean }> = {};
    const marked: { key: string; right: boolean; ms: number; slot: number }[] = [];
    // The question each slot was marked on: a literacy junk gate's is not the list's own.
    const asked = new Map<number, Question>();
    const gate = wanted === 'junk' && body.run === 'gate';
    const mark: Mark = (slot, value) => {
      const q = day && slot < QUESTIONS_PER_DAY ? (gate ? gateQuestion(day.questions, slot) : day.questions[slot]) : undefined;
      const m = markQuestion(q);
      if (!day || !q || !m || day.answered[String(slot)] || claims[String(slot)]) return null;
      const right = sameAnswer(value, m.answer);
      claims[String(slot)] = { value, right };
      asked.set(slot, q);
      marked.push({ key: m.key, right, ms: 0, slot });
      return { right, answer: m.answer };
    };

    let result: Reply;
    let landed: SchoolView | null = null;
    if (wanted === 'act') {
      const actions = parseActions(body.actions);
      if (!actions) return reply(400, { error: "That couldn't be read." });
      // Only a jump needs the school's prices (for the planet it lands on).
      if (actions.some((a) => a.type === 'jump')) landed = await readMarket();
      // Cargo gifts (A.9): only to a classmate, and an opened gift is the database's own.
      if (actions.some((a) => a.type === 'gift')) {
        const box = await services.giftBox(player);
        if (box === 'busy') return reply(503, { error: "We couldn't send that just now." });
        if (actions.some((a) => a.type === 'gift' && !box.classmates.some((m) => m.id === a.to))) return reply(400, { error: 'You can only send gifts to classmates.' });
      }
      for (const a of actions) {
        if (a.type !== 'openGift') continue;
        const gift = Number.isSafeInteger(a.id) && a.id > 0 ? await services.giftOf(player, a.id) : null;
        if (gift === 'busy') return reply(503, { error: "We couldn't open that just now." });
        if (!gift) return reply(400, { error: 'That gift has already been opened.' });
        a.good = gift.good;
        a.qty = gift.qty;
      }
      result = applyBatch(galaxy, school.seed, saved.game, actions, classSettings, mark, landed ? pushesFrom(landed) : undefined);
    } else if (wanted === 'fight') {
      const ask = parseAsk(body.ask);
      if (ask === 'bad') return reply(400, { error: "That couldn't be read." });
      const report = body.report && typeof body.report === 'object' ? (body.report as LiveReport) : undefined;
      result = applyFight(saved.game, body.move as FightMove, ask, classSettings, mark, { perfect: body.perfect === true, ...(report ? { report } : {}) });
    } else if (wanted === 'junk') {
      const ask = parseAsk(body.ask);
      if (ask === 'bad') return reply(400, { error: "That couldn't be read." });
      const move: JunkMove = body.run === 'gate' ? { kind: 'gate' } : body.run === 'finish' ? { kind: 'finish', bumps: body.bumps as number, crates: body.crates as number } : { kind: 'bolt' };
      result = applyJunk(saved.game, ask, classSettings, mark, move);
    } else {
      result = applyDeal(saved.game, body.take === true);
    }
    if (!result.ok) return reply(400, { error: result.reason, game: saved.game, version: saved.version });
    // Finishing the fifth quest opens the daily jobs straight away (Q.6).
    result = { ...result, game: withJobs(galaxy, result.game, `${school.seed}:${player}`) };

    // The browser may say how long an answer took; it is only used for the quick-answer record, capped, and never trusted for anything else.
    for (const a of result.answers) {
      const m = marked.find((x) => x.slot === a.slot);
      if (m) m.ms = a.ms;
    }
    // A save always makes the next version, so the reply kept for a repeated request already has the right one.
    const { ok: _ok, pushes: market = [], ...outcome } = result;
    void _ok;
    outcome.answers = outcome.answers.map((a) => ({ ...a, ...endIfWrong(asked.get(a.slot), a.right) }));
    // The gates go with the jump that met the junk (and the load); a gate's own reply doesn't move them on.
    const gates = wanted === 'act' ? junkGates(result.game, day) : null;
    const finalReply = { ...outcome, version: saved.version + 1, ...(landed ? { news: news(landed), prices: prices(landed) } : {}), ...(gates ? { gates } : {}) };
    const newVersion = await services.save(player, {
      expectedVersion: saved.version,
      game: result.game,
      day: today,
      netWorth: netWorthOf(galaxy, result.game),
      season: saved.season,
      requestId,
      reply: finalReply,
      claims,
      market,
    });
    if (newVersion === 'busy') return reply(503, { error: "We couldn't save that just now." });
    if (newVersion === null) return reply(409, { error: 'Your game has moved on. Reloading it.', stale: true });
    if (marked.length) await safeRecord(services, player, `${today}`, marked);
    return reply(200, { ...finalReply, version: newVersion });
  };
}

/** The maths records are a bonus: if they can't be updated the game goes on. */
async function safeRecord(services: Services, player: string, once: string, marked: { key: string; right: boolean; ms: number; slot: number }[]): Promise<void> {
  try {
    for (const m of marked) {
      await services.recordAnswers(player, `${once}:${m.slot}`, [{ key: m.key, correct: m.right, ms: Math.min(m.ms, 120_000), at: services.now() }]);
    }
  } catch {
    console.error('trader: the maths records could not be updated');
  }
}

