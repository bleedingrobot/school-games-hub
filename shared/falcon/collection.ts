/**
 * What a pupil has done in Falcon Flight (docs/plans/falcon/CONTRACT.md "Gear and hangar"): wave records and medals, the stars
 * to spend, the gear in the Hangar, and which waves are open (one new wave a day). The server works everything out from
 * replayed flights; the preview uses the same functions.
 *
 * The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
 *   waves."1".."40".{ clears, best (pop rate 0..1), medal, bestStars }, stars (to spend), starsTotal, popped, crates, bombsUsed,
 *   flawless, guideDone, firstClearDay, gear { guns, shield, wingmates, owned { spread, homing, laser, rockets }, fitted, bombs, magnet, tail, paint },
 *   starsBanked { day, n }, farPopped (Swarm robots popped in waves 13 to 40), modes { rush { goes, finished, best (fewest steps
 *   in a finished run, 0: none yet), bosses (most beaten in one run) }, endless { goes, best (most seconds flown), checkpoints (right
 *   answers at checkpoints) } }. Also kept: flights (every flight saved) and ask (the Hangar question in play: see server.ts).
 *
 * Exports (keep stable):
 *   Progress, WaveRecord, FlightSummary, Unlocks, Ask
 *   emptyProgress(), waveRecord(p, id), wavesCleared(p), golds(p), bossesBeaten(p), publicProgress(p)
 *   farIslandsOpen(p), areaWaves(sector)
 *   waveOpen(p, n, today, unlimited?, double?), opensTomorrow(p, today, unlimited?, double?), starsLeftToday(p, today)
 *   addFlight(p, flight, today, unlimited?, double?) -> { progress, unlocks }
 *   modesOpen(p), addModeFlight(p, run, today) -> { progress, unlocks, best, newBest, firstFinish }   (Boss Rush, Endless Skies: modes.ts)
 *   buyItem(p, id), sellItem(p, id), fitItem(p, special) -> Progress | HangarRefusal   (gear.ts does the sums)
 *   gearOpen(p, id), paintsWon(p) -> ids, fitPaint(p, id | null) -> Progress | HangarRefusal, readProgress(raw) (an old save gets the new gear fields)
 *   nextStep(p, today, unlimited?, double?) -> string
 */
import { REPLAY_SHARE, STARS_A_DAY, STEPS_PER_SECOND } from './config';
import type { Medal } from './engine';
import { buyGear, emptyGear, fitSpecial, fixGear, gearById, nextLevel, PAINTS, priceOf, sellGear, type GearId, type GearState, type HangarRefusal } from './gear';
import { turnsToday } from '../unlimited';
import type { Question } from '../maths/skillPack';
import { FAR_FROM, WAVES, waveById, type WaveDef } from './waves';

export interface WaveRecord {
  clears: number;
  /** Best share of the Swarm popped (0 to 1) in a clear. */
  best: number;
  medal: Medal | null;
  /** Most stars collected in one flight. */
  bestStars: number;
}

/** A question asked before a Hangar purchase (kept so a refresh can't be used to look at the answer: only the server sees `question`). */
export interface Ask {
  item: string;
  question: Question;
  /** When it was asked, ms since 1970 (also makes the answer's `once` key). */
  at: number;
}

export interface Progress {
  waves: Record<string, WaveRecord>;
  /** Stars to spend, and every star ever banked. */
  stars: number;
  starsTotal: number;
  /** Swarm robots popped, crates opened, bombs used (all flights). */
  popped: number;
  crates: number;
  bombsUsed: number;
  /** Clears with no shield lost. */
  flawless: number;
  guideDone: boolean;
  /** Flights saved (cleared or limped home). */
  flights: number;
  /** The NZ day each wave was first cleared (one new wave opens the day after). */
  firstClearDay: Record<string, string>;
  gear: GearState;
  /** Stars banked from replays (and limped flights) on one NZ day (capped at STARS_A_DAY). */
  starsBanked: { day: string; n: number };
  /** Swarm robots popped in the Far Islands waves (13 to 40), for the "pop 1,000 in the Far Islands" achievement. */
  farPopped: number;
  /** The modes (open after the Swarm Queen). */
  modes: ModesRecord;
  ask?: Ask;
}

