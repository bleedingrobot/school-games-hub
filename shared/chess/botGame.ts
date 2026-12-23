/**
 * Deciding the result of a game against a bot. The website uses this to show the result
 * straight away, and the server runs the very same code before saving, so a student
 * can't send in a pretend win.
 */
import {
  isBotLevelId,
  isClaimedEnding,
  isMoveList,
  MAX_PLIES,
  MIN_MOVES_TO_COUNT,
  type BotLevel,
  type ClaimedEnding,
  type Outcome,
} from '../botGame';
import { Chess, colourOf, legalUciMoves, playUci, replay, type Colour, type RuleEnding } from './rules';

export { BOT_LEVEL_IDS, MAX_PLIES, MIN_MOVES_TO_COUNT } from '../botGame';
export type { BotLevel, ClaimedEnding, Outcome } from '../botGame';

export type Reason = RuleEnding | 'resigned' | 'abandoned';

export interface BotGameReport {
  level: BotLevel;
  studentColour: Colour;
  moves: string[];
  ending: ClaimedEnding;
}

export interface JudgedGame {
  outcome: Outcome;
  reason: Reason;
  /** How many moves the student made. */
  studentMoves: number;
  /** False for abandoned or very short games: they're recorded but earn nothing. */
  countsForPoints: boolean;
  /** The bot level the game is saved as: lower than the report's when the bot's moves weren't that bot's (see `playedLevel`). */
  level: BotLevel;
}

export type Judgement = { ok: true; game: JudgedGame } | { ok: false; problem: string };

/** Checks the shape of a report that came from outside (e.g. the browser). */
export function parseReport(input: unknown): BotGameReport | null {
  if (typeof input !== 'object' || input === null) return null;
  const r = input as Record<string, unknown>;
  if (!isBotLevelId(r.level)) return null;
  if (r.studentColour !== 'white' && r.studentColour !== 'black') return null;
  if (!isClaimedEnding(r.ending) || !isMoveList(r.moves)) return null;
  return { level: r.level, studentColour: r.studentColour, moves: r.moves, ending: r.ending };
}

export function studentMoveCount(moves: readonly unknown[], studentColour: Colour): number {
  // White makes moves 1, 3, 5...; black makes 2, 4, 6...
  return studentColour === 'white' ? Math.ceil(moves.length / 2) : Math.floor(moves.length / 2);
}

/** Can the side to move checkmate at once? */
function mateInOne(chess: Chess): boolean {
  // Checkmate is written with a # at the end.
  return chess.moves().some((m) => m.endsWith('#'));
}

const WORTH: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
/** A queen or more down. */
const FAR_BEHIND = 9;

/** How many points of pieces the side to move is behind. */
function behind(chess: Chess): number {
  const me = chess.turn();
  return chess.board().flat().reduce((sum, p) => sum + (p ? WORTH[p.type] * (p.color === me ? -1 : 1) : 0), 0);
}

/**
 * The level a won game was really played at. The browser sends the bot's moves too, so a made-up game could have the Medium
 * bot walk into checkmate. The real one looks 8 moves ahead and never lets the student mate at once when another move stops it, so
 * a game where it does is saved as Very Easy. That is also right for a game where the chess engine broke and the page fell back
 * to random moves. Easy plays a random move now and then, so it can't be told apart and keeps its level.
 */
export function playedLevel(report: BotGameReport): BotLevel {
  if (report.level !== 'medium') return report.level;
  const chess = new Chess();
  for (const move of report.moves) {
    const botMoves = colourOf(chess.turn()) !== report.studentColour;
    const before = botMoves ? legalUciMoves(chess) : [];
    playUci(chess, move);
    if (!botMoves || chess.isGameOver() || !mateInOne(chess)) continue;
    chess.undo();
    const safe = before.filter((other) => {
      playUci(chess, other);
      const stops = !mateInOne(chess);
      chess.undo();
      return stops;
    }).length;
    // Being hunted down for real, the bot may pick any of its losing moves: so only when most moves stop it, and it isn't far behind.
    if (safe * 2 >= before.length && behind(chess) < FAR_BEHIND) return 'very-easy';
    playUci(chess, move);
  }
  return report.level;
}

export function judgeBotGame(report: BotGameReport): Judgement {
  if (report.moves.length > MAX_PLIES) return { ok: false, problem: 'too many moves' };
  const replayed = replay(report.moves);
  if (!replayed.ok) return { ok: false, problem: `illegal move at ${replayed.badMoveIndex + 1}` };

  const studentMoves = studentMoveCount(report.moves, report.studentColour);
  const longEnough = studentMoves >= MIN_MOVES_TO_COUNT;

  if (replayed.result) {
    // The board says the game is over, whatever the browser claimed.
    const { ending, winner } = replayed.result;
    const outcome: Outcome = winner === null ? 'drawn' : winner === report.studentColour ? 'won' : 'lost';
    return { ok: true, game: { outcome, reason: ending, studentMoves, countsForPoints: longEnough, level: outcome === 'won' ? playedLevel(report) : report.level } };
  }

  // Not over on the board, so the student must have resigned or left. Both are losses.
  if (report.ending === 'finished') return { ok: false, problem: 'the game is not over' };
  return {
    ok: true,
    game: {
      outcome: 'lost',
      reason: report.ending,
      studentMoves,
      countsForPoints: report.ending === 'resigned' && longEnough,
      level: report.level,
    },
  };
}
