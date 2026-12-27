/**
 * The save-bot-game server function: the browser sends the moves of a finished chess,
 * checkers, Wormholes & Black Holes, 101 or Power Clash game against bots, and this decides the
 * result and saves it. For those last three it also hands out the stamped seed a
 * game is played from (shared/space/save.ts explains how that works).
 *
 * It never trusts the browser's word for the result. It replays every move with the same
 * rules code the website uses (chess.js for chess, shared/checkers for checkers), works
 * out who won, and only then saves it. The bot's moves are checked for legality too, and a
 * Medium win with moves the Medium bot never makes is saved as Very Easy; a determined
 * student could still fake a careful game, which is why bot games only ever earn small,
 * capped points.
 */
import {
  judgeCard101Game,
  parseCard101Report,
  stampText as card101StampText,
  type Card101GameReport,
  type Card101Stats,
} from '../../../shared/card101/save';
import {
  judgePowerClashGame,
  parsePowerClashReport,
  stampText as powerClashStampText,
  type JudgedPowerClashGame,
  type PowerClashGameReport,
} from '../../../shared/power-clash/save';
import { judgeBotGame, parseReport } from '../../../shared/chess/botGame';
import { groupByPack, type FocusPackId } from '../../../shared/maths/focus';
import { judgeCheckersGame, parseCheckersReport } from '../../../shared/checkers/botGame';
import {
  judgeSpaceGame,
  makeSeed,
  parseSpaceReport,
  seedProblem,
  stampText,
  type SpaceGameReport,
  type SpaceStats,
} from '../../../shared/space/save';
import type { FactAnswer } from '../../../shared/maths/leitner';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';

/** The two things this needs from Supabase, passed in so the tests can stand in for them. */
export interface Services {
  /** Who owns this sign-in token? Null if it's missing, expired or fake. */
  userIdFor(token: string): Promise<string | null>;
  /** Saves the game. Returns 'too-many' when the daily limit is reached. */
  record(row: GameRow): Promise<'saved' | 'too-many' | 'refused'>;
  /** Saves a Wormholes & Black Holes game, the same way. */
  recordSpace(row: SpaceRow): Promise<'saved' | 'too-many' | 'refused'>;
  /** Saves a 101 game, the same way. */
  record101(row: Card101Row): Promise<'saved' | 'too-many' | 'refused'>;
  /** Saves a Power Clash game, the same way. */
  recordPowerClash(row: PowerClashRow): Promise<'saved' | 'too-many' | 'refused'>;
  /**
   * Adds Mission Control maths answers to the student's times-table records (the same records
   * as Gem Keep). A batch id seen before is ignored. Optional: without it answers aren't kept.
   */
  recordAnswers?(player: string, batchId: string, answers: FactAnswer[], pack?: FocusPackId): Promise<void>;
  /**
   * The teacher's Mission Control maths switch. Optional: without it maths isn't checked (the tests'
   * stand-in). If it can't be read, throw: a maths game isn't started or saved on a guess.
   */
  mathsSwitch?(player: string): Promise<MathsSwitch>;
  /**
   * Is the class's "Non-maths games" switch on (chess, checkers, 101, Power Clash)? Optional: without it nothing is checked
   * (the tests' stand-in). Only an answer of false stops a game; if the switch can't be read the game goes ahead, as on the
   * website (a broken connection must never lock a class out).
   */
  nonMathsGames?(player: string): Promise<boolean>;
  /** Signs some text with a key only the server has (an HMAC), as URL-safe base64. Null if there's no key. */
  stamp(text: string): Promise<string | null>;
  /** Did the `literacy` function give this player this receipt (../_shared/literacyTokens.ts)? */
  receiptGood?(player: string, receipt: unknown): Promise<boolean>;
  /** The time now, in seconds. */
  nowSeconds?(): number;
  /** Random hex for new seeds. */
  randomHex?(bytes: number): string;
}

export interface GameRow {
  player: string;
  game: 'chess' | 'checkers';
  bot_level: string;
  player_side: string;
  moves: string[];
  result: string;
  reason: string;
  player_moves: number;
  counts_for_points: boolean;
}

export interface SpaceRow extends Omit<GameRow, 'game'> {
  /** The seed, setup and what happened, kept so the game can be checked again. */
  space: {
    seed: string;
    board: SpaceGameReport['board'];
    settings: SpaceGameReport['settings'];
    bots: number;
    place: number | null;
    rockets: number;
    stats: SpaceStats;
  };
}

export interface Card101Row extends Omit<GameRow, 'game'> {
  /** The seed, setup and what happened, kept so the game can be checked again. */
  card101: {
    seed: string;
    settings: Card101GameReport['settings'];
    bots: number;
    place: number | null;
    players: number;
    rounds: number;
    total: number;
    stats: Card101Stats;
  };
}

export interface PowerClashRow extends Omit<GameRow, 'game'> {
  /** The seed, setup and what happened, kept so the game can be checked again. */
  power_clash: {
    seed: string;
    side: PowerClashGameReport['side'];
    loadouts: PowerClashGameReport['loadouts'];
    chaos: boolean;
    roundsWon: number;
    roundsLost: number;
    roundsDrawn: number;
    stats: JudgedPowerClashGame['stats'];
  };
}

