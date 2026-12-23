/**
 * Deciding the result of a checkers game against a bot. The website uses this to show the
 * result straight away, and the save-bot-game server function runs the very same code
 * before saving, so a student can't send in a pretend win.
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
import { applyMove, boardResult, findMove, legalMoves, replay, startPosition, type CheckersMove, type Colour, type Position, type RuleEnding } from './rules';

export type Reason = RuleEnding | 'resigned' | 'abandoned';

export interface CheckersGameReport {
  level: BotLevel;
  studentColour: Colour;
  moves: string[];
  ending: ClaimedEnding;
}

export interface JudgedCheckersGame {
  outcome: Outcome;
  reason: Reason;
  /** How many moves the student made. */
  studentMoves: number;
  /** False for abandoned or very short games: they're recorded but earn nothing. */
  countsForPoints: boolean;
  /** The bot level the game is saved as: lower than the report's when the bot's moves weren't that bot's (see `playedLevel`). */
  level: BotLevel;
}

export type CheckersJudgement = { ok: true; game: JudgedCheckersGame } | { ok: false; problem: string };

/** Checks the shape of a report that came from outside (e.g. the browser). */
export function parseCheckersReport(input: unknown): CheckersGameReport | null {
  if (typeof input !== 'object' || input === null) return null;
  const r = input as Record<string, unknown>;
  if (!isBotLevelId(r.level)) return null;
  if (r.studentColour !== 'red' && r.studentColour !== 'white') return null;
  if (!isClaimedEnding(r.ending) || !isMoveList(r.moves)) return null;
  return { level: r.level, studentColour: r.studentColour, moves: r.moves, ending: r.ending };
}

export function studentMoveCount(moves: readonly unknown[], studentColour: Colour): number {
  // Red makes moves 1, 3, 5...; White makes 2, 4, 6...
  return studentColour === 'red' ? Math.ceil(moves.length / 2) : Math.floor(moves.length / 2);
}

/** The most pieces the side to move can win by jumping, each side taking the best jump until there are none. */
function jumpGain(position: Position, deep = 6): number {
  const moves = legalMoves(position);
  // Jumping is a must, so with a jump on the board every move is one.
  if (deep === 0 || !moves.length || !moves[0].captures.length) return 0;
  return Math.max(...moves.map((m) => m.captures.length - jumpGain(applyMove(position, m), deep - 1)));
}

/** What the student gains straight away after this bot move, less what the move itself took. A lost game is the whole board. */
function costOf(position: Position, move: CheckersMove): number {
  const after = applyMove(position, move);
  if (legalMoves(after).some((reply) => boardResult(applyMove(after, reply))?.winner === after.turn)) return 12;
  return jumpGain(after) - move.captures.length;
}

/** This many gifts in one game, and it wasn't the Medium bot. */
const GIFTS = 3;

/**
 * The level a won game was really played at. The browser sends the bot's moves too, so a made-up game could have the Medium
 * bot give its pieces away. The real one looks at least 6 moves ahead, so it never hands over the game, or 2 pieces for nothing
 * time after time, when another move wouldn't. A game where it does is saved as Very Easy.
 */
export function playedLevel(report: CheckersGameReport): BotLevel {
  if (report.level !== 'medium') return report.level;
  let position = startPosition();
  let gifts = 0;
  for (const notation of report.moves) {
    const move = findMove(position, notation);
    if (!move) break;
    if (position.turn !== report.studentColour) {
      const cost = costOf(position, move);
      if (cost >= 2) {
        const best = Math.min(...legalMoves(position).map((m) => costOf(position, m)));
        if (cost === 12 && best < 12) return 'very-easy';
        if (cost - best >= 2 && ++gifts >= GIFTS) return 'very-easy';
      }
    }
    position = applyMove(position, move);
  }
  return report.level;
}

export function judgeCheckersGame(report: CheckersGameReport): CheckersJudgement {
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