export interface ModesRecord {
  /** Boss Rush: runs saved, runs finished (all ten bosses), the fewest steps in a finished run (0: none yet), the most bosses beaten in one run. */
  rush: { goes: number; finished: number; best: number; bosses: number };
  /** Endless Skies: runs saved, the most seconds flown in one, checkpoint questions answered right (all runs). */
  endless: { goes: number; best: number; checkpoints: number };
}
const emptyModes = (): ModesRecord => ({ rush: { goes: 0, finished: 0, best: 0, bosses: 0 }, endless: { goes: 0, best: 0, checkpoints: 0 } });

export const emptyProgress = (): Progress => ({
  waves: {}, stars: 0, starsTotal: 0, popped: 0, crates: 0, bombsUsed: 0, flawless: 0, guideDone: false, flights: 0, firstClearDay: {},
  gear: emptyGear(), starsBanked: { day: '', n: 0 }, farPopped: 0, modes: emptyModes(),
});

/** The progress as the browser may see it: no kept Hangar question (it holds the answer). */
export function publicProgress(p: Progress): Omit<Progress, 'ask'> {
  const { ask: _ask, ...rest } = readProgress(p);
  return rest;
}

/** A saved progress with every field the game now has (a save from before the Far Islands gear has no rockets, magnet, tail or paint). */
export const readProgress = (p: Progress): Progress => ({
  ...p, gear: fixGear(p.gear), farPopped: p.farPopped ?? 0,
  modes: { rush: { ...emptyModes().rush, ...p.modes?.rush }, endless: { ...emptyModes().endless, ...p.modes?.endless } },
});

const blank = (): WaveRecord => ({ clears: 0, best: 0, medal: null, bestStars: 0 });
export const waveRecord = (p: Progress, id: string): WaveRecord => ({ ...blank(), ...p.waves[id] });
export const wavesCleared = (p: Progress): number => WAVES.filter((w) => waveRecord(p, w.id).clears > 0).length;
export const golds = (p: Progress): number => WAVES.filter((w) => waveRecord(p, w.id).medal === 'gold').length;
export const bossesBeaten = (p: Progress): number => WAVES.filter((w) => w.boss && waveRecord(p, w.id).clears > 0).length;

/** Beating the Scrap King (the last Home Islands wave) opens the Far Islands map. */
export const farIslandsOpen = (p: Progress): boolean => waveRecord(p, String(FAR_FROM - 1)).clears > 0;
/** The waves of one sector (area), in order. */
export const areaWaves = (sector: number): WaveDef[] => WAVES.filter((w) => w.sector === sector);

/** New waves first cleared on NZ day `day`. */
const newToday = (p: Progress, day: string): number => Object.values(p.firstClearDay).filter((d) => d === day).length;

/**
 * Wave 1 is always open. Wave n opens on an NZ day after the day wave n−1 was first cleared, or straight away on the teacher's
 * "Unlimited today". A wave once cleared stays open. A Century Chest Double Turns Day (`double`) lets two new waves open today.
 * The same chain runs through the Far Islands: wave 13 needs the Scrap King (wave 12) beaten, and the first wave of each Far
 * Islands area needs the boss wave before it beaten, still one new wave a day across all 40.
 */
export function waveOpen(p: Progress, n: number, today: string, unlimited = false, double = false): boolean {
  const def = WAVES.find((w) => w.n === n);
  if (!def) return false;
  if (n === 1 || waveRecord(p, def.id).clears > 0) return true;
  const before = WAVES.find((w) => w.n === n - 1)!;
  if (waveRecord(p, before.id).clears === 0) return false;
  const day = p.firstClearDay[before.id];
  return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}

/** Is the next wave waiting for tomorrow (cleared the one before it today)? */
export function opensTomorrow(p: Progress, today: string, unlimited = false, double = false): boolean {
  const next = WAVES.find((w) => !waveOpen(p, w.n, today, unlimited, double));
  if (!next) return false;
  const before = WAVES.find((w) => w.n === next.n - 1);
  return !!before && waveRecord(p, before.id).clears > 0;
}

