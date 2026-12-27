/**
 * What the server does with Star Trader moves (docs/TRADER-PLAN.md, section 10). Everything that counts is worked out
 * here with the shared rules, on the game the server keeps, so the browser can never give itself money, cargo, fuel,
 * jumps or a discount. The screens run the very same functions to show what will happen.
 *
 * A pupil's saved game is a `Game`: the trader (ship, cargo, money ...), the one thing that is happening now (`pending`:
 * space junk, a friendly trader's offer, or a pirate fight), and how many of today's maths questions have been used.
 * Maths questions are used strictly in order (`asked`), and each answer is marked by the server (`mark`).
 */
import type { LiteracyEnd } from '../literacy/show';
import { turnsToday } from '../unlimited';
import { ORE, GOVERNMENTS, BIG_TRADE_CREDITS, CARRY_MAX_CREDITS, GOODS, HANGAR_MAX, JUMPS_PER_DAY, MAX_PODS, SHIELDS, SHIPS, WEAPONS, WRONG_SHOT_PCT } from './config';
import { bump, featOf, setMax, type Feats } from './feats';
import { GIFT_MAX, GIFTS_KEPT, isPlayerId, type GiftOut } from './gifts';
import { ABDUCT_KEEP, ABDUCT_PULL, ABDUCT_TAKE, DRONE_BOUNTY, DRONE_HIT, DRONE_TRIES, FLEE_HIT, MIMIC_REWARD, MIMIC_STEALS, MOTHERSHIP_BOUNTY, MOTHERSHIP_HIT, POD_SAVED_CREDITS, PROBE_JUMPS, alienMeet, meetAlien, type AlienKind, type AlienPending } from './aliens';
import { DEFENDER_TITLE, ENDINGS, HOMEWORLD_GATE, QUEEN_PHASES, QUEEN_REWARD, QUEEN_TRIES, peacePrice, type Ending } from './queen';
import { RAID_BOUNTY, RAID_DRONES, RAID_IN, ALIEN_PARTS, ALIEN_SHIP, CAPTURE_PRICE, CODEX, CRYSTAL_BOUNTY, CRYSTAL_HIT, CRYSTAL_TRIES, PARTS_TO_BUILD, SONIC_PRICE, TECH_ORDER, ALIEN_TECH, partDrop, type AlienTechId } from './alientech';
import { ALIEN_BOUNTIES, ALIEN_GOODS, ALIEN_HOLD, CONVOY_DRONES_EACH, CONVOY_PAY, GLIM_DELIVERIES, RIFT_PLANETS, TRANSLATOR_PRICE, alienSellPrice, convoySize, riftHopFuel, riftPrices } from './rift';
import { DECODE_STEPS, FREED_THANKS, inRift, riftGate, GRID_PRICE, HIVE_DRONES, HIVE_PANELS, PANEL_BOUNTY, SCIENTIST, addNews, arrived, invasionOver, isOccupied, retake, warMarket, decodeTarget, decoded, invasionReady, type Invasion } from './invasion';
import { FLARE_SHIELD_PCT, NOVA_GOODS, SIEGE_CRATE_CREDITS, SIEGE_WINS, galaxyEvent, novaOf, siegeOf } from './events';
import { isBanned } from './market';
import { pickRelic, type RelicId } from './relics';
import { CRYSTAL_CREDITS, MINE_DEPTH, ORE_PER_DRILL, ROBOT_ZAP, WRECK_PICKS, WRECK_RANK, WRECK_ROOMS, canMine, wreckMeet, wreckRoom, type WreckLoot } from './salvage';
import { covePlanet, coveMarket, nebulaFind, nebulaOf, nebulaPlanets, wormholeTwin } from './frontier';
import { CUTLASS_RANK, KRAKEN_PEARL, KRAKEN_RANK, KRAKEN_SQUEEZE, KRAKEN_TENTACLES, KRAKEN_TRIES, cutlassPlanet, krakenMeet } from './bosses';
import { CREW_JOBS, CREW_MAX, PILOT_FLEE, TRADER_SELL_BP, crewOffers, crewWages, hasCrew, isPet, junkPet, petForRank, rankOf, type CrewMember, type PetId } from './crew';
import { acceptDeal, encounterFor, settleCustoms, settleJunk, type Encounter } from './encounter';
import { fightPower, fightRound, pirateMaxHull, settleFight, startFight, useItem, type Fight, type FightAction, type FightItem } from './fight';
import { bankMax, junkRun, junkSeed, settleLive, settleRun, type LiveReport } from './flight';
import { caughtThisWeek, wantedById, wantedMeet, weekOf, type Bounties } from './bounty';
import type { Galaxy } from './galaxy';
import { isCaptain } from './captains';
import { discountFor, runPlan } from './plan';
import { pupilPush, tidyPushes, type MarketPush, type PupilPushes, type Pushes } from './schoolMarket';
import {
  borrow,
  buyMoon,
  buyPod,
  buyTank,
  buyShield,
  buyShip,
  ownedShips,
  paintShip,
  sellStored,
  swapShip,
  type LookPart,
  buySpecial,
  buyWeapon,
  freeHolds,
  netWorth,
  newTrader,
  refuel,
  repair,
  repay,
  priceWithDiscount,
  setCargo,
  startDay,
  tankOf,
  travel,
  type Result,
  type Trader,
} from './state';
import { designProblem, emptyDesign, forgeCost, sillyBuilt, alienBuilt, usesAlienPack, forgeDefence, typedNames, visitorFee, type SystemDesign } from './system';
import { seededRandom } from '../maths/serverQuestions';
import { distance } from './galaxy';
import { FIFTEEN, FLOAT_JUMP, PROFIT_FLOOR, QUESTS, ZIGGY_NEW, questStepHere, runParts, QUEST_POINTS, allQuestsDone, burrowCrates, clearOpen, emptyQuests, hasSmallOrder, isSmallShip, jobIndex, nextQuest, openQuestOf, profitTarget, questById, questFight, questFightHere, questReward, saleProfit, stepProblem, stepQty, wavePatch, type QuestConfig, type QuestState } from './quests';

export type Deal = Extract<Encounter, { kind: 'trader' }>;

/** A fight's `quest` is the step of Commander Vex's quest it is for: winning it ticks that step. */
/** A junk run's `rights`: the answer gates flown so far, right or wrong (F.1). */
/** A Star navy patrol (A.3): banned goods on board at a Star navy planet; run for it or pay the fine. */
export type Pending = { kind: 'junk'; rights?: boolean[]; quest?: number } | { kind: 'deal'; offer: Deal } | { kind: 'fight'; tier: number; fight: Fight; quest?: number } | { kind: 'patrol'; banned: number[] } | { kind: 'kraken'; left: number; tries: number } | { kind: 'wreck'; searched: number[] } | { kind: 'mine'; depth: number } | AlienPending;

/** Counts kept for points, achievements and the board (T.5). */
export interface Stats {
  jumps: number;
  profitableJumps: number;
  piratesBeaten: number;
  wrecks: number;
}

export interface Game {
  t: Trader;
  pending: Pending | null;
  /** How many of today's questions have been used. The next question is number `asked`. */
  asked: number;
  /** The day a Double Turns Day's extra jumps were added (so they are added once). Missing: none. */
  doubledDay?: number;
  stats: Stats;
  /** How far this pupil has pushed each price today (their 20% a day limit). Missing in a game that has not traded yet. */
  pushed?: PupilPushes;
  /** The pupil's solar system in the Star Forge (docs/TRADER-SYSTEM-PLAN.md). Missing until they first plan one. */
  system?: SystemDesign;
  /** The captain the pupil picked (captains.ts), only a look. Missing until they pick one. */
  captain?: string;
  /** Quests (quests.ts): the one open, its steps done, quests finished. Missing until the first quest is taken. */
  quests?: QuestState;
  /** Wanted pirates caught this week from the bounty board (bounty.ts). Missing until the first is caught. */
  bounties?: Bounties;
  /** Planets landed on by a jump, for Doctor Ziggy's survey (quests 16-20). Missing until the first jump after it came in. */
  visited?: number[];
  /** Counters for achievements and trophies (feats.ts). Missing: none yet. */
  feats?: Feats;
  /** Every ship kind ever owned (A.1), for the "every ship" feats. Missing: just the one flown. */
  shipKinds?: number[];
  /** Ship pets found (A.2, crew.ts), in the order found. Missing: none. */
  pets?: PetId[];
  /** The pet riding on the bridge. Missing: none picked. */
  pet?: PetId;
  /** What was bought at the Pirate cove today (A.5), per good, so its stock runs out. Missing: nothing yet. */
  cove?: { day: number; bought: number[] };
  /** This week's siege (A.7): fights won at it, and whether it is broken. Missing: none this week. */
  siege?: { week: number; wins: number; broken?: boolean };
  /** Relics found (A.6, relics.ts), in the order found. Missing: none. */
  relics?: RelicId[];
  /** Mines used today (A.6): once a day each. */
  mined?: { day: number; planets: number[] };
  /** Crew who left this morning because their wage could not be paid (shown once). Missing: none. */
  crewLeft?: CrewMember[];
  /** The Alien Invasion (Set B), per pupil. Missing: not unlocked yet. */
  invasion?: Invasion;
  /** The cargo gift sent today (A.9): one a day. Turned into a gift row by the database when saved. */
  giftOut?: GiftOut;
  /** Ids of the gifts opened, newest last (at most GIFTS_KEPT). The database marks each new one opened when saved. */
  giftsOpened?: number[];
  /** Forge visitors (A.8): credits tourists paid this morning to see the pupil's system, and how many came. Cleared next day. */
  visitors?: { credits: number; people: number };
}

/** The teacher's settings for the pupil's class, and whether maths is on for them. */
export interface Settings {
  jumpsPerDay: number;
  loans: boolean;
  /** Maths checks are on. When off, checks are skipped: laser shots are full power and junk is steered safely. */
  maths: boolean;
  /** The Star Forge is open (docs/TRADER-SYSTEM-PLAN.md). Missing: closed. */
  forge?: boolean;
  /** Pupils may type their own names in the Forge (checked for naughty words either way). Missing: allowed. */
  forgeTyping?: boolean;
  /** Unlimited jumps today (the teacher's switch): a jump past 0 is allowed and the count stays at 0. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: twice `jumpsPerDay` today (never set on an unlimited day). */
  double?: boolean;
  /** A teacher's own game: every quest can be taken, in any order, any day, to try them out. Never for pupils. */
  allQuests?: boolean;
}

/** What a pupil ended a season with, kept for the pupil who chooses to start a new system (docs/TRADER-SYSTEM-PLAN.md, 1.2). */
export interface Carry {
  ship: number;
  credits: number;
  weapons: number[];
  shields: number[];
  pods: number;
}

/**
 * A new season's game for a pupil who built a system last season. 'keep': the system stays and the ship and credits start
 * again. 'fresh': no system, but the ship, its gear and up to CARRY_MAX_CREDITS carry over. The saved numbers are checked
 * again here, so nothing odd in the database can give a ship or gear that doesn't exist.
 */
export function seasonGame(galaxy: Galaxy, day: number, settings: Settings, choice: 'keep' | 'fresh', saved: { design: SystemDesign; carry: Carry }, pushes?: Pushes): Game {
  const game = newGame(galaxy, day, settings, pushes);
  if (choice === 'keep') {
    if (!designProblem(saved.design)) game.system = structuredClone(saved.design);
    return game;
  }
  const c = saved.carry;
  const ship = Number.isInteger(c.ship) && c.ship >= 0 && c.ship < SHIPS.length ? c.ship : 0;
  const gear = (list: unknown, count: number, slots: number): number[] =>
    (Array.isArray(list) ? list : []).filter((i): i is number => Number.isInteger(i) && i >= 0 && i < count).slice(0, slots);
  game.t = {
    ...game.t,
    ship,
    hull: SHIPS[ship].hull,
    fuel: SHIPS[ship].fuelTank,
    credits: Math.max(game.t.credits, Math.min(CARRY_MAX_CREDITS, Number.isFinite(c.credits) ? Math.floor(c.credits) : 0)),
    weapons: gear(c.weapons, WEAPONS.length, SHIPS[ship].weaponSlots),
    shields: gear(c.shields, SHIELDS.length, SHIPS[ship].shieldSlots),
    pods: Number.isInteger(c.pods) ? Math.max(0, Math.min(MAX_PODS, c.pods)) : 0,
  };
  return game;
}

export const DEFAULT_SETTINGS: Settings = { jumpsPerDay: JUMPS_PER_DAY, loans: true, maths: true };

/** An answer sent with a move: the question's slot (it must be the next one), the number typed, how long it took. */
export interface Ask {
  slot: number;
  value: number;
  ms: number;
}