export async function handleSaveBotGame(request: Request, services: Services): Promise<Response> {
  const cors = corsHeaders(request.headers.get('Origin'));
  const reply = (status: number, body: object) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });

  const token = bearerToken(request);
  const player = token ? await services.userIdFor(token) : null;
  if (!player) return reply(401, { error: 'Please sign in again.' });

  const body = await readJsonBody(request);
  const asked = body as { game?: unknown; start?: unknown; maths?: unknown } | null;
  // Chess, checkers, 101 and Power Clash (starting or saving) wait for the class's Non-maths games switch. Wormholes is a maths game.
  if (asked?.game !== 'space' && !(await nonMathsOpen(services, player))) {
    console.warn('save-bot-game: refused a game (non-maths games are off)');
    return reply(403, { error: NON_MATHS_OFF });
  }
  if ((asked?.game === 'space' || asked?.game === '101' || asked?.game === 'power-clash') && asked.start === true) {
    // A new maths game can't start while the teacher has maths switched off.
    if (asked.game === 'space' && asked.maths === true && !(await mathsAllowed(services, player))) return reply(403, { error: MATHS_OFF });
    // A new seed for a Wormholes & Black Holes, 101 or Power Clash game, stamped for this student and this game.
    const seed = makeSeed(now(services), (services.randomHex ?? randomHex)(12));
    const stampFor = asked.game === 'space' ? stampText : asked.game === '101' ? card101StampText : powerClashStampText;
    const stamp = await services.stamp(stampFor(player, seed));
    if (!stamp) return reply(500, { error: "The game couldn't start." });
    return reply(200, { seed, stamp });
  }
  if (asked?.game === 'space') return saveSpaceGame(player, body, services, reply);
  if (asked?.game === '101') return save101Game(player, body, services, reply);
  if (asked?.game === 'power-clash') return savePowerClashGame(player, body, services, reply);

  const checked = check(body);
  if (!checked) return reply(400, { error: "That game couldn't be read." });
  const { game: gameName, report, judged } = checked;

  // Logs say what was wrong with the game, never who sent it.
  if (!judged.ok) {
    console.warn(`save-bot-game: refused a game (${judged.problem})`);
    return reply(400, { error: "That game couldn't be checked." });
  }

  const { game } = judged;
  const saved = await services.record({
    player,
    game: gameName,
    bot_level: game.level,
    player_side: report.studentColour,
    moves: report.moves,
    result: game.outcome,
    reason: game.reason,
    player_moves: game.studentMoves,
    counts_for_points: game.countsForPoints,
  });
  if (saved === 'too-many') return reply(429, { error: TOO_MANY });
  if (saved !== 'saved') return reply(500, { error: "The game couldn't be saved." });

  return reply(200, { result: game.outcome, reason: game.reason, countsForPoints: game.countsForPoints });
}

const MATHS_OFF = 'Your teacher has switched Mission Control maths off, so this game couldn’t be saved.';

/** False when the teacher has maths switched off (or the switch can't be read). */
async function mathsAllowed(services: Services, player: string): Promise<boolean> {
  if (!services.mathsSwitch) return true;
  return (await services.mathsSwitch(player).catch(() => 'off' as const)) !== 'off';
}

const NON_MATHS_OFF = 'Your teacher has switched these games off for now.';

/** False only when the teacher has Non-maths games switched off. */
async function nonMathsOpen(services: Services, player: string): Promise<boolean> {
  if (!services.nonMathsGames) return true;
  return services.nonMathsGames(player).catch(() => true);
}

const TOO_MANY = "That's a lot of games today! Have a break and come back tomorrow.";

async function saveSpaceGame(
  player: string,
  body: unknown,
  services: Services,
  reply: (status: number, body: object) => Response,
): Promise<Response> {
  const report = parseSpaceReport(body);
  if (!report) return reply(400, { error: "That game couldn't be read." });
  const expected = await services.stamp(stampText(player, report.seed));
  const problem = seedProblem(report.seed, now(services)) ?? (expected && sameText(expected, report.stamp) ? null : 'bad stamp');
  const real = await Promise.all((report.answers ?? []).map((a) => a.receipt === undefined || (services.receiptGood?.(player, a.receipt) ?? false)));
  const judged = problem || !real.every(Boolean) ? { ok: false as const, problem: problem ?? 'bad receipt' } : judgeSpaceGame(report);
  if (!judged.ok) {
    console.warn(`save-bot-game: refused a space game (${judged.problem})`);
    return reply(400, { error: "That game couldn't be checked." });
  }
  const { game } = judged;
  if (report.settings.maths && !(await mathsAllowed(services, player))) {
    console.warn('save-bot-game: refused a maths game (maths is off)');
    return reply(403, { error: MATHS_OFF });
  }
  const saved = await services.recordSpace({
    player,
    bot_level: report.level,
    player_side: game.playerSide,
    moves: report.actions,
    result: game.outcome,
    reason: game.reason,
    player_moves: game.studentTurns,
    counts_for_points: game.countsForPoints,
    space: {
      seed: report.seed,
      board: report.board,
      settings: report.settings,
      bots: report.bots,
      place: game.place,
      rockets: game.rockets,
      stats: game.stats,
    },
  });
  if (saved === 'too-many') return reply(429, { error: TOO_MANY });
  if (saved !== 'saved') return reply(500, { error: "The game couldn't be saved." });
  if (game.answers.length > 0 && services.recordAnswers) {
    // One batch per game and pack (from its seed), so a game sent twice adds its answers once.
    // Answers from a maths focus can belong to other packs (early facts, adding, division); each pack keeps its own records.
    // The game is saved either way: losing a few answers is better than losing the game.
    for (const [pack, answers] of groupByPack(game.answers)) {
      const batch = await batchIdFor(pack === 'times-tables' ? `space:${report.seed}` : `space:${report.seed}:${pack}`);
      await services.recordAnswers(player, batch, answers, pack).catch(() => {
        console.error('save-bot-game: maths answers not recorded');
      });
    }
  }
  return reply(200, { result: game.outcome, reason: game.reason, place: game.place, countsForPoints: game.countsForPoints });
}