/** Stars replays can still bank today. */
export const starsLeftToday = (p: Progress, today: string): number =>
  Math.max(0, STARS_A_DAY - (p.starsBanked.day === today ? p.starsBanked.n : 0));

/** One finished flight, as the server sees it after replaying and marking it. */
export interface FlightSummary {
  wave: string;
  maths: boolean;
  gentle: boolean;
  outcome: 'cleared' | 'limped';
  medal: Medal | null;
  popped: number;
  poppable: number;
  /** Stars collected (popped robots, boss parts, crate consolation). */
  stars: number;
  cratesOpened: number;
  bombsUsed: number;
  /** Bombs from the saved stock that were used (the stock goes down by this; crate bombs are free). */
  stockBombsUsed: number;
  /** The shield was never hit. */
  flawless: boolean;
}

export interface Unlocks {
  firstClear: boolean;
  /** A better share of the Swarm popped than before (in a clear). */
  newBest: boolean;
  newGold: boolean;
  /** A better medal than before. */
  newMedal: boolean;
  /** The next wave is open now (Unlimited today), or opens tomorrow. */
  newWave: boolean;
  waveTomorrow: boolean;
  /** A sector boss beaten for the first time. */
  bossDown: boolean;
  limped: boolean;
  /** Stars this flight collected, and how many were banked (replays: capped a day). */
  starsEarned: number;
  starsBanked: number;
  /** A replay of a wave already beaten: it keeps REPLAY_SHARE of its stars. */
  replay: boolean;
  /** Today's replay stars ran out (STARS_A_DAY). */
  capped: boolean;
}

const RANK: Record<Medal, number> = { bronze: 1, silver: 2, gold: 3 };

/** Adds a finished flight on NZ day `today`. Returns a new object; the old one is unchanged. */
export function addFlight(before: Progress, flight: FlightSummary, today: string, unlimited = false, double = false): { progress: Progress; unlocks: Unlocks } {
  const was = waveRecord(before, flight.wave);
  const def = waveById(flight.wave);
  const cleared = flight.outcome === 'cleared';
  const p: Progress = { ...readProgress(before), waves: { ...before.waves }, firstClearDay: { ...before.firstClearDay }, gear: { ...before.gear, owned: { ...before.gear.owned } } };
  delete p.ask;
  const firstClear = cleared && was.clears === 0;
  const rate = flight.poppable > 0 ? flight.popped / flight.poppable : 1;
  const medal = cleared && flight.medal && (was.medal === null || RANK[flight.medal] > RANK[was.medal]) ? flight.medal : was.medal;
  const newBest = cleared && rate > was.best;
  if (cleared) {
    p.waves[flight.wave] = { clears: was.clears + 1, best: Math.max(was.best, Math.round(rate * 1000) / 1000), medal, bestStars: Math.max(was.bestStars, flight.stars) };
    if (firstClear) p.firstClearDay[flight.wave] = today;
  }
  // Stars: a first clear always pays in full. A replay of a wave already beaten keeps a quarter (James, 17 Dec 2026), and
  // everything that isn't a first clear banks up to STARS_A_DAY a day.
  const replay = was.clears > 0;
  const kept = replay ? Math.ceil(flight.stars * REPLAY_SHARE) : flight.stars;
  let banked = kept;
  if (!firstClear) {
    banked = Math.min(kept, starsLeftToday(before, today));
    const had = before.starsBanked.day === today ? before.starsBanked.n : 0;
    p.starsBanked = { day: today, n: had + banked };
  }
  p.stars = before.stars + banked;
  p.starsTotal = before.starsTotal + banked;
  p.popped = before.popped + flight.popped;
  if (def && def.n >= FAR_FROM) p.farPopped = (before.farPopped ?? 0) + flight.popped;
  p.crates = before.crates + flight.cratesOpened;
  p.bombsUsed = before.bombsUsed + flight.bombsUsed;
  p.flights = before.flights + 1;
  p.guideDone = true;
  p.gear.bombs = Math.max(0, before.gear.bombs - flight.stockBombsUsed);
  if (cleared && flight.flawless) p.flawless = before.flawless + 1;
  const n = def?.n ?? 0;
  const nextOpenNow = cleared && n > 0 && n < WAVES.length && waveOpen(p, n + 1, today, unlimited, double);
  const wasOpen = n > 0 && n < WAVES.length && waveOpen(before, n + 1, today, unlimited, double);
  return {
    progress: p,
    unlocks: {
      firstClear,
      newBest,
      newGold: cleared && flight.medal === 'gold' && was.medal !== 'gold',
      newMedal: cleared && medal !== was.medal,
      newWave: nextOpenNow && !wasOpen,
      waveTomorrow: firstClear && n < WAVES.length && !nextOpenNow,
      bossDown: firstClear && !!def?.boss,
      limped: !cleared,
      starsEarned: flight.stars,
      starsBanked: banked,
      replay,
      capped: banked < kept,
    },
  };
}