/** What the server tells the pupil about an answer. */
export interface Marked {
  slot: number;
  right: boolean;
  answer: number;
  ms: number;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

/** Marks an answer against the day's stored list and claims the slot. Null if there is no such question or it was already used. */
export type Mark = (slot: number, value: number) => { right: boolean; answer: number } | null;

export type Action =
  | { type: 'trade'; plan: number[]; ask?: Ask }
  | { type: 'refuel'; units: number }
  | { type: 'repair'; points: number }
  | { type: 'buyShip'; ship: number; keep?: boolean }
  | { type: 'swapShip'; index: number }
  | { type: 'sellShip'; index: number }
  | { type: 'paint'; part: LookPart; value: string }
  | { type: 'buyWeapon'; index: number }
  | { type: 'buyShield'; index: number }
  | { type: 'buyPod' }
  | { type: 'buyTank' }
  | { type: 'buySpecial'; id: string }
  | { type: 'borrow'; amount: number }
  | { type: 'repay'; amount: number }
  | { type: 'moon' }
  | { type: 'forge'; design: SystemDesign }
  | { type: 'jump'; dest: number }
  | { type: 'captain'; id: string }
  | { type: 'quest-take'; id: string }
  | { type: 'quest-pickup'; step: number }
  | { type: 'quest-deliver'; step: number }
  | { type: 'quest-fight'; step: number }
  | { type: 'quest-drop' }
  | { type: 'hire'; job: string }
  | { type: 'fire'; index: number }
  | { type: 'pet'; id: string }
  | { type: 'patrol'; run: boolean; ask?: Ask }
  | { type: 'kraken'; ask?: Ask; letGo?: boolean }
  /** An alien encounter (B.2): an answer (drones, mothership, abductor), running away, or a pick of the Mimic (0 or 1). */
  | { type: 'alien'; ask?: Ask; flee?: boolean; pick?: number }
  /** Zap the Watcher probe following the ship (B.2): a right answer destroys it. */
  | { type: 'probe'; ask?: Ask }
  /** B.4, the Rift: go through it (from the gate), hop between its planets, or (to -1) fly back to the gate. */
  | { type: 'rift'; to: number }
  /** Buy (qty > 0, at a Glim market in the Rift) or sell (qty < 0, at a galaxy planet) alien goods. */
  | { type: 'alienGoods'; good: number; qty: number }
  /** Give one alien good to the Glim Elder at Glimmerholm. */
  | { type: 'glimGift'; good: number }
  /** At the Resistance base: buy the Universal translator, claim an alien bounty, take a refugee convoy job. */
  | { type: 'translator' }
  | { type: 'alienBounty'; id: string }
  | { type: 'convoy' }
  /** B.5, at the Resistance base: build alien tech from three matching parts, buy the Sonic cannon, rebuild a captured alien ship. */
  | { type: 'alienBuild'; tech: AlienTechId }
  | { type: 'sonic' }
  | { type: 'capture' }
  /** B.5: fight off the alien raid on the pupil's Forge system today. */
  | { type: 'defend' }
  /** B.6: attack the Hive Queen on her homeworld beyond The Far Gate, and pick (or change) the ending once she is beaten. */
  | { type: 'queen' }
  | { type: 'ending'; pick: Ending }
  /** Build a defence grid on the freed planet the ship is at (B.3). */
  | { type: 'grid' }
  | { type: 'sellPearl' }
  /** A cargo gift to a classmate (A.9): the server has already checked they are one. */
  | { type: 'gift'; to: string; good: number; qty: number }
  /** Open a waiting gift (A.9): `good` and `qty` are the database's own, filled in by the server. */
  | { type: 'openGift'; id: number; good: number; qty: number }
  | { type: 'wormhole' }
  | { type: 'coveTrade'; plan: number[] }
  | { type: 'wreck'; room?: number; ask?: Ask; leave?: boolean }
  | { type: 'mine'; start?: boolean; stop?: boolean; ask?: Ask }
  | { type: 'cloak' };

export interface Outcome {
  game: Game;
  /** The answers marked in this request, in order. */
  answers: Marked[];
  /** A jump's encounter, for showing (the server has already acted on it). */
  encounter?: Encounter;
  /** Customs took something. */
  customs?: { taken: number; fine: number };
  /** A fight round's result; `over` when the fight has ended and been settled. */
  fight?: { fight: Fight; tier: number; over: boolean };
  /** What a trade came to. */
  trade?: { spent: number; earned: number; sharp: boolean };
  /**
   * Space junk. Bolt flying (or the old way): steered well or not. A junk run: `gate` after an answer gate; at the end
   * `done` with the hull lost and the salvage crates kept.
   */
  junk?: { steeredWell: boolean; gate?: boolean; done?: boolean; hullLost?: number; crates?: number; good?: number };
  /** A friendly trader's deal taken or not. */
  deal?: { took: boolean };
  /** What a Star Forge change came to (positive: paid). */
  forge?: { total: number; worth: number };
  /** The Alien Invasion (B.1): the signal heard, a Decode fragment found (its index), the aliens arriving. */
  invasion?: { signal?: true; fragment?: number; arrival?: true };
  /** An alien met or fought (B.2). */
  alien?: { kind: AlienKind | 'probe'; right?: boolean; left?: number; over?: boolean; won?: boolean; credits?: number; lost?: { good: number; qty: number }; caught?: boolean; /** The Hive Queen's phase now (B.6). */ phase?: number };
  /** B.6: the ending just picked. */
  ending?: Ending;
  /** B.5: alien parts picked up (units of each ALIEN_PARTS), alien tech just built, a piece of alien tech that helped, a new codex entry, the alien ship captured. */
  parts?: number[];
  built?: AlienTechId;
  alienTech?: AlienTechId;
  codex?: string[];
  captured?: true;
  /** B.4: a Rift planet reached, a Glim joining the crew, a convoy brought home (ships safe, credits). */
  rift?: { planet: number };
  glim?: true;
  convoy?: { ships: number; credits: number };
  /** A planet freed from the Hive (B.3). */
  freed?: number;
  /** The Watcher probe zapped (or missed). */
  probe?: { zapped: boolean };
  /** A gift sent (A.9). */
  gift?: { good: number; qty: number };
  /** A gift opened (A.9). */
  opened?: { good: number; qty: number };
  /** A quest finished in this request: its reward in credits and the hub points it earns (inside the daily cap). */
  quest?: { finished: string; reward: number; points: number };
  /** The Comet Cup went back to the start line in this request (fuel was bought after the start), for a gentle note. */
  raceReset?: true;
  /** A daily job delivered in this request (Q.6): which one and what it paid. No hub points. */
  job?: { done: number; reward: number };
  /** Queen Coralia's float on a jump: it came along, or was left behind (the jump was longer than FLOAT_JUMP). */
  float?: 'moved' | 'left';
  /** All fifteen quests done in this request: the Golden Comet joined the pupil's system. */
  golden?: true;
  /** All twenty quests done in this request: the Rainbow Ring joined the pupil's system. */
  rainbow?: true;
  /** Doctor Ziggy's survey: the planet just landed on was new and went in the atlas. */
  explored?: number;
  /** Ma Burrow's crates loaded or unloaded in this request. */
  crates?: { loaded?: number; unloaded?: number };
  /** What this request's trades do to the school's market (after the pupil's daily limit). Saved with the game, never sent to the pupil. */
  pushes?: MarketPush[];
  /** A new captain rank reached in this request (A.2): its number (1 Cadet ... 10), and the pet it gave, if any. */
  rankUp?: { rank: number; pet?: PetId };
  /** A pet found in this request's junk run (A.2). */
  pet?: PetId;
  /** A Star navy patrol chase (A.3): got away with the goods, or caught (then `customs` says what was taken). */
  patrol?: { escaped: boolean };
  /** The Space Kraken (A.4): a tentacle pried off (`right`), tentacles `left`, or it's over (`won`). */
  kraken?: { right?: boolean; left?: number; won?: boolean; over?: boolean };
  /** A wreck room searched (A.6): right or not, a robot woke, and what was found. */
  wreck?: { room: number; right: boolean; robot: boolean; loot: WreckLoot | null; pet?: PetId; relic?: RelicId; over: boolean };
  /** A drill (A.6): how deep, and what came up. `over`: the run has ended. */
  mine?: { depth: number; right?: boolean; ore?: number; credits?: number; relic?: RelicId; over: boolean };
  /** A relic found in this request (A.6), anywhere. */
  relic?: RelicId;
  /** A siege fight won (A.7): wins so far this week, and `broken` with the crate when it is broken. */
  siege?: { wins: number; broken?: boolean; crate?: number };
}

export type Reply = ({ ok: true } & Outcome) | { ok: false; reason: string };

class Refused extends Error {}
const refuse = (reason: string): never => {
  throw new Refused(reason);
};
const must = <T>(r: Result<T>): T => (r.ok ? r.state : refuse(r.reason));
const int = (n: unknown, lo: number, hi: number): number => (typeof n === 'number' && Number.isInteger(n) && n >= lo && n <= hi ? n : refuse('That could not be read.'));

const copy = (g: Game): Game => structuredClone(g);

/** Extra jumps a day from the ship flown when the day starts (a Scout's perk, A.1). */
export const shipJumps = (t: Trader): number => (SHIPS[t.ship]?.perks?.jumps ?? 0) + (hasCrew(t, 'navigator') ? 1 : 0);

export function newGame(galaxy: Galaxy, day: number, settings: Settings, pushes?: Pushes): Game {
  const t = newTrader(galaxy, day, pushes);
  t.jumpsLeft = turnsToday(settings.jumpsPerDay, settings.double === true) + shipJumps(t);
  return { t, pending: null, asked: 0, ...(settings.double === true ? { doubledDay: day } : {}), stats: { jumps: 0, profitableJumps: 0, piratesBeaten: 0, wrecks: 0 } };
}

/** The first thing on a new day: jumps back, prices read again, interest, new questions. A half-finished event is dropped. */
export function rollDay(galaxy: Galaxy, game: Game, day: number, settings: Settings, pushes?: Pushes): Game {
  if (game.t.day >= day) {
    // A Double Turns Day that starts mid-day: the extra normal jumps are added once.
    if (settings.double === true && game.t.day === day && game.doubledDay !== day) {
      const next = copy(game);
      next.t.jumpsLeft += settings.jumpsPerDay;
      next.doubledDay = day;
      return next;
    }
    return game;
  }
  const t = startDay(galaxy, game.t, day, pushes);
  // The crew's wages for the new day (A.2). Whoever can't be paid leaves, the last hired first.
  const left: CrewMember[] = [];
  while ((t.crew ?? []).length && crewWages(t) > t.credits) left.unshift(t.crew!.pop()!);
  t.credits -= crewWages(t);
  if (t.crew && !t.crew.length) delete t.crew;
  t.jumpsLeft = turnsToday(settings.jumpsPerDay, settings.double === true) + shipJumps(t);
  const { doubledDay: _old, crewLeft: _gone, visitors: _seen, ...rest } = copy(game);
  // Forge visitors (A.8): tourists pay to see a built system, 1% of what it's worth, up to VISITOR_MAX a day.
  const fee = settings.forge && game.system?.sun?.built ? visitorFee(game.system) : 0;
  t.credits += fee;
  const out: Game = { ...rest, t, pending: null, asked: 0, ...(settings.double === true ? { doubledDay: day } : {}), ...(left.length ? { crewLeft: left } : {}) };
  if (fee) {
    out.visitors = { credits: fee, people: Math.max(2, Math.round(fee / 25)) };
    bump(out, 'visitor_credits', fee);
  }
  // A new week of the invasion (B.3): the Hive retakes a freed planet with no defence grid.
  if (out.invasion && arrived(out.invasion) && Math.floor(day / 7) !== Math.floor(game.t.day / 7)) {
    const back = retake(galaxy, out.invasion, day);
    if (back) out.invasion = back.inv;
  }
  // Defend your Forge (B.5): now and then aliens raid a built system for the day; its built tech zaps some first.
  if (out.invasion?.raid) {
    const { raid: _r, ...calm } = out.invasion;
    out.invasion = calm;
  }
  if (out.invasion && arrived(out.invasion) && !invasionOver(out.invasion) && settings.forge && game.system?.sun?.built && Math.floor(seededRandom(`trader-raid:${day}:${game.stats.jumps}`)() * RAID_IN) === 0) {
    const defended = Math.min(RAID_DRONES - 2, forgeDefence(game.system));
    out.invasion = addNews({ ...out.invasion, raid: { day, defended } }, day, `Alien drones are raiding your Forge system! Its tech zapped ${defended}. Defend it from the Trade screen.`);
  }
  return out;
}

export const netWorthOf = (galaxy: Galaxy, game: Game): number => netWorth(galaxy, game.t);

/** The next question's number, or null if today's list is used up. */
export const nextSlot = (game: Game, total: number): number | null => (game.asked < total ? game.asked : null);

/** Uses an answer sent with a move. Null when there is none (or maths is off). */
function takeAsk(g: Game, ask: Ask | undefined, settings: Settings, mark: Mark, answers: Marked[]): { right: boolean } | null {
  if (!ask || !settings.maths) return null;
  if (ask.slot !== g.asked) refuse('That question is not the next one.');
  if (typeof ask.value !== 'number' || !Number.isFinite(ask.value) || ask.value < 0 || ask.value > 1_000_000_000) refuse('That answer could not be read.');
  const r = mark(ask.slot, ask.value) ?? refuse('That question has been used.');
  g.asked += 1;
  const ms = Math.round(Math.min(Math.max(typeof ask.ms === 'number' && Number.isFinite(ask.ms) ? ask.ms : 120_000, 0), 120_000));
  answers.push({ slot: ask.slot, right: r.right, answer: r.answer, ms });
  return { right: r.right };
}

/**
 * Apply the moves in order. If any one is refused, none are kept and the reason is given. `pushes` is the school's
 * market today, read when a jump lands (none: normal prices).
 */
export function applyBatch(galaxy: Galaxy, galaxySeed: string, game: Game, actions: readonly Action[], settings: Settings, mark: Mark, pushes?: Pushes): Reply {
  try {
    const g = copy(game);
    const out: Outcome = { game: g, answers: [] };
    const market: MarketPush[] = [];
    for (const action of actions) {
      if (g.pending && !pendingAllows(g.pending, action)) refuse('Finish what is happening first.');
      const fuel = g.t.fuel;
      step(galaxy, galaxySeed, g, action, settings, mark, out, market, pushes);
      if (g.t.fuel > fuel && raceBackToStart(g)) out.raceReset = true;
    }
    noteRank(g, out);
    noteCodex(g, out);
    if (market.length) out.pushes = tidyPushes(market);
    return { ok: true, ...out };
  } catch (e) {
    if (e instanceof Refused) return { ok: false, reason: e.message };
    throw e;
  }
}

/**
 * The Comet Cup is flown on one tank: fuel bought after the start line sends the race back to it (the steps done are
 * cleared, so the start line is next again). True if it did. Nothing is lost but the race so far.
 */
function raceBackToStart(g: Game): boolean {
  const q = g.quests;
  const quest = q?.open ? questById(q.open) : undefined;
  if (!q || !quest?.race || q.fuelAtStart === undefined) return false;
  const back: QuestState = { ...q, done: [] };
  delete back.fuelAtStart;
  g.quests = back;
  return true;
}

/** A trade moves the school's prices at this planet: selling pushes down, buying pushes up, within the pupil's daily limit. */
function recordPushes(g: Game, plan: readonly number[], market: MarketPush[]): void {
  const t = g.t;
  for (let good = 0; good < plan.length; good++) {
    if (!plan[good]) continue;
    const r = pupilPush(g.pushed, t.day, t.location, good, plan[good]);
    g.pushed = r.rec;
    if (r.bp) market.push([t.location, good, r.bp]);
  }
}

/** What can be done while the ship is in the Rift (B.4): Rift moves, aliens, and looking after the ship and crew. */
const RIFT_MOVES: ReadonlySet<Action['type']> = new Set(['rift', 'alienGoods', 'glimGift', 'translator', 'alienBounty', 'convoy', 'alienBuild', 'sonic', 'capture', 'queen', 'ending', 'alien', 'probe', 'refuel', 'repair', 'hire', 'fire', 'pet', 'paint', 'forge', 'captain']);

function step(galaxy: Galaxy, seed: string, g: Game, action: Action, settings: Settings, mark: Mark, out: Outcome, market: MarketPush[], pushes?: Pushes): void {
  const t = g.t;
  if (inRift(g.invasion) && !RIFT_MOVES.has(action.type)) refuse('You are in the Rift. Fly back through it first.');
  switch (action.type) {
    case 'trade': {
      const plan = action.plan;
      if (!Array.isArray(plan) || plan.length !== GOODS.length) refuse('That trade could not be read.');
      plan.forEach((q) => int(q, -500, 500));
      const base = runPlan(t, plan);
      if (!base.ok) return refuse(base.reason);
      const worth = base.out.spent + base.out.earned;
      const checked = takeAsk(g, action.ask, settings, mark, out.answers);
      const sharp = checked?.right === true;
      const bp = sharp ? discountFor(worth) : 0;
      // A Trader in the crew sells for 1% more (A.2).
      const done = runPlan(t, plan, bp, hasCrew(t, 'trader') ? TRADER_SELL_BP : 0);
      if (!done.ok) return refuse(done.reason);
      // Merchant Marlo's counter: the profit from what was sold (quests 11-15, rule 3).
      const q = g.quests;
      const pq = openQuestOf(galaxy, q);
      const pi = pq ? pq.quest.steps.findIndex((s) => s.kind === 'profit') : -1;
      if (q && pq && pi >= 0 && !q.done.includes(pi)) {
        const profit = Math.max(PROFIT_FLOOR, (q.profit ?? 0) + saleProfit(t, plan, (good) => priceWithDiscount(t.market[good].sell, bp)));
        const reached = profit >= profitTarget(pq.quest.steps[pi], q.small);
        g.quests = { ...q, profit, ...(reached ? { done: [...q.done, pi].sort((a, b) => a - b) } : {}) };
      }
      g.t = done.out.state;
      out.trade = { spent: done.out.spent, earned: done.out.earned, sharp };
      // Help for a star going nova (A.7): Medicine, Food or Water sold there in the countdown.
      const nova = novaOf(galaxy, t.day);
      if (nova.planet === t.location && nova.counting && NOVA_GOODS.some((good) => plan[good] < 0)) bump(g, 'nova_runs');
      recordPushes(g, plan, market);
      return;
    }
    case 'refuel':
      g.t = must(refuel(t, int(action.units, 1, 100)));
      return;
    case 'repair':
      g.t = must(repair(t, int(action.points, 1, 500)));
      return;
    case 'buyShip':
      g.t = must(buyShip(galaxy, t, int(action.ship, 0, SHIPS.length - 1), action.keep === true));
      noteFleet(g);
      return;
    case 'swapShip':
      g.t = must(swapShip(galaxy, t, int(action.index, 0, HANGAR_MAX - 1)));
      return;
    case 'sellShip':
      g.t = must(sellStored(galaxy, t, int(action.index, 0, HANGAR_MAX - 1)));
      return;
    case 'paint': {
      const part = action.part;
      if (part !== 'paint' && part !== 'stripe' && part !== 'trail' && part !== 'name') refuse('That could not be read.');
      if (typeof action.value !== 'string' || action.value.length > 40) refuse('That could not be read.');
      const r = must(paintShip(galaxy, t, part, action.value));
      if (r.credits < t.credits) bump(g, 'paints');
      g.t = r;
      return;
    }
    case 'hire': {
      const job = action.job;
      if (typeof job !== 'string' || !(job in CREW_JOBS)) refuse('That could not be read.');
      const offer = crewOffers(galaxy, t.location, t.day).find((c) => c.job === job) ?? refuse('Nobody here is looking for that job.');
      if ((t.crew ?? []).length >= CREW_MAX) refuse(`Your ship has room for ${CREW_MAX} crew.`);
      if (hasCrew(t, offer.job)) refuse('You already have one.');
      // The first day's wage is paid when they join.
      const wage = CREW_JOBS[offer.job].wage;
      if (t.credits < wage) refuse('You cannot afford their wage.');
      g.t = { ...t, credits: t.credits - wage, crew: [...(t.crew ?? []), { ...offer }] };
      bump(g, 'crew_hired');
      setMax(g, 'crew_full', g.t.crew!.length);
      return;
    }
    case 'fire': {
      const crew = t.crew ?? [];
      const i = int(action.index, 0, CREW_MAX - 1);
      if (!crew[i]) refuse('There is nobody there.');
      const rest = crew.filter((_, j) => j !== i);
      const next: Trader = { ...t, crew: rest };
      if (!rest.length) delete next.crew;
      g.t = next;
      return;
    }
    case 'pet': {
      if (action.id === '') {
        delete g.pet;
        return;
      }
      if (!isPet(action.id) || !(g.pets ?? []).includes(action.id)) refuse('You have not found that pet.');
      g.pet = action.id as PetId;
      return;
    }
    case 'patrol': {
      if (g.pending?.kind !== 'patrol') return refuse('There is no patrol.');
      const banned = g.pending.banned;
      g.pending = null;
      if (action.run === true) {
        // Run for it: the ship's speed, a Pilot, and a right answer (always, with maths off) help.
        const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
        const chance = Math.min(90, SHIPS[t.ship].fleePct + (hasCrew(t, 'pilot') ? PILOT_FLEE : 0) + (right ? PATROL_RIGHT_BONUS : 0));
        const roll = Math.floor(seededRandom(`trader-patrol:${seed}:${t.jumpNo}:${t.day}`)() * 100);
        if (roll < chance) {
          out.patrol = { escaped: true };
          bump(g, 'patrols_escaped');
          return;
        }
        out.patrol = { escaped: false };
      }
      const res = settleCustoms(g.t, banned);
      g.t = res.state;
      out.customs = { taken: res.taken, fine: res.fine };
      return;
    }
    case 'kraken': {
      if (g.pending?.kind !== 'kraken') return refuse('There is no Kraken.');
      const k = g.pending;
      if (action.letGo === true) {
        g.pending = null;
        out.kraken = { over: true, won: false };
        return;
      }
      // Each right answer pries a tentacle off; a wrong one and it squeezes (never below 1 hull).
      const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
      const left = right ? k.left - 1 : k.left;
      const tries = k.tries + 1;
      if (!right) g.t = { ...g.t, hull: Math.max(1, g.t.hull - KRAKEN_SQUEEZE) };
      if (left <= 0) {
        g.pending = null;
        g.t = { ...g.t, pearls: (g.t.pearls ?? 0) + 1 };
        bump(g, 'kraken');
        const relic = giveRelic(g, (g.relics ?? []).includes('kraken-pearl') ? null : 'kraken-pearl');
        if (relic) out.relic = relic;
        out.kraken = { right, left: 0, won: true, over: true };
      } else if (tries >= KRAKEN_TRIES) {
        g.pending = null;
        out.kraken = { right, left, won: false, over: true };
      } else {
        g.pending = { kind: 'kraken', left, tries };
        out.kraken = { right, left };
      }
      return;
    }
    case 'alien': {
      if (g.pending?.kind !== 'alien') return refuse('There are no aliens here.');
      const a = g.pending;
      const hurt = (n: number) => (g.t = { ...g.t, hull: Math.max(1, g.t.hull - n) });
      if (a.alien === 'mimic') {
        const pick = int(action.pick, 0, 1);
        g.pending = null;
        if (pick === a.mimicAt) {
          g.t = { ...g.t, credits: g.t.credits + MIMIC_REWARD };
          bump(g, 'mimics_spotted');
          invasionNews(g, 'A Mimic was caught pretending to be a trader. Well spotted, Captain!');
          out.alien = { kind: 'mimic', over: true, caught: true, credits: MIMIC_REWARD };
        } else {
          const took = Math.min(MIMIC_STEALS, g.t.credits);
          g.t = { ...g.t, credits: g.t.credits - took };
          out.alien = { kind: 'mimic', over: true, caught: false, credits: took };
        }
        return;
      }
      if (action.flee === true) {
        g.pending = null;
        hurt(FLEE_HIT);
        if (a.alien === 'abductor') out.alien = { kind: 'abductor', over: true, won: false, lost: abduct(g, a.good) };
        else out.alien = { kind: a.alien, over: true, won: false };
        return;
      }
      if (a.alien === 'crystal' && !g.invasion?.sonic) return refuse('Your lasers bounce off! Only a Sonic cannon cracks a crystal walker. Fly around it.');
      const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
      const tech = g.invasion?.tech ?? [];
      const phase = tech.includes('phase');
      if (!right && phase) out.alienTech = 'phase';
      if (a.alien === 'crystal') {
        // B.5: each right answer cracks the walker; a wrong one and it kicks the hull.
        const left = right ? a.left - 1 : a.left;
        const tries = a.tries + 1;
        if (!right) hurt(phase ? Math.ceil(CRYSTAL_HIT / 2) : CRYSTAL_HIT);
        if (left <= 0) {
          g.pending = null;
          g.t = { ...g.t, credits: g.t.credits + CRYSTAL_BOUNTY };
          bump(g, 'crystals');
          gainParts(g, `${seed}:${g.t.day}:${g.t.jumpNo}:crystal`, 2, out);
          invasionNews(g, 'A crystal walker was shattered by a Sonic cannon. Its pieces still sing.');
          out.alien = { kind: 'crystal', right, left: 0, over: true, won: true, credits: CRYSTAL_BOUNTY };
        } else if (tries >= CRYSTAL_TRIES) {
          g.pending = null;
          out.alien = { kind: 'crystal', right, left, over: true, won: false };
        } else {
          g.pending = { ...a, left, tries };
          out.alien = { kind: 'crystal', right, left };
        }
        return;
      }
      if (a.alien === 'queen') {
        // B.6: the Hive Queen's four phases. A wrong answer costs hull (never below 1); too many tries and she pulls back to rest.
        const rule = QUEEN_PHASES[a.phase];
        const left = right ? a.left - 1 - (tech.includes('plasma') ? 1 : 0) : a.left;
        const tries = a.tries + 1;
        if (!right) hurt(phase ? Math.ceil(rule.hit / 2) : rule.hit);
        if (left <= 0 && a.phase + 1 >= QUEEN_PHASES.length) {
          g.pending = null;
          g.t = { ...g.t, credits: g.t.credits + QUEEN_REWARD };
          g.invasion = addNews({ ...g.invasion!, queen: true }, g.t.day, `BREAKING: the Hive Queen is beaten! ${shipOf(g)} has saved the galaxy. Captain, you are a ${DEFENDER_TITLE}!`);
          setMax(g, 'queen', 1);
          out.alien = { kind: 'queen', right, left: 0, over: true, won: true, credits: QUEEN_REWARD };
        } else if (left <= 0) {
          g.pending = { ...a, phase: a.phase + 1, left: QUEEN_PHASES[a.phase + 1].hits, tries };
          out.alien = { kind: 'queen', right, left: QUEEN_PHASES[a.phase + 1].hits, phase: a.phase + 1 };
        } else if (tries >= QUEEN_TRIES) {
          g.pending = null;
          out.alien = { kind: 'queen', right, left, over: true, won: false };
        } else {
          g.pending = { ...a, left: Math.max(0, left), tries };
          out.alien = { kind: 'queen', right, left: Math.max(0, left), phase: a.phase };
        }
        return;
      }
      // B.5: the Plasma cannon and the Sonic cannon each zap one more drone per right answer.
      const zap = right ? 1 + (tech.includes('plasma') ? 1 : 0) + (g.invasion?.sonic ? 1 : 0) : 0;
      if (a.alien === 'abductor') {
        const hold = a.hold + (right ? 1 : 0);
        const pull = a.pull + (right ? 0 : 1);
        if (hold >= ABDUCT_KEEP) {
          g.pending = null;
          g.t = { ...g.t, credits: g.t.credits + POD_SAVED_CREDITS };
          bump(g, 'pods_saved');
          out.alien = { kind: 'abductor', right, over: true, won: true, credits: POD_SAVED_CREDITS };
        } else if (pull >= ABDUCT_PULL + (phase ? 1 : 0)) {
          g.pending = null;
          out.alien = { kind: 'abductor', right, over: true, won: false, lost: abduct(g, a.good) };
        } else {
          g.pending = { ...a, hold, pull };
          out.alien = { kind: 'abductor', right, left: ABDUCT_KEEP - hold };
        }
        return;
      }
      if (a.alien === 'convoy') {
        // Each right answer zaps a drone; each wrong one, a refugee ship is lost. All drones zapped: the rest are safe.
        const left = Math.max(0, a.left - zap);
        const ships = right ? a.ships : a.ships - 1;
        const tries = a.tries + 1;
        const done = left <= 0 || ships <= 0 || tries >= DRONE_TRIES;
        if (!done) {
          g.pending = { ...a, left, ships, tries };
          out.alien = { kind: 'convoy', right, left };
          return;
        }
        g.pending = null;
        const safe = left <= 0 ? ships : Math.max(0, Math.min(ships, Math.floor(ships / 2)));
        const credits = safe * CONVOY_PAY;
        g.t = { ...g.t, credits: g.t.credits + credits };
        bump(g, 'drones_zapped', a.total - left);
        if (safe > 0) {
          bump(g, 'convoys');
          invasionNews(g, `${safe} refugee ${safe === 1 ? 'ship' : 'ships'} reached safety, thanks to a brave captain.`);
        }
        out.alien = { kind: 'convoy', right, left, over: true, won: safe > 0, credits };
        out.convoy = { ships: safe, credits };
        return;
      }
      // Drones and the mothership's swarm: each right answer zaps one; a wrong one and they sting the hull.
      const big = a.alien === 'mothership';
      const left = Math.max(0, a.left - zap);
      const tries = a.tries + 1;
      if (!right) hurt(Math.ceil((big ? MOTHERSHIP_HIT : DRONE_HIT) / (phase ? 2 : 1)));
      if (left <= 0) {
        g.pending = null;
        const hive = a.alien === 'hive' && a.planet !== undefined && g.invasion ? a.planet : null;
        let credits = big ? MOTHERSHIP_BOUNTY : hive !== null ? PANEL_BOUNTY : a.alien === 'raid' ? RAID_BOUNTY : DRONE_BOUNTY * a.total;
        if (a.alien === 'raid') {
          bump(g, 'raids_beaten');
          invasionNews(g, 'The raid on your Forge system was beaten off. Your people are safe!');
        }
        if (hive !== null) {
          // A shield panel broken (B.3); the last one frees the planet.
          const inv = g.invasion!;
          const panels = (inv.panels?.[String(hive)] ?? 0) + 1;
          const name = galaxy.planets[hive].name;
          if (panels >= HIVE_PANELS) {
            const rest = { ...(inv.panels ?? {}) };
            delete rest[String(hive)];
            g.invasion = addNews({ ...inv, panels: rest, freed: [...(inv.freed ?? []), hive] }, g.t.day, `${name} is free! The Hive's last shield panel fell, and its people are cheering. Its market opens on your next visit.`);
            credits += FREED_THANKS;
            setMax(g, 'freed', g.invasion.freed!.length);
            out.freed = hive;
          } else {
            g.invasion = addNews({ ...inv, panels: { ...(inv.panels ?? {}), [String(hive)]: panels } }, g.t.day, `Shield panel ${panels} of ${HIVE_PANELS} over ${name} is broken.`);
          }
        }
        g.t = { ...g.t, credits: g.t.credits + credits };
        bump(g, 'drones_zapped', a.total);
        gainParts(g, `${seed}:${g.t.day}:${g.t.jumpNo}:${a.alien}`, big ? 2 : 1, out);
        if (big) {
          bump(g, 'motherships');
          invasionNews(g, 'A Hive mothership was driven off! Its whole swarm was zapped.');
        }
        out.alien = { kind: a.alien, right, left: 0, over: true, won: true, credits };
      } else if (tries >= DRONE_TRIES + (big ? 6 : 0)) {
        g.pending = null;
        bump(g, 'drones_zapped', a.total - left);
        out.alien = { kind: a.alien, right, left, over: true, won: false };
      } else {
        g.pending = { ...a, left, tries };
        out.alien = { kind: a.alien, right, left };
      }
      return;
    }
    case 'rift': {
      const inv = g.invasion;
      if (!inv || !arrived(inv)) return refuse('There is no rift.');
      if (inv.ending === 'victory') return refuse('The Rift has closed for good.');
      const to = int(action.to, -1, RIFT_PLANETS.length - 1);
      if (inv.rift === undefined && t.location !== riftGate(galaxy)) return refuse(`The rift opens at ${galaxy.planets[riftGate(galaxy)].name}.`);
      if (to === -1 && inv.rift === undefined) return refuse('You are not in the Rift.');
      if (to === inv.rift) return refuse('You are already there.');
      const warp = (inv.tech ?? []).includes('warp');
      const fuel = riftHopFuel(to, warp);
      if (t.fuel < fuel) return refuse(`That hop needs ${fuel} fuel.`);
      const extra = warp || (settings.unlimited === true && t.jumpsLeft < 1);
      if (t.jumpsLeft < 1 && !extra) return refuse('No jumps left today.');
      g.t = { ...t, fuel: t.fuel - fuel, jumpsLeft: warp ? t.jumpsLeft : Math.max(0, t.jumpsLeft - 1), jumpNo: t.jumpNo + 1 };
      if (warp) out.alienTech = 'warp';
      if (to === -1) {
        const { rift: _r, ...home } = inv;
        g.invasion = home;
        return;
      }
      const seen = [...new Set([...(inv.riftSeen ?? []), to])].sort((a, b) => a - b);
      g.invasion = { ...inv, rift: to, riftSeen: seen };
      setMax(g, 'rift_planets', seen.length);
      out.rift = { planet: to };
      if (RIFT_PLANETS[to].hive) {
        g.pending = meetAlien('drones', `${seed}:${t.day}:${g.t.jumpNo}:rift`, g.t.cargo);
        out.alien = { kind: 'drones' };
      }
      return;
    }
    case 'alienGoods': {
      const inv = g.invasion;
      if (!inv || !arrived(inv)) return refuse('There are no alien goods yet.');
      const good = int(action.good, 0, ALIEN_GOODS.length - 1);
      const qty = int(action.qty, -ALIEN_HOLD, ALIEN_HOLD);
      const crate = [...(inv.alienCargo ?? ALIEN_GOODS.map(() => 0))];
      if (qty > 0) {
        const here = inv.rift !== undefined ? RIFT_PLANETS[inv.rift] : null;
        const peaceShop = inv.ending === 'peace' && inv.rift === undefined;
        if (here?.sells === undefined && !peaceShop) return refuse('Alien goods are sold at Glim markets in the Rift.');
        if (!inv.translator && !peaceShop) return refuse('You need a Universal translator to trade with the Glim.');
        if (crate.reduce((a, b) => a + b, 0) + qty > ALIEN_HOLD) return refuse(`Your alien crate holds ${ALIEN_HOLD}.`);
        const cost = (peaceShop ? peacePrice(ALIEN_GOODS[good].buy) : riftPrices(inv.rift!, t.jumpNo)[good]) * qty;
        if (cost > t.credits) return refuse('Not enough credits.');
        crate[good] += qty;
        g.t = { ...t, credits: t.credits - cost };
      } else if (qty < 0) {
        if (inv.rift !== undefined) return refuse('Sell alien goods back in the galaxy, where they are rare.');
        if (isOccupied(galaxy, inv, t.location)) return refuse('The Hive holds this planet.');
        if (crate[good] < -qty) return refuse('You don\'t have that many.');
        crate[good] += qty;
        const earned = alienSellPrice(good, galaxy.planets[t.location].tech, !!inv.glim) * -qty;
        g.t = { ...t, credits: t.credits + earned };
        bump(g, 'alien_goods_sold', -qty);
      } else return refuse('That could not be read.');
      g.invasion = { ...inv, alienCargo: crate };
      return;
    }
    case 'glimGift': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].glimHome) return refuse('The Glim Elder lives at Glimmerholm.');
      if (!inv.translator) return refuse('You need a Universal translator to talk to the Glim.');
      if (inv.glim) return refuse('A Glim is already flying with you.');
      const good = int(action.good, 0, ALIEN_GOODS.length - 1);
      const crate = [...(inv.alienCargo ?? ALIEN_GOODS.map(() => 0))];
      if (crate[good] < 1) return refuse('You have none of that to give.');
      crate[good] -= 1;
      const help = (inv.glimHelp ?? 0) + 1;
      let next: Invasion = { ...inv, alienCargo: crate, glimHelp: help };
      if (help >= GLIM_DELIVERIES) {
        next = addNews({ ...next, glim: true }, t.day, 'A Glim called Pibbli has joined your crew! Alien goods now sell for more.');
        setMax(g, 'glim', 1);
        out.glim = true;
      }
      g.invasion = next;
      return;
    }
    case 'translator': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('The translator is sold at the Resistance base.');
      if (inv.translator) return refuse('You have one.');
      if (t.credits < TRANSLATOR_PRICE) return refuse('Not enough credits.');
      g.t = { ...t, credits: t.credits - TRANSLATOR_PRICE };
      g.invasion = { ...inv, translator: true };
      return;
    }
    case 'alienBounty': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('Alien bounties are paid at the Resistance base.');
      const b = ALIEN_BOUNTIES.find((x) => x.id === action.id);
      if (!b || (inv.claimed ?? []).includes(b.id)) return refuse('That bounty could not be found.');
      if (featOf(g, 'drones_zapped') < b.drones) return refuse(`Zap ${b.drones} drones first.`);
      g.t = { ...t, credits: t.credits + b.reward };
      g.invasion = { ...inv, claimed: [...(inv.claimed ?? []), b.id] };
      return;
    }
    case 'convoy': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('Convoy jobs are at the Resistance base.');
      if (inv.convoy) return refuse('You are already escorting a convoy.');
      const choices = galaxy.planets.filter((p) => p.id !== riftGate(galaxy) && !isOccupied(galaxy, inv, p.id));
      const to = choices[Math.floor(seededRandom(`trader-convoy-to:${seed}:${t.day}:${t.jumpNo}`)() * choices.length)].id;
      g.invasion = addNews({ ...inv, convoy: { ships: convoySize(seed, t.day), to } }, t.day, `A refugee convoy is following you to ${galaxy.planets[to].name}. Keep them safe!`);
      return;
    }
    case 'alienBuild': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('Alien tech is built at the Resistance base.');
      const i = ALIEN_PARTS.findIndex((p) => p.builds === action.tech);
      if (i < 0) return refuse('That could not be read.');
      const id = ALIEN_PARTS[i].builds;
      if ((inv.tech ?? []).includes(id)) return refuse(`You already have the ${ALIEN_TECH[id].name}.`);
      const parts = ALIEN_PARTS.map((_, k) => inv.parts?.[k] ?? 0);
      if (parts[i] < PARTS_TO_BUILD) return refuse(`You need ${PARTS_TO_BUILD} ${ALIEN_PARTS[i].name}s.`);
      parts[i] -= PARTS_TO_BUILD;
      const tech = TECH_ORDER.filter((x) => x === id || (inv.tech ?? []).includes(x));
      g.invasion = addNews({ ...inv, parts, tech }, t.day, `The Resistance engineers fitted your ship with a ${ALIEN_TECH[id].name}!`);
      setMax(g, 'alien_tech', tech.length);
      out.built = id;
      return;
    }
    case 'sonic': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('The Sonic cannon is sold at the Resistance base.');
      if (inv.sonic) return refuse('You have one.');
      if (t.credits < SONIC_PRICE) return refuse('Not enough credits.');
      g.t = { ...t, credits: t.credits - SONIC_PRICE };
      g.invasion = { ...inv, sonic: true };
      return;
    }
    case 'capture': {
      const inv = g.invasion;
      if (!inv || inv.rift === undefined || !RIFT_PLANETS[inv.rift].base) return refuse('The captured ship is in the Resistance base\'s dock.');
      if (t.ship === ALIEN_SHIP || (t.hangar ?? []).some((h) => h.ship === ALIEN_SHIP)) return refuse('You already have the alien ship.');
      if ((t.hangar ?? []).length >= HANGAR_MAX) return refuse('Your Hangar is full. Sell a ship from it first.');
      const parts = ALIEN_PARTS.map((_, k) => inv.parts?.[k] ?? 0);
      if (parts.some((n) => n < 1)) return refuse('Rebuilding it takes one of each alien part.');
      if (t.credits < CAPTURE_PRICE) return refuse('Not enough credits.');
      const rule = SHIPS[ALIEN_SHIP];
      g.t = { ...t, credits: t.credits - CAPTURE_PRICE, hangar: [...(t.hangar ?? []), { ship: ALIEN_SHIP, weapons: [], shields: [], pods: 0, hull: rule.hull, fuel: rule.fuelTank }] };
      g.invasion = addNews({ ...inv, parts: parts.map((n) => n - 1) }, t.day, `The Resistance rebuilt a captured Hive ship for you: the ${rule.name}! It waits in your Hangar.`);
      setMax(g, 'alien_ship', 1);
      noteFleet(g);
      out.captured = true;
      return;
    }
    case 'queen': {
      const inv = g.invasion;
      if (!inv || inv.rift !== HOMEWORLD_GATE) return refuse('The Hive homeworld lies beyond The Far Gate, at the far end of the Rift.');
      if (inv.queen) return refuse('The Hive Queen is already beaten.');
      if ((inv.tech ?? []).length < TECH_ORDER.length) return refuse('A huge shield covers the homeworld. Only all three pieces of alien tech can get you through.');
      g.pending = { kind: 'alien', alien: 'queen', phase: 0, left: QUEEN_PHASES[0].hits, tries: 0 };
      out.alien = { kind: 'queen', phase: 0 };
      return;
    }
    case 'ending': {
      const inv = g.invasion;
      if (!inv?.queen) return refuse('Beat the Hive Queen first.');
      const pick = action.pick;
      if (pick !== 'peace' && pick !== 'victory') return refuse('That could not be read.');
      if (inv.ending === pick) return refuse(`You already chose ${ENDINGS[pick].name}.`);
      const { rift: _r, ...rest } = inv;
      const next: Invasion = pick === 'victory' ? rest : inv;
      g.invasion = addNews({ ...next, ending: pick }, t.day, pick === 'peace' ? 'Peace! The Hive lays down its drones and opens alien shops on every planet.' : 'Victory! The Rift is closed for good, and the whole galaxy holds a parade.');
      setMax(g, pick, 1);
      out.ending = pick;
      return;
    }
    case 'defend': {
      const raid = g.invasion?.raid;
      if (!raid || raid.day !== t.day) return refuse('No aliens are raiding your Forge system.');
      const { raid: _r, ...inv } = g.invasion!;
      g.invasion = inv;
      const left = RAID_DRONES - raid.defended;
      g.pending = { kind: 'alien', alien: 'raid', left, total: left, tries: 0 };
      out.alien = { kind: 'raid' };
      return;
    }
    case 'grid': {
      const inv = g.invasion;
      if (!inv || !(inv.freed ?? []).includes(t.location)) return refuse('A defence grid goes on a planet you have freed.');
      if ((inv.grids ?? []).includes(t.location)) return refuse('This planet already has your defence grid.');
      if (t.credits < GRID_PRICE) return refuse(`A defence grid costs ${GRID_PRICE.toLocaleString('en-NZ')} credits.`);
      g.t = { ...t, credits: t.credits - GRID_PRICE };
      g.invasion = addNews({ ...inv, grids: [...(inv.grids ?? []), t.location] }, t.day, `Your defence grid now guards ${galaxy.planets[t.location].name}. The Hive can't take it back.`);
      setMax(g, 'grids', g.invasion.grids!.length);
      return;
    }
    case 'probe': {
      const probe = g.invasion?.probe;
      if (!probe) return refuse('No probe is following you.');
      const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
      if (right) {
        const { probe: _gone, ...inv } = g.invasion!;
        g.invasion = inv;
        bump(g, 'probes_destroyed');
      }
      out.probe = { zapped: right };
      return;
    }
    case 'wormhole': {
      // Through this week's wormhole (A.5): a jump, but no fuel, and nothing is met on the way.
      const twin = wormholeTwin(galaxy, t.day, t.location);
      if (twin === null) return refuse('There is no wormhole here.');
      const extra = settings.unlimited === true && t.jumpsLeft < 1;
      const moved = must(travel(galaxy, { ...t, fuel: 999, jumpsLeft: extra ? 1 : t.jumpsLeft }, twin, pushes));
      g.t = { ...moved, fuel: t.fuel };
      g.stats.jumps += 1;
      bump(g, 'wormholes');
      surveyJump(g, out);
      noteNebula(galaxy, g, seed, out);
      return;
    }
    case 'coveTrade': {
      if (t.location !== covePlanet(galaxy) || !coveOpen(g)) return refuse('There is no cove here.');
      const plan = action.plan;
      if (!Array.isArray(plan) || plan.length !== GOODS.length) return refuse('That trade could not be read.');
      plan.forEach((q) => int(q, -500, 500));
      const bought = g.cove?.day === t.day ? g.cove.bought : GOODS.map(() => 0);
      const done = runPlan({ ...t, market: coveMarket(galaxy, t.day, bought) }, plan);
      if (!done.ok) return refuse(done.reason);
      g.t = { ...done.out.state, market: t.market };
      g.cove = { day: t.day, bought: bought.map((b, i) => b + Math.max(0, plan[i])) };
      bump(g, 'cove_trades');
      out.trade = { spent: done.out.spent, earned: done.out.earned, sharp: false };
      return;
    }
    case 'wreck': {
      if (g.pending?.kind !== 'wreck') return refuse('There is no wreck.');
      const searched = g.pending.searched;
      if (action.leave === true) {
        g.pending = null;
        return;
      }
      const room = int(action.room, 0, WRECK_ROOMS.length - 1);
      if (searched.includes(room)) return refuse('You have searched that room.');
      const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
      const { loot, robot } = wreckRoom(`${seed}:${t.day}:${t.jumpNo}`, room);
      const done = [...searched, room];
      const over = done.length >= WRECK_PICKS;
      g.pending = over ? null : { kind: 'wreck', searched: done };
      bump(g, 'wrecks_searched');
      if (g.invasion && DECODE_STEPS[g.invasion.step]?.key === 'wreck') decodeStep(g, out);
      const found: NonNullable<Outcome['wreck']> = { room, right, robot, loot: right ? loot : null, over };
      if (!right) {
        if (robot) g.t = { ...g.t, hull: Math.max(1, g.t.hull - ROBOT_ZAP) };
      } else if (loot.kind === 'goods') {
        const qty = Math.min(loot.qty, freeHolds(g.t));
        if (qty > 0) {
          const next: Trader = { ...g.t, cargo: [...g.t.cargo] };
          setCargo(next, loot.good, next.cargo[loot.good] + qty);
          g.t = next;
          found.loot = { ...loot, qty };
        } else found.loot = { kind: 'credits', amount: 100 };
        if (qty <= 0) g.t = { ...g.t, credits: g.t.credits + 100 };
      } else if (loot.kind === 'credits') g.t = { ...g.t, credits: g.t.credits + loot.amount };
      else if (loot.kind === 'fuel') g.t = { ...g.t, fuel: Math.max(g.t.fuel, tankOf(g.t)) };
      else if (loot.kind === 'pet') {
        const pet = junkPet(`${seed}:${t.jumpNo}:${room}:wreck`, g.pets ?? [], true);
        if (givePet(g, pet)) found.pet = pet!;
        else found.loot = { kind: 'relic' };
      }
      if (found.loot?.kind === 'relic') {
        const relic = giveRelic(g, pickRelic(`${seed}:${t.jumpNo}:${room}`, g.relics ?? []));
        if (relic) found.relic = relic;
        else {
          found.loot = { kind: 'credits', amount: 300 };
          g.t = { ...g.t, credits: g.t.credits + 300 };
        }
      }
      out.wreck = found;
      return;
    }
    case 'mine': {
      if (action.start === true) {
        if (g.pending) return refuse('Finish what is happening first.');
        if (!canMine(galaxy, t.location)) return refuse('There is nothing to mine here.');
        const today = g.mined?.day === t.day ? g.mined.planets : [];
        if (today.includes(t.location)) return refuse('This mine is done for today. Come back tomorrow!');
        g.mined = { day: t.day, planets: [...today, t.location] };
        g.pending = { kind: 'mine', depth: 0 };
        out.mine = { depth: 0, over: false };
        return;
      }
      if (g.pending?.kind !== 'mine') return refuse('You are not mining.');
      const depth = g.pending.depth;
      if (action.stop === true) {
        g.pending = null;
        out.mine = { depth, over: true };
        return;
      }
      const right = settings.maths ? takeAsk(g, action.ask, settings, mark, out.answers)?.right === true : true;
      if (!right) {
        g.pending = null;
        out.mine = { depth, right, over: true };
        return;
      }
      const deeper = depth + 1;
      bump(g, 'mined');
      const res: NonNullable<Outcome['mine']> = { depth: deeper, right, over: deeper >= MINE_DEPTH };
      if (deeper <= 2) {
        const ore = Math.min(ORE_PER_DRILL, freeHolds(g.t));
        const next: Trader = { ...g.t, cargo: [...g.t.cargo] };
        if (ore > 0) setCargo(next, ORE, next.cargo[ORE] + ore);
        else next.credits += CRYSTAL_CREDITS / 3;
        g.t = next;
        res.ore = ore;
      } else if (deeper < MINE_DEPTH) {
        g.t = { ...g.t, credits: g.t.credits + CRYSTAL_CREDITS * (deeper - 2) };
        res.credits = CRYSTAL_CREDITS * (deeper - 2);
      } else {
        const relic = giveRelic(g, (g.relics ?? []).includes('star-diamond') ? null : 'star-diamond');
        if (relic) res.relic = relic;
        else {
          g.t = { ...g.t, credits: g.t.credits + 1000 };
          res.credits = 1000;
        }
      }
      g.pending = res.over ? null : { kind: 'mine', depth: deeper };
      out.mine = res;
      return;
    }
    case 'cloak': {
      const p = g.pending;
      if (!(t.specials ?? []).includes('cloak')) return refuse('You have no Cloaking device.');
      if (t.cloakDay === t.day) return refuse('The Cloaking device is charging. It works again tomorrow.');
      if (!(p?.kind === 'patrol' || (p?.kind === 'fight' && p.fight.round === 0 && !p.fight.gentle && p.quest === undefined && !p.fight.boss))) return refuse('There is nothing to hide from.');
      g.pending = null;
      g.t = { ...t, cloakDay: t.day };
      bump(g, 'cloaks');
      return;
    }
    case 'gift': {
      if (g.giftOut?.day === t.day) return refuse('You have sent a gift today. Send another tomorrow!');
      if (!isPlayerId(action.to)) return refuse('That classmate could not be found.');
      const good = int(action.good, 0, GOODS.length - 1);
      const qty = int(action.qty, 1, GIFT_MAX);
      if (t.cargo[good] < qty) return refuse(`You don't have ${qty} ${GOODS[good]} in your hold.`);
      if (isBanned(galaxy.planets[t.location], good)) return refuse(`${GOODS[good]} are banned here, so they can't be sent from this planet.`);
      const next: Trader = { ...t, cargo: [...t.cargo] };
      setCargo(next, good, t.cargo[good] - qty);
      g.t = next;
      g.giftOut = { to: action.to, good, qty, day: t.day };
      bump(g, 'gifts_sent');
      out.gift = { good, qty };
      return;
    }
    case 'openGift': {
      const id = int(action.id, 1, Number.MAX_SAFE_INTEGER);
      if ((g.giftsOpened ?? []).includes(id)) return refuse('That gift is already open.');
      const good = int(action.good, 0, GOODS.length - 1);
      const qty = int(action.qty, 1, GIFT_MAX);
      if (freeHolds(t) < qty) return refuse(`Make room for ${qty} in your hold first. The gift will wait.`);
      const next: Trader = { ...t, cargo: [...t.cargo] };
      setCargo(next, good, t.cargo[good] + qty);
      g.t = next;
      g.giftsOpened = [...(g.giftsOpened ?? []), id].slice(-GIFTS_KEPT);
      bump(g, 'gifts_opened');
      out.opened = { good, qty };
      return;
    }
    case 'sellPearl': {
      if (!t.pearls) return refuse('You have no Kraken pearls.');
      const next: Trader = { ...t, pearls: t.pearls - 1, credits: t.credits + KRAKEN_PEARL };
      if (!next.pearls) delete next.pearls;
      g.t = next;
      return;
    }
    case 'buyWeapon':
      g.t = must(buyWeapon(galaxy, t, int(action.index, 0, WEAPONS.length - 1)));
      return;
    case 'buyShield':
      g.t = must(buyShield(galaxy, t, int(action.index, 0, SHIELDS.length - 1)));
      return;
    case 'buyPod':
      g.t = must(buyPod(galaxy, t));
      return;
    case 'buyTank':
      g.t = must(buyTank(galaxy, t));
      return;
    case 'buySpecial':
      g.t = must(buySpecial(galaxy, t, String(action.id)));
      return;
    case 'borrow':
      if (!settings.loans) refuse('The bank is closed.');
      g.t = must(borrow(t, int(action.amount, 1, 500)));
      return;
    case 'repay':
      g.t = must(repay(t, int(action.amount, 1, 100_000)));
      return;
    case 'moon':
      g.t = must(buyMoon(galaxy, t));
      return;
    case 'forge': {
      if (!settings.forge) refuse('The Star Forge is not open yet.');
      const problem = designProblem(action.design);
      if (problem) refuse(problem);
      if (usesAlienPack(action.design) && !arrived(g.invasion)) refuse('The Alien Forge pack opens once the aliens have arrived.');
      if (settings.forgeTyping === false && typedNames(action.design).some((n) => !typedNames(g.system ?? emptyDesign()).includes(n))) refuse('Pick names from the lists for now.');
      const cost = forgeCost(g.system ?? emptyDesign(), action.design, t.moon);
      if (cost.total > t.credits) refuse(`You need ${(cost.total - t.credits).toLocaleString('en-NZ')} more credits.`);
      g.t = { ...t, credits: t.credits - cost.total };
      // The Golden Comet is the server's to give (all fifteen quests): kept if it was there, never taken from the browser.
      const system = structuredClone(action.design);
      delete system.golden;
      delete system.rainbow;
      g.system = { ...system, ...(g.system?.golden ? { golden: true as const } : {}), ...(g.system?.rainbow ? { rainbow: true as const } : {}) };
      out.forge = { total: cost.total, worth: cost.worth };
      if (g.system.whales?.built) setMax(g, 'whales', 1);
      setMax(g, 'silly', sillyBuilt(g.system));
      setMax(g, 'alien_forge', alienBuilt(g.system));
      return;
    }
    case 'captain':
      if (!isCaptain(action.id)) refuse('That captain could not be found.');
      g.captain = action.id;
      return;
    case 'quest-take': {
      const q = g.quests ?? emptyQuests();
      if (q.open) refuse(jobIndex(q.open) !== null ? 'Finish or drop the job you have first.' : 'Finish or drop the quest you have first.');
      const ji = jobIndex(action.id);
      if (ji !== null) {
        // A daily job (Q.6): one of today's, not done yet, once all five quests are done this season.
        const jobs = q.jobs;
        if (!allQuestsDone(q) || !jobs || jobs.day !== t.day || !jobs.list[ji]) return refuse('That job could not be found.');
        if (jobs.done.includes(ji)) refuse('That job is done.');
        g.quests = { ...clearOpen(q), open: action.id };
        return;
      }
      const next = nextQuest(q, t.day, settings.allQuests ? action.id : undefined);
      if (!next && settings.allQuests) return refuse('That quest is already finished.');
      if (!next) return refuse(q.finished.length ? 'The next quest opens tomorrow.' : 'There is no quest to take.');
      if (next.id !== action.id) refuse('That quest is not open yet.');
      const taken: QuestState = { ...clearOpen(q), open: next.id };
      if (hasSmallOrder(next) && isSmallShip(t)) taken.small = true;
      if (next.steps.some((s) => s.kind === 'load')) Object.assign(taken, { crates: burrowCrates(t, seededRandom(`trader-burrow:${seed}:${t.day}:${t.jumpNo}`)), moved: 0, carried: 0 });
      if (next.steps.some((s) => s.kind === 'profit')) taken.profit = 0;
      if (next.steps.some((s) => s.kind === 'junk')) taken.parts = 0;
      if (next.steps.some((s) => s.kind === 'explore')) {
        // Doctor Ziggy: planets never landed on count. With fewer than ZIGGY_NEW of those left, any planet new to the survey counts.
        taken.explored = [];
        const seen = new Set([...(g.visited ?? []), t.location]);
        if (galaxy.planets.filter((p) => !seen.has(p.id)).length < ZIGGY_NEW) taken.anyNew = true;
      }
      g.quests = taken;
      return;
    }
    case 'quest-pickup':
    case 'quest-deliver': {
      const q = g.quests;
      const index = int(action.step, 0, 20);
      const open = openQuestOf(galaxy, q);
      if (!q || !open) return refuse('Take a quest first.');
      const quest = open.quest;
      const step = quest.steps[index] ?? refuse('That step could not be found.');
      const delivering = step.kind === 'buy-deliver' || step.kind === 'deliver';
      if (delivering !== (action.type === 'quest-deliver')) refuse('That step could not be done that way.');
      if (step.kind === 'pirate') refuse('Chase off the pirate ship first.');
      if (step.kind === 'profit') refuse('Make the profit by trading.');
      if (step.kind === 'explore') refuse('Land on new planets to fill the atlas.');
      if (step.kind === 'junk') refuse('Fly the junk run first.');
      const problem = stepProblem(galaxy, t, q, index);
      if (problem) refuse(problem);
      const next = { ...t, cargo: [...t.cargo] };
      if (step.kind === 'load') {
        // Ma Burrow's crates: load a hold-full at the old home, unload them all at the new one.
        const crates = q.crates ?? 0;
        const carried = q.carried ?? 0;
        if (t.location === open.planets[step.unloadAt ?? index]) {
          const moved = (q.moved ?? 0) + carried;
          next.questCargo = Math.max(0, (t.questCargo ?? 0) - carried);
          g.quests = { ...q, moved, carried: 0, ...(moved >= crates ? { done: [...q.done, index].sort((a, b) => a - b) } : {}) };
          out.crates = { unloaded: carried };
        } else {
          const load = Math.min(freeHolds(t), crates - (q.moved ?? 0) - carried);
          next.questCargo = (t.questCargo ?? 0) + load;
          g.quests = { ...q, carried: carried + load };
          out.crates = { loaded: load };
        }
        if (!next.questCargo) delete next.questCargo;
        g.t = next;
        return;
      }
      if (step.kind === 'pickup') next.questCargo = (t.questCargo ?? 0) + (step.holds ?? 1);
      if (step.kind === 'buy-deliver') setCargo(next, step.good ?? 0, t.cargo[step.good ?? 0] - stepQty(step, q.small));
      const done = [...q.done, index].sort((a, b) => a - b);
      if (step.kind === 'deliver' && open.job !== undefined && q.jobs) {
        // A daily job's delivery: the crates go and the pay comes. No hub points, keepsake or trophy (rule 11).
        next.questCargo = 0;
        next.credits += quest.reward;
        g.quests = { ...q, open: null, done: [], jobs: { ...q.jobs, done: [...q.jobs.done, open.job] } };
        out.job = { done: open.job, reward: quest.reward };
      } else if (step.kind === 'deliver') {
        // The last step: the quest cargo is handed over and the reward paid.
        const reward = questReward(quest, q.small);
        next.questCargo = 0;
        next.credits += reward;
        g.quests = { ...clearOpen(q), finished: [...q.finished, quest.id], lastDay: t.day };
        // All fifteen quests: the Golden Comet joins the pupil's Star Forge system, built (plan section 5).
        if (FIFTEEN.every((id) => g.quests!.finished.includes(id)) && !g.system?.golden) {
          g.system = { ...(g.system ?? emptyDesign()), golden: true };
          out.golden = true;
        }
        // All twenty: the Rainbow Ring (docs/plans/trader-quests-4/PLAN.md, section 5).
        if (QUESTS.every((c) => g.quests!.finished.includes(c.id)) && !g.system?.rainbow) {
          g.system = { ...(g.system ?? emptyDesign()), rainbow: true };
          out.rainbow = true;
        }
        out.quest = { finished: quest.id, reward, points: QUEST_POINTS };
      } else g.quests = { ...q, done, ...(step.fullTank ? { fuelAtStart: t.fuel } : {}), ...(step.float ? { float: t.location } : {}) };
      if (!next.questCargo) delete next.questCargo;
      g.t = next;
      return;
    }
    case 'quest-fight': {
      // Fight a quest pirate again where one waits (after a loss or getting away). Winning is what ticks the step.
      const index = int(action.step, 0, 20);
      const quest = openQuestOf(galaxy, g.quests)?.quest;
      if (!quest) return refuse('Take a quest first.');
      const kind = quest.steps[index]?.kind;
      if (kind !== 'pirate' && kind !== 'junk') refuse('There is no pirate ship to fight.');
      const problem = stepProblem(galaxy, t, g.quests, index);
      if (problem) refuse(problem);
      if (kind === 'junk') {
        // Nibs's Junk Belt, flown from the Quests screen (the pupil was already here when the quest was taken).
        g.pending = { kind: 'junk', quest: index };
        return;
      }
      startQuestFight(g, quest, index, seed);
      return;
    }
    case 'quest-drop': {
      const q = g.quests;
      if (!q?.open) return refuse('There is no quest to drop.');
      g.quests = clearOpen(q);
      const next = { ...t };
      delete next.questCargo;
      g.t = next;
      return;
    }
    case 'jump': {
      const worthBefore = netWorth(galaxy, t);
      // On an unlimited day a jump with none left goes through and the count stays at 0. (Star Trader gives no hub points.)
      const extra = settings.unlimited === true && t.jumpsLeft < 1;
      const dest = int(action.dest, 0, galaxy.planets.length - 1);
      if (SHIPS[t.ship].alien && GOVERNMENTS[galaxy.planets[dest].government].name === 'Star navy') return refuse('Star navy planets won\'t let an alien ship land. Swap ships in your Hangar first.');
      g.t = must(travel(galaxy, extra ? { ...t, jumpsLeft: 1 } : t, dest, pushes));
      g.stats.jumps += 1;
      escortJump(galaxy, g, t.location, out);
      surveyJump(g, out);
      noteNebula(galaxy, g, seed, out);
      noteInvasion(galaxy, g, out);
      // Nibs's Junk Belt: a junk run on arrival, instead of what the jump might have met.
      const belt = questStepHere(galaxy, g.t, g.quests, 'junk');
      if (belt !== null) {
        g.pending = { kind: 'junk', quest: belt };
        out.encounter = { kind: 'junk' };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // Commander Vex's pirates wait at their planets: a fight on arrival, instead of what the jump might have met.
      const pirate = questFightHere(galaxy, g.t, g.quests);
      const pirateQuest = openQuestOf(galaxy, g.quests)?.quest;
      if (pirate !== null && pirateQuest) {
        const fight = startQuestFight(g, pirateQuest, pirate, seed);
        out.encounter = { kind: 'pirates', tier: fight.tier };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // Queen Cutlass (A.4) waits at her haven once Vega's quest is done, from rank 6, until she is beaten.
      if (cutlassReady(galaxy, g) && g.t.location === cutlassPlanet(galaxy)) {
        const f = startFight(g.t, 2, `${seed}:${g.t.jumpNo}:${g.t.day}:cutlass`);
        const fight: Fight = { ...f, boss: 'cutlass', gentle: true };
        fight.pirateHull = pirateMaxHull(fight);
        g.pending = { kind: 'fight', tier: 2, fight };
        out.encounter = { kind: 'pirates', tier: 2 };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // The Space Kraken (A.4) in the far corners, from rank 5.
      if (rankOf(g) >= KRAKEN_RANK && krakenMeet(galaxy, seed, g.t.location, g.t.day, g.t.jumpNo)) {
        g.pending = { kind: 'kraken', left: KRAKEN_TENTACLES, tries: 0 };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // The Alien Invasion (B.2), after Arrival day: a Watcher probe left too long calls a mothership; else now and then an alien.
      if (arrived(g.invasion) && !invasionOver(g.invasion)) {
        const inv = g.invasion!;
        if (inv.probe) {
          const jumps = inv.probe.jumps - 1;
          if (jumps <= 0) {
            const { probe: _p, ...rest } = inv;
            g.invasion = rest;
            g.pending = meetAlien('mothership', `${seed}:${g.t.jumpNo}`, g.t.cargo);
            out.alien = { kind: 'mothership' };
            if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
            return;
          }
          g.invasion = { ...inv, probe: { jumps } };
        }
        // A refugee convoy reaching its planet (B.4): drones attack it as it lands.
        const convoy = g.invasion!.convoy;
        if (convoy && convoy.to === g.t.location) {
          const { convoy: _c, ...rest } = g.invasion!;
          g.invasion = rest;
          g.pending = { kind: 'alien', alien: 'convoy', left: convoy.ships * CONVOY_DRONES_EACH, total: convoy.ships * CONVOY_DRONES_EACH, ships: convoy.ships, tries: 0 };
          out.alien = { kind: 'convoy' };
          return;
        }
        // An occupied planet (B.3): its market is shut and the swarm guarding a shield panel attacks. Near the front, war prices.
        g.t = { ...g.t, market: warMarket(galaxy, g.invasion, g.t.location, g.t.market) };
        if (isOccupied(galaxy, g.invasion, g.t.location)) {
          g.pending = { kind: 'alien', alien: 'hive', planet: g.t.location, left: HIVE_DRONES, total: HIVE_DRONES, tries: 0 };
          out.alien = { kind: 'hive' };
          return;
        }
        const met = alienMeet(seed, g.t.day, g.t.jumpNo, !!g.invasion!.probe);
        if (met === 'probe') {
          g.invasion = { ...g.invasion!, probe: { jumps: PROBE_JUMPS } };
          out.alien = { kind: 'probe' };
        } else if (met) {
          const p = meetAlien(met, `${seed}:${g.t.day}:${g.t.jumpNo}`, g.t.cargo);
          if (p) {
            g.pending = p;
            out.alien = { kind: met };
            if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
            return;
          }
        }
      }
      // A planet under siege (A.7): pirates blockade it, so landing there means a fight, until this captain breaks it.
      const siege = siegeOf(galaxy, g.t.day);
      if (siege.on && siege.planet === g.t.location && !(g.siege?.week === siege.week && g.siege.broken)) {
        g.pending = { kind: 'fight', tier: 1, fight: eventFight(galaxy, g.t.day, { ...startFight(g.t, 1, `${seed}:${g.t.jumpNo}:siege`), siege: siege.week }) };
        out.encounter = { kind: 'pirates', tier: 1 };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // A derelict wreck (A.6), from rank 3, more often in a nebula.
      if (rankOf(g) >= WRECK_RANK && wreckMeet(seed, g.t.day, g.t.jumpNo, nebulaOf(galaxy, g.t.location) !== null)) {
        g.pending = { kind: 'wreck', searched: [] };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      // A wanted pirate from the bounty board, near where they were last seen (F.6).
      const wanted = wantedMeet(galaxy, seed, g.t.day, g.t.location, g.t.jumpNo, g.bounties);
      if (wanted) {
        g.pending = { kind: 'fight', tier: wanted.tier, fight: eventFight(galaxy, g.t.day, { ...startFight(g.t, wanted.tier, `${seed}:${g.t.jumpNo}:wanted`), wanted: wanted.id }) };
        out.encounter = { kind: 'pirates', tier: wanted.tier };
        if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
        return;
      }
      const e = encounterFor(galaxy, g.t, seed);
      out.encounter = e;
      if (e.kind === 'junk') g.pending = { kind: 'junk' };
      else if (e.kind === 'customs' && GOVERNMENTS[galaxy.planets[g.t.location].government].name === 'Star navy' && rankOf(g) >= A3_RANK && e.banned.some((good) => g.t.cargo[good] > 0)) {
        // A Star navy patrol (A.3): the pupil chooses to run for it or pay the fine.
        g.pending = { kind: 'patrol', banned: e.banned };
      } else if (e.kind === 'customs') {
        const res = settleCustoms(g.t, e.banned);
        g.t = res.state;
        out.customs = { taken: res.taken, fine: res.fine };
      } else if (e.kind === 'pirates' && galaxyEvent(galaxy, g.t.day).id === 'holiday') {
        // A Pirate holiday (A.7): ordinary pirates stay at home.
        out.encounter = { kind: 'none' };
      } else if (e.kind === 'pirates') {
        const style = rarePirate(galaxy, g, e.tier, seed);
        const tier = style === 'armada' ? 1 : e.tier;
        g.pending = { kind: 'fight', tier, fight: eventFight(galaxy, g.t.day, startFight(g.t, tier, `${seed}:${g.t.jumpNo}`, undefined, style ?? undefined)) };
      }
      else if (e.kind === 'trader') g.pending = { kind: 'deal', offer: e };
      if (netWorth(galaxy, g.t) > worthBefore) g.stats.profitableJumps += 1;
      return;
    }
    default:
      refuse('That could not be read.');
  }
}

/**
 * Queen Coralia's float on a jump from `from`: it comes along on a jump of FLOAT_JUMP or less from where it is, and stays
 * put otherwise (it joins again when you land there). Arriving at the parade planet with it ticks the escort step.
 */
function escortJump(galaxy: Galaxy, g: Game, from: number, out: Outcome): void {
  const q = g.quests;
  const open = openQuestOf(galaxy, q);
  if (!q || !open || q.float === undefined) return;
  const ei = open.quest.steps.findIndex((s) => s.kind === 'escort');
  if (ei < 0 || q.done.includes(ei)) return;
  let float = q.float;
  if (float === from) {
    const ok = distance(galaxy.planets[from], galaxy.planets[g.t.location]) <= FLOAT_JUMP;
    out.float = ok ? 'moved' : 'left';
    if (ok) float = g.t.location;
  }
  const arrived = float === open.planets[ei] && g.t.location === float;
  g.quests = { ...q, float, ...(arrived ? { done: [...q.done, ei].sort((a, b) => a - b) } : {}) };
}

/** Doctor Ziggy's survey and the visited list on a jump: a planet never landed on goes in the atlas (quests 16-20, rule 4). */
function surveyJump(g: Game, out: Outcome): void {
  const at = g.t.location;
  const visited = g.visited ?? [];
  const before = visited.includes(at);
  if (!before) g.visited = [...visited, at];
  const q = g.quests;
  const quest = q?.open ? questById(q.open) : undefined;
  const ei = quest ? quest.steps.findIndex((s) => s.kind === 'explore') : -1;
  if (!q || !quest || ei < 0 || q.done.includes(ei)) return;
  const explored = q.explored ?? [];
  if (explored.includes(at) || (before && !q.anyNew)) return;
  const found = [...explored, at];
  out.explored = at;
  const full = found.length >= (quest.steps[ei].target ?? ZIGGY_NEW);
  g.quests = { ...q, explored: found, ...(full ? { done: [...q.done, ei].sort((a, b) => a - b) } : {}) };
}

/** Nibs's Junk Belt: a junk run for quest step `step` is over, flown or with Bolt. It ticks and fills the parts bin. */
/** From this rank (index 3, Lieutenant) the A.3 pirates and Star navy patrols turn up. */
export const A3_RANK = 3;
/** A right answer when running from a patrol adds this to the chance of getting away. */
export const PATROL_RIGHT_BONUS = 30;

/**
 * A rare pirate (A.3) instead of an ordinary one, for captains of rank A3_RANK or more: at a Pirate haven 1 jump in 8
 * meets an armada; elsewhere 1 in 8 meets a minefield layer (tier 1+) or a phantom (tier 2). Null: an ordinary pirate.
 */
export function rarePirate(galaxy: Galaxy, g: Game, tier: number, seed: string): 'mines' | 'phantom' | 'armada' | null {
  if (rankOf(g) < A3_RANK) return null;
  const roll = Math.floor(seededRandom(`trader-rare:${seed}:${g.t.jumpNo}:${g.t.day}`)() * 8);
  if (roll !== 0) return null;
  if (GOVERNMENTS[galaxy.planets[g.t.location].government].name === 'Pirate haven') return 'armada';
  return tier >= 2 ? 'phantom' : tier === 1 ? 'mines' : null;
}

/** The Pirate cove's password (A.5): learned by catching any wanted pirate or beating a mine-layer. */
export const coveOpen = (g: Game): boolean => featOf(g, 'wanted') > 0 || featOf(g, 'minefields') > 0;

/** After landing (A.5): count nebula planets found, and now and then find a pet drifting in the nebula. */
function noteNebula(galaxy: Galaxy, g: Game, seed: string, out: Outcome): void {
  if (!nebulaOf(galaxy, g.t.location)) return;
  const inFog = nebulaPlanets(galaxy);
  setMax(g, 'nebula_planets', (g.visited ?? []).filter((p) => inFog.includes(p)).length);
  if (!nebulaFind(seed, g.t.day, g.t.jumpNo)) return;
  // A nebula jar the first time (A.6), then a pet or a relic.
  const relicFirst = !(g.relics ?? []).includes('nebula-jar');
  const pet = relicFirst ? null : junkPet(`${seed}:${g.t.jumpNo}:nebula`, g.pets ?? [], true);
  if (givePet(g, pet)) out.pet = pet!;
  else {
    const relic = giveRelic(g, relicFirst ? 'nebula-jar' : pickRelic(`${seed}:${g.t.jumpNo}:nebula`, g.relics ?? []));
    if (relic) out.relic = relic;
  }
}

/** Queen Cutlass is out there (A.4): Vega's quest done, rank 6 or more, not beaten yet. */
export const cutlassReady = (galaxy: Galaxy, g: Game): boolean => (g.quests?.finished ?? []).includes('vega') && rankOf(g) >= CUTLASS_RANK && featOf(g, 'cutlass') < 1 && galaxy.planets.length > 0;

/** This week's solar flare (A.7): shields start 20% stronger (the lasers are weakened in fightPower). */
function eventFight(galaxy: Galaxy, day: number, fight: Fight): Fight {
  if (galaxyEvent(galaxy, day).id !== 'flare') return fight;
  return { ...fight, flare: true, shield: Math.round((fight.shield * FLARE_SHIELD_PCT) / 100) };
}

/** Gives a relic (once), and counts it (A.6). */
function giveRelic(g: Game, relic: RelicId | null): RelicId | null {
  if (!relic || (g.relics ?? []).includes(relic)) return null;
  g.relics = [...(g.relics ?? []), relic];
  setMax(g, 'relics', g.relics.length);
  return relic;
}

/** The moves allowed while something is happening (A.3 to A.6). */
function pendingAllows(p: Pending, a: Action): boolean {
  if (a.type === 'cloak') return p.kind === 'fight' || p.kind === 'patrol';
  return (p.kind === 'patrol' && a.type === 'patrol') || (p.kind === 'kraken' && a.type === 'kraken') || (p.kind === 'alien' && a.type === 'alien') || (p.kind === 'wreck' && a.type === 'wreck') || (p.kind === 'mine' && a.type === 'mine' && a.start !== true);
}

/** Gives a pet (once), and counts it. */
function givePet(g: Game, pet: PetId | null): boolean {
  if (!pet || (g.pets ?? []).includes(pet)) return false;
  g.pets = [...(g.pets ?? []), pet];
  if (!g.pet) g.pet = pet;
  setMax(g, 'pets', g.pets.length);
  return true;
}

/**
 * After any move: the captain's rank (A.2). A rank first reached is saved in the `rank` feat (1 Cadet ... 10), and every
 * second rank gives a pet.
 */
/** After a landing (B.1): the signal once the invasion is open, and a Decode fragment where one is waiting. */
function noteInvasion(galaxy: Galaxy, g: Game, out: Outcome): void {
  if (!g.invasion) {
    if (!invasionReady(g)) return;
    g.invasion = addNews({ step: 0 }, g.t.day, `${shipOf(g)} picks up a crackly signal from beyond the stars. ${SCIENTIST.name} wants to decode it.`);
    setMax(g, 'signal', 1);
    out.invasion = { signal: true };
    return;
  }
  if (decoded(g.invasion)) return;
  const target = decodeTarget(galaxy, g.invasion.step);
  if (target !== null && g.t.location === target) decodeStep(g, out);
}

/** A Decode fragment found; the last one brings the aliens (Arrival day). */
function decodeStep(g: Game, out: Outcome): void {
  const inv = g.invasion!;
  const found = DECODE_STEPS[inv.step];
  let next = addNews({ ...inv, step: inv.step + 1 }, g.t.day, `Fragment ${inv.step + 1} of ${DECODE_STEPS.length}: ${found.found}`);
  setMax(g, 'decoded', next.step);
  out.invasion = { ...(out.invasion ?? {}), fragment: inv.step };
  if (decoded(next)) {
    next = addNews({ ...next, arrived: g.t.day }, g.t.day, 'BREAKING: a purple rift tears open at the edge of the galaxy. The aliens are here! Red alert!');
    setMax(g, 'contact', 1);
    out.invasion = { ...out.invasion, arrival: true };
  }
  g.invasion = next;
}

/** Alien parts from a beaten alien (B.5). */
function gainParts(g: Game, seed: string, count: number, out: Outcome): void {
  if (!g.invasion) return;
  const got = partDrop(seed, count);
  const held = ALIEN_PARTS.map((_, i) => (g.invasion!.parts?.[i] ?? 0) + got[i]);
  g.invasion = { ...g.invasion, parts: held };
  out.parts = ALIEN_PARTS.map((_, i) => (out.parts?.[i] ?? 0) + got[i]);
}

/** New alien codex entries (B.5): every alien met is scanned into the codex automatically. */
function noteCodex(g: Game, out: Outcome): void {
  const inv = g.invasion;
  if (!inv || !arrived(inv)) return;
  const seen = new Set(inv.codex ?? []);
  const now: string[] = [];
  const see = (kind: string) => {
    const id = kind === 'convoy' || kind === 'raid' ? 'drones' : kind;
    if (!seen.has(id) && CODEX.some((c) => c.id === id)) { seen.add(id); now.push(id); }
  };
  if (g.pending?.kind === 'alien') see(g.pending.alien);
  if (out.alien) see(out.alien.kind);
  if (inv.probe) see('probe');
  if ((inv.riftSeen ?? []).includes(0)) see('glim');
  if (!now.length) return;
  g.invasion = { ...inv, codex: CODEX.map((c) => c.id).filter((id) => seen.has(id)) };
  setMax(g, 'codex', g.invasion.codex!.length);
  out.codex = now;
}

/** An invasion news line (B.2 on), when the invasion has begun. */
function invasionNews(g: Game, text: string): void {
  if (g.invasion) g.invasion = addNews(g.invasion, g.t.day, text);
}

/** The Abductor takes up to ABDUCT_TAKE of one good. */
function abduct(g: Game, good: number): { good: number; qty: number } {
  const qty = Math.min(ABDUCT_TAKE, g.t.cargo[good]);
  if (qty > 0) {
    const next: Trader = { ...g.t, cargo: [...g.t.cargo] };
    setCargo(next, good, g.t.cargo[good] - qty);
    g.t = next;
  }
  return { good, qty };
}

/** "Your ship" in news lines. */
const shipOf = (g: Game): string => `Your ${SHIPS[g.t.ship]?.name ?? 'ship'}`;

function noteRank(g: Game, out: { rankUp?: { rank: number; pet?: PetId } }): void {
  const rank = rankOf(g) + 1;
  const was = Math.max(1, featOf(g, 'rank'));
  if (rank <= was && featOf(g, 'rank') > 0) return;
  setMax(g, 'rank', rank);
  if (rank <= was) return;
  let pet: PetId | undefined;
  for (let r = was + 1; r <= rank; r++) {
    const p = petForRank(r - 1);
    if (givePet(g, p)) pet = p!;
  }
  out.rankUp = { rank, ...(pet ? { pet } : {}) };
}

/** After a ship is bought: the fleet feats (A.1). */
function noteFleet(g: Game): void {
  const owned = ownedShips(g.t);
  const kinds = [...new Set([...(g.shipKinds ?? [0]), ...owned])].sort((a, b) => a - b);
  g.shipKinds = kinds;
  setMax(g, 'ships_owned', owned.length);
  setMax(g, 'ship_kinds', kinds.length);
}

function junkDone(g: Game, step: number | undefined, crates: number): void {
  const q = g.quests;
  if (step === undefined || !q?.open || questById(q.open)?.steps[step]?.kind !== 'junk' || q.done.includes(step)) return;
  g.quests = { ...q, parts: (q.parts ?? 0) + runParts(crates), done: [...q.done, step].sort((a, b) => a - b) };
}

/** Starts the fight with a quest pirate (step `index`). The seed changes with each try, so a retry is a new fight. */
function startQuestFight(g: Game, quest: QuestConfig, index: number, seed: string): Fight {
  const made = questFight(g.t, quest, index, `${seed}:vex:${g.t.jumpNo}:${index}:${g.t.hull}:${g.asked}:${g.stats.piratesBeaten}`);
  // Rust-Beard fights in three phases in a dogfight (F.6).
  const fight: Fight = quest.steps[index]?.what === 'Rust-Beard' ? { ...made, boss: 'rustbeard' } : made;
  g.pending = { kind: 'fight', tier: fight.tier, fight, quest: index };
  return fight;
}

/**
 * A move in the pirate fight in progress (F.2 to F.5).
 * - 'charge' | 'shield' | 'flee': a turn-based round (Bolt flying). Charging spends a banked charge, or asks a question.
 *   `perfect`: a shield raised right on time.
 * - 'bank': a maths answer stores a laser charge (before the fight, or a top-up in a dogfight).
 * - 'boost': a maths answer in the flee chase cuts it short.
 * - 'live': the end of a real-time dogfight (and chase), with what the browser says happened (`report`).
 * - 'missile' | 'emp' | 'decoy': a Gear-shop special in the turn-based fight (no round used).
 */
export type FightMove = FightAction | 'bank' | 'boost' | 'live' | FightItem;
const FIGHT_MOVES: readonly string[] = ['charge', 'shield', 'flee', 'bank', 'boost', 'live', 'missile', 'emp', 'decoy'];

export interface FightExtra {
  perfect?: boolean;
  report?: LiveReport;
}

export function applyFight(game: Game, action: FightMove, ask: Ask | undefined, settings: Settings, mark: Mark, extra: FightExtra = {}): Reply {
  try {
    const g = copy(game);
    if (g.pending?.kind !== 'fight') refuse('There is no fight.');
    const { tier, fight, quest } = g.pending as Extract<Pending, { kind: 'fight' }>;
    if (!FIGHT_MOVES.includes(action)) refuse('That could not be read.');
    const answers: Marked[] = [];
    const keep = (f: Fight): Reply => {
      g.pending = { kind: 'fight', tier, fight: f, ...(quest !== undefined ? { quest } : {}) };
      return { ok: true, game: g, answers, fight: { fight: f, tier, over: false } };
    };
    if (action === 'bank' || action === 'boost') {
      if (fight.round !== 0 || fight.outcome !== 'going') refuse('The fight has already started.');
      if (action === 'bank') {
        if (!settings.maths) refuse('The lasers are always charged.');
        if ((fight.bank ?? []).length >= bankMax(g.t)) refuse('The laser store is full.');
        const checked = takeAsk(g, ask, settings, mark, answers) ?? refuse('That could not be read.');
        return keep({ ...fight, bank: [...(fight.bank ?? []), checked.right ? 100 : WRONG_SHOT_PCT] });
      }
      if (fight.boost) refuse('The boost is used.');
      const right = settings.maths ? (takeAsk(g, ask, settings, mark, answers) ?? refuse('That could not be read.')).right : true;
      return keep(right ? { ...fight, boost: true } : fight);
    }
    let next: Fight;
    if (action === 'live') {
      if (fight.round !== 0) refuse('This fight is being flown by Bolt.');
      const r = extra.report;
      if (!r || typeof r !== 'object' || typeof r.events !== 'string' || typeof r.ms !== 'number' || typeof r.taken !== 'number') refuse('That could not be read.');
      next = settleLive(g.t, fight, r!, !settings.maths);
    } else if (action === 'missile' || action === 'emp' || action === 'decoy') {
      next = useItem(g.t, fight, action) ?? refuse('You cannot use that now.');
      if (next.outcome === 'going') return keep(next);
    } else {
      if (action === 'charge' && fightPower(g.t, fight) <= 0) refuse('Your ship has no lasers.');
      // Maths off: the lasers are always fully charged. A banked charge needs no question. A skipped question: half power.
      let right = action === 'charge' && !settings.maths;
      if (action === 'charge' && settings.maths && !fight.bank?.length) right = takeAsk(g, ask, settings, mark, answers)?.right === true;
      next = fightRound(g.t, fight, action, right, extra.perfect === true);
    }
    const over = next.outcome !== 'going';
    if (!over) return keep(next);
    endFight(g, next, quest);
    const done: Outcome = { game: g, answers, fight: { fight: next, tier, over } };
    // A siege fight won (A.7): SIEGE_WINS of them break it, and a reward crate comes.
    if (next.outcome === 'won' && next.siege !== undefined) {
      const was = g.siege?.week === next.siege ? g.siege : { week: next.siege, wins: 0 };
      const wins = was.wins + 1;
      const broken = wins >= SIEGE_WINS;
      g.siege = { week: next.siege, wins, ...(broken ? { broken: true } : {}) };
      if (broken && !was.broken) {
        g.t = { ...g.t, credits: g.t.credits + SIEGE_CRATE_CREDITS };
        bump(g, 'sieges');
        done.siege = { wins, broken: true, crate: SIEGE_CRATE_CREDITS };
      } else done.siege = { wins };
    }
    noteRank(g, done);
    return { ok: true, ...done };
  } catch (e) {
    if (e instanceof Refused) return { ok: false, reason: e.message };
    throw e;
  }
}

/** A fight is over: settle it, count it, tick a quest pirate's step, start a parade's next wave, mark a wanted pirate caught. */
function endFight(g: Game, next: Fight, quest: number | undefined): void {
  if (next.outcome === 'won') g.stats.piratesBeaten += 1;
  if (next.outcome === 'destroyed') g.stats.wrecks += 1;
  g.t = settleFight(g.t, next);
  g.pending = null;
  if (next.outcome === 'won' && next.wanted) {
    const caught = caughtThisWeek(g.bounties, g.t.day);
    g.bounties = { week: weekOf(g.t.day), caught: [...caught.filter((c) => c !== next.wanted), next.wanted] };
    bump(g, 'wanted');
  }
  // A Tractor beam (A.6) grabs some of a beaten pirate's dropped cargo.
  if (next.outcome === 'won' && !next.gentle && (g.t.specials ?? []).includes('tractor') && freeHolds(g.t) > 0) {
    const good = Math.floor(seededRandom(`trader-tractor:${next.seed}`)() * GOODS.length);
    const grabbed: Trader = { ...g.t, cargo: [...g.t.cargo] };
    setCargo(grabbed, good, grabbed.cargo[good] + Math.min(3, freeHolds(g.t)));
    g.t = grabbed;
  }
  // Queen Cutlass beaten (A.4): her laser joins the ship for good (the 5,000 cr came with settleFight).
  if (next.outcome === 'won' && next.boss === 'cutlass') {
    g.t = { ...g.t, cutlass: true };
    bump(g, 'cutlass');
  }
  // The A.3 pirates, however they were met.
  const style = next.style ?? wantedById(next.wanted)?.style;
  if (next.outcome === 'won') {
    if (style === 'mines') bump(g, 'minefields');
    if (style === 'phantom') bump(g, 'phantoms');
    if (style === 'armada') bump(g, 'armadas');
  }
  // Beating a quest pirate (Vex's, Pip and Pop's, Rust-Beard) ticks its step. Losing or getting away leaves it there.
  const q = g.quests;
  const pirateStep = q?.open ? questById(q.open)?.steps[quest ?? -1] : undefined;
  if (next.outcome === 'won' && quest !== undefined && q && pirateStep?.kind === 'pirate' && !q.done.includes(quest)) g.quests = { ...q, done: [...q.done, quest].sort((a, b) => a - b) };
  // Queen Coralia's parade: a win starts the next wave straight away, after a quick patch; anything else goes back to wave 1.
  const waveQuest = q?.open ? questById(q.open) : undefined;
  if (q && waveQuest && pirateStep?.wave) {
    if (next.outcome === 'won') {
      const following = quest! + 1;
      if (waveQuest.steps[following]?.wave) {
        g.t = { ...g.t, hull: wavePatch(g.t) };
        startQuestFight(g, waveQuest, following, "wave");
      }
    } else g.quests = { ...q, done: q.done.filter((i) => !waveQuest.steps[i]?.wave) };
  }
}

/**
 * Space junk (F.1).
 * - 'bolt': Bolt flies it the old way: one question, a right answer steers safely, wrong is a bump. Maths off: always safe.
 * - 'gate': the junk run's next answer gate was flown through; `ask` is the number on it (marked now, so the run can say
 *   RIGHT GATE). At most one per gate.
 * - 'finish': the run is over: `bumps` rocks and hazards hit, `crates` picked up. The server keeps both inside the run's
 *   own counts and caps the hull lost (flight.ts, settleRun).
 */
export type JunkMove = { kind: 'bolt' } | { kind: 'gate' } | { kind: 'finish'; bumps: number; crates: number };

export function applyJunk(game: Game, ask: Ask | undefined, settings: Settings, mark: Mark, move: JunkMove = { kind: 'bolt' }): Reply {
  try {
    const g = copy(game);
    if (g.pending?.kind !== 'junk') refuse('There is no space junk.');
    const pending = g.pending as Extract<Pending, { kind: 'junk' }>;
    const answers: Marked[] = [];
    const plan = junkRun(junkSeed(g.t), g.t.ship, settings.maths);
    if (move.kind === 'gate') {
      const rights = pending.rights ?? [];
      if (rights.length >= plan.gates.length) refuse('There are no more gates.');
      // A gate with only two numbers can be missed (no gate in the lane): its question goes unused, so the next gate's
      // question may be a slot or two further on.
      if (ask && settings.maths && ask.slot > g.asked && ask.slot <= g.asked + 2) g.asked = ask.slot;
      const checked = takeAsk(g, ask, settings, mark, answers) ?? refuse('That could not be read.');
      g.pending = { kind: 'junk', rights: [...rights, checked.right], ...(pending.quest !== undefined ? { quest: pending.quest } : {}) };
      return { ok: true, game: g, answers, junk: { steeredWell: checked.right, gate: true } };
    }
    if (move.kind === 'finish') {
      const bumps = int(move.bumps, 0, 1000);
      const crates = int(move.crates, 0, 1000);
      const seed = junkSeed(g.t);
      const res = settleRun(g.t, plan, pending.rights ?? [], bumps, crates);
      g.t = res.state;
      // A Tractor beam (A.6) pulls in one more crate.
      if ((g.t.specials ?? []).includes('tractor') && res.crates > 0 && freeHolds(g.t) > 0) {
        const pulled: Trader = { ...g.t, cargo: [...g.t.cargo] };
        setCargo(pulled, res.good, pulled.cargo[res.good] + 1);
        g.t = pulled;
        res.crates += 1;
      }
      g.pending = null;
      junkDone(g, pending.quest, res.crates);
      const found = junkPet(seed, g.pets ?? []);
      const done: Outcome = { game: g, answers, junk: { steeredWell: res.hullLost === 0, done: true, hullLost: res.hullLost, crates: res.crates, good: res.good } };
      if (givePet(g, found)) done.pet = found!;
      // A relic floating in the junk (A.6): 1 finished run in 12.
      else if (Math.floor(seededRandom(`trader-junk-relic:${seed}`)() * 12) === 0) {
        const relic = giveRelic(g, pickRelic(`${seed}:junk`, g.relics ?? []));
        if (relic) done.relic = relic;
      }
      noteRank(g, done);
      return { ok: true, ...done };
    }
    if (pending.rights?.length) refuse('Finish the run first.');
    const checked = takeAsk(g, ask, settings, mark, answers);
    const steeredWell = !settings.maths || checked?.right === true;
    g.t = settleJunk(g.t, steeredWell);
    g.pending = null;
    junkDone(g, pending.quest, 0);
    const done: Outcome = { game: g, answers, junk: { steeredWell } };
    noteRank(g, done);
    return { ok: true, ...done };
  } catch (e) {
    if (e instanceof Refused) return { ok: false, reason: e.message };
    throw e;
  }
}

/** A friendly trader's offer: take it or leave it. */
export function applyDeal(game: Game, take: boolean): Reply {
  const g = copy(game);
  if (g.pending?.kind !== 'deal') return { ok: false, reason: 'There is no offer.' };
  const offer = g.pending.offer;
  let took = false;
  if (take) {
    const next = acceptDeal(g.t, offer);
    if (!next) return { ok: false, reason: 'You could not take that deal (not enough money or room in the hold).' };
    g.t = next;
    took = true;
  }
  g.pending = null;
  return { ok: true, game: g, answers: [], deal: { took } };
}

/** True if a trade this size always asks a question (kept in step with the screen). */
export const alwaysAsks = (worth: number): boolean => worth >= BIG_TRADE_CREDITS;
