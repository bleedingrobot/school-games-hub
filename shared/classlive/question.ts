/**
 * When a Class Live pupil's open question box closes by itself (shared code item 2, docs/plans/shared-code-dec/PLAN.md).
 *
 * On 2 Dec 2026 Glitches pupils were left with a question open and no way out (#1114): no box, no buttons, a robot that
 * couldn't move until a reload. The same can happen in any pad that keeps a question open after its reason has gone, after
 * the round stops, or after the server refuses the answer. Every pad's box follows these rules (src/games/classlive/
 * liveQuestion.ts):
 * - it closes quietly when the round or game stops;
 * - an answer being marked or showing right/wrong is left alone: the box's own Done closes it;
 * - it closes with a line after QUESTION_WAIT_MS unanswered;
 * - it closes when what it was asked for has gone (with the pad's own line, or quietly);
 * - a refused answer closes it, unless the server was only busy (503) or it was too soon: those are worth trying again.
 */

/** Longest a question waits for an answer before the device closes it, so a pupil can never be stuck behind one. */
export const QUESTION_WAIT_MS = 90_000;
export const TIMED_OUT = 'That question timed out. Ask again when you are ready.';

/** Whether an open question box should close now, and the line to say if so: null keeps it, '' closes it quietly. */
export function closeQuestionNow(o: { live: boolean; marking: boolean; openMs: number; wanted: boolean; goneLine?: string }): string | null {
  if (!o.live) return '';
  if (o.marking) return null;
  if (o.openMs > QUESTION_WAIT_MS) return TIMED_OUT;
  if (o.wanted) return null;
  return o.goneLine ?? '';
}

/** Whether a refused answer is worth sending again with the box left open (a busy server, or too soon). */
export const answerAgainAfter = (status: number, reason?: string): boolean => status === 503 || reason === 'too_soon';