// ---- the modes ----------------------------------------------------------------------------------------------------------------

/** Boss Rush and Endless Skies open once the Swarm Queen (the last wave) is beaten. */
export const modesOpen = (p: Progress): boolean => waveRecord(p, WAVES[WAVES.length - 1].id).clears > 0;

/** One finished Boss Rush or Endless Skies run, as the server sees it after replaying and marking it. */
export interface ModeRunSummary {
  mode: 'rush' | 'endless';
  outcome: 'finished' | 'limped';
  /** Steps flown, bosses beaten (Boss Rush), checkpoint questions answered right (Endless Skies). */
  steps: number;
  bosses: number;
  checkpointsRight: number;
  popped: number;
  /** Stars collected, of them `bonus` from checkpoints (kept in full, inside the daily cap). */
  stars: number;
  bonus: number;
  cratesOpened: number;
  bombsUsed: number;
  stockBombsUsed: number;
}

export interface ModeResult {
  /** Boss Rush: the fewest steps of a finished run (0: none yet). Endless Skies: the most seconds flown. */
  best: number;
  newBest: boolean;
  /** Boss Rush finished for the first time: its stars pay in full. */
  firstFinish: boolean;
}

/**
 * Adds a Boss Rush or Endless Skies run. Stars as a replay (a quarter, inside the day's STARS_A_DAY), except a first Boss Rush
 * finish, which pays in full; Endless checkpoint bonus stars are kept whole (still inside the day's cap).
 */
export function addModeFlight(before: Progress, run: ModeRunSummary, today: string): { progress: Progress; unlocks: Unlocks; result: ModeResult } {
  const was = readProgress(before);
  const p: Progress = { ...was, gear: { ...was.gear, owned: { ...was.gear.owned } }, modes: { rush: { ...was.modes.rush }, endless: { ...was.modes.endless } } };
  delete p.ask;
  const finished = run.outcome === 'finished';
  let result: ModeResult;
  if (run.mode === 'rush') {
    const r = p.modes.rush;
    const firstFinish = finished && r.finished === 0;
    const newBest = finished && (r.best === 0 || run.steps < r.best);
    r.goes++;
    if (finished) r.finished++;
    if (newBest) r.best = run.steps;
    r.bosses = Math.max(r.bosses, run.bosses);
    result = { best: r.best, newBest, firstFinish };
  } else {
    const e = p.modes.endless;
    const seconds = Math.floor(run.steps / STEPS_PER_SECOND);
    const newBest = seconds > e.best;
    e.goes++;
    e.best = Math.max(e.best, seconds);
    e.checkpoints += run.checkpointsRight;
    result = { best: e.best, newBest, firstFinish: false };
  }
  const kept = result.firstFinish ? run.stars : Math.ceil((run.stars - run.bonus) * REPLAY_SHARE) + run.bonus;
  let banked = kept;
  if (!result.firstFinish) {
    banked = Math.min(kept, starsLeftToday(was, today));
    const had = was.starsBanked.day === today ? was.starsBanked.n : 0;
    p.starsBanked = { day: today, n: had + banked };
  }
  p.stars = was.stars + banked;
  p.starsTotal = was.starsTotal + banked;
  p.popped = was.popped + run.popped;
  p.crates = was.crates + run.cratesOpened;
  p.bombsUsed = was.bombsUsed + run.bombsUsed;
  p.flights = was.flights + 1;
  p.guideDone = true;
  p.gear.bombs = Math.max(0, was.gear.bombs - run.stockBombsUsed);
  return {
    progress: p,
    unlocks: {
      firstClear: result.firstFinish, newBest: result.newBest, newGold: false, newMedal: false, newWave: false, waveTomorrow: false, bossDown: false,
      limped: !finished, starsEarned: run.stars, starsBanked: banked, replay: !result.firstFinish, capped: banked < kept,
    },
    result,
  };
}