/** A UUID made from some text (the same text always gives the same id). */
export async function batchIdFor(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  const hex = Array.from(hash.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

async function save101Game(
  player: string,
  body: unknown,
  services: Services,
  reply: (status: number, body: object) => Response,
): Promise<Response> {
  const report = parseCard101Report(body);
  if (!report) return reply(400, { error: "That game couldn't be read." });
  const expected = await services.stamp(card101StampText(player, report.seed));
  const problem = seedProblem(report.seed, now(services)) ?? (expected && sameText(expected, report.stamp) ? null : 'bad stamp');
  const judged = problem ? { ok: false as const, problem } : judgeCard101Game(report);
  if (!judged.ok) {
    console.warn(`save-bot-game: refused a 101 game (${judged.problem})`);
    return reply(400, { error: "That game couldn't be checked." });
  }
  const { game } = judged;
  const saved = await services.record101({
    player,
    bot_level: report.level,
    player_side: 'first',
    moves: report.actions,
    result: game.outcome,
    reason: game.reason,
    player_moves: game.studentTurns,
    counts_for_points: game.countsForPoints,
    card101: {
      seed: report.seed,
      settings: report.settings,
      bots: report.bots,
      place: game.place,
      players: game.players,
      rounds: game.rounds,
      total: game.total,
      stats: game.stats,
    },
  });
  if (saved === 'too-many') return reply(429, { error: TOO_MANY });
  if (saved !== 'saved') return reply(500, { error: "The game couldn't be saved." });
  return reply(200, { result: game.outcome, reason: game.reason, place: game.place, countsForPoints: game.countsForPoints });
}

async function savePowerClashGame(
  player: string,
  body: unknown,
  services: Services,
  reply: (status: number, body: object) => Response,
): Promise<Response> {
  const report = parsePowerClashReport(body);
  if (!report) return reply(400, { error: "That game couldn't be read." });
  const expected = await services.stamp(powerClashStampText(player, report.seed));
  const problem = seedProblem(report.seed, now(services)) ?? (expected && sameText(expected, report.stamp) ? null : 'bad stamp');
  const judged = problem ? { ok: false as const, problem } : judgePowerClashGame(report);
  if (!judged.ok) {
    console.warn(`save-bot-game: refused a Power Clash game (${judged.problem})`);
    return reply(400, { error: "That game couldn't be checked." });
  }
  const { game } = judged;
  const saved = await services.recordPowerClash({
    player,
    bot_level: report.level,
    player_side: report.side.toLowerCase(),
    moves: report.actions,
    result: game.outcome,
    reason: game.reason,
    player_moves: game.studentMoves,
    counts_for_points: game.countsForPoints,
    power_clash: {
      seed: report.seed,
      side: report.side,
      loadouts: report.loadouts,
      chaos: report.chaos,
      roundsWon: game.roundsWon,
      roundsLost: game.roundsLost,
      roundsDrawn: game.roundsDrawn,
      stats: game.stats,
    },
  });
  if (saved === 'too-many') return reply(429, { error: TOO_MANY });
  if (saved !== 'saved') return reply(500, { error: "The game couldn't be saved." });
  return reply(200, { result: game.outcome, reason: game.reason, countsForPoints: game.countsForPoints });
}

const now = (services: Services) => Math.floor(services.nowSeconds?.() ?? Date.now() / 1000);

function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares two stamps without stopping at the first difference, so timing gives nothing away. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Reads and judges a report. Reports without a "game" are chess: that's what the website
 * sent before checkers existed.
 */
function check(body: unknown) {
  const game = (body as { game?: unknown } | null)?.game ?? 'chess';
  if (game === 'chess') {
    const report = parseReport(body);
    return report && { game: 'chess' as const, report, judged: judgeBotGame(report) };
  }
  if (game === 'checkers') {
    const report = parseCheckersReport(body);
    return report && { game: 'checkers' as const, report, judged: judgeCheckersGame(report) };
  }
  return null;
}