// ---- the Hangar --------------------------------------------------------------------------------------------------------------

/** The Far Islands gear (Rocket pods, Star magnet, Tail gun) opens once the Far Islands are open. */
export const gearOpen = (p: Progress, id: string): boolean => !gearById(id)?.far || farIslandsOpen(p);
export const buyItem = (p: Progress, id: string): Progress | HangarRefusal => (gearOpen(p, id) ? buyGear(p, id) : { refused: 'locked' });

/** The paint jobs won: one for each Far Islands boss beaten. */
export const paintsWon = (p: Progress): string[] => PAINTS.filter((x) => waveRecord(p, String(x.wave)).clears > 0).map((x) => x.id);
/** Picks a paint job (free, no question), or null for the plain plane. Only a won one can be picked. */
export function fitPaint(p: Progress, id: string | null): Progress | HangarRefusal {
  if (id !== null && !PAINTS.some((x) => x.id === id)) return { refused: 'unknown' };
  if (id !== null && !paintsWon(p).includes(id)) return { refused: 'locked' };
  return { ...p, gear: { ...fixGear(p.gear), paint: id } };
}
export const sellItem = (p: Progress, id: string): Progress | HangarRefusal => sellGear(p, id);
export const fitItem = (p: Progress, special: string | null): Progress | HangarRefusal => fitSpecial(p, special);

/** The next thing worth buying that the stars already cover, as a pupil's sentence (null: nothing yet). */
function affordable(p: Progress): string | null {
  const g = p.gear;
  const special: GearId = g.fitted ?? (g.owned.spread > 0 ? 'spread' : g.owned.homing > 0 ? 'homing' : g.owned.laser > 0 ? 'laser' : 'spread');
  const order: GearId[] = ['guns', 'shield', special, 'wing', 'bomb'];
  for (const id of order) {
    const price = priceOf(g, id);
    const level = nextLevel(g, id);
    const item = gearById(id);
    if (price === null || level === null || !item || p.stars < price) continue;
    return id === 'bomb' ? `Buy a bomb for ${price} stars` : `Buy ${item.name} level ${level} for ${price} stars`;
  }
  return null;
}

/** The map's next-step line: one action, in a pupil's words. */
export function nextStep(p: Progress, today: string, unlimited = false, double = false): string {
  const open = WAVES.find((w) => waveOpen(p, w.n, today, unlimited, double) && waveRecord(p, w.id).clears === 0);
  if (open && open.n === 1) return `Fly wave 1: ${open.name}`;
  const buy = affordable(p);
  if (buy) return buy;
  if (open) return `Fly wave ${open.n}: ${open.name}`;
  const notGold = WAVES.find((w) => waveRecord(p, w.id).clears > 0 && waveRecord(p, w.id).medal !== 'gold');
  if (opensTomorrow(p, today, unlimited, double)) {
    return notGold ? `A new wave opens tomorrow. ${goldHint(p, notGold.id)}` : 'A new wave opens tomorrow. Fly again for more stars!';
  }
  if (modesOpen(p) && readProgress(p).modes.rush.goes === 0) return 'Try Boss Rush on the Far Islands map!';
  if (notGold) return goldHint(p, notGold.id);
  return 'Every wave done with gold! You beat the Swarm Queen.';
}

function goldHint(p: Progress, id: string): string {
  const def = waveById(id)!;
  return waveRecord(p, id).best < 0.85 ? `Gold on ${def.name} needs 85% of the Swarm popped.` : `Gold on ${def.name} needs half your shield left.`;
}
