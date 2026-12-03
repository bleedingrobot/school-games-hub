/**
 * One way for every Class Live pad to hold its question box (shared code item 2, docs/plans/shared-code-dec/PLAN.md).
 * The rules for when a box closes by itself are in shared/classlive/question.ts; this keeps the box's state and applies
 * them, so no pad can leave a pupil stuck behind a question (as Glitches did before #1114).
 *
 *   const asked = useLiveQuestion<Purpose>({ toast, live, wanted: (p) => ..., goneLine: (p) => ... });
 *   asked.start(question, purpose)          when the server hands a question out
 *   asked.marking(true) / throw asked.refused(...)   around sending the answer
 *   asked.close()                           in the box's onDone
 *   <QuestionModal ... {...asked.walkAway} />  a Walk away button on the box
 */
import { useEffect, useRef, useState } from 'react';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { answerAgainAfter, closeQuestionNow } from '../../../shared/classlive/question';

type Open<P> = { question: PublicQuestion; purpose: P | null; at: number };

export function useLiveQuestion<P = null>(o: {
  /** Shows a line on the pad. */
  toast: (line: string) => void;
  /** The round or game is running; when it stops the box closes quietly. */
  live: boolean;
  /** Whether what the question was asked for is still there (checked every render). Default: always. */
  wanted?: (purpose: P | null) => boolean;
  /** The line to say when it has gone; none closes quietly. */
  goneLine?: (purpose: P | null) => string | undefined;
  /**
   * When what it was asked for goes, close at once even if a right/wrong is still showing (the default: the pupil needs
   * the joystick now, e.g. the music stopped or the next run began). False leaves an answered box for its own Done.
   */
  goneNow?: boolean;
  /** Called whenever the box closes (its Done, Walk away, or by itself). */
  onClosed?: () => void;
}) {
  const [open, setOpen] = useState<Open<P> | null>(null);
  const marking = useRef(false);
  const toast = useRef(o.toast);
  toast.current = o.toast;
  const onClosed = useRef(o.onClosed);
  onClosed.current = o.onClosed;

  const close = (line?: string) => {
    marking.current = false;
    setOpen(null);
    onClosed.current?.();
    if (line) toast.current(line);
  };
  // Checked after every render (so `wanted` may read values the pad works out further down).
  useEffect(() => {
    if (!open) return;
    const wanted = o.wanted ? o.wanted(open.purpose) : true;
    const goneLine = o.goneLine?.(open.purpose);
    if (!wanted && o.goneNow !== false) return close(goneLine);
    const line = closeQuestionNow({ live: o.live, marking: marking.current, openMs: Date.now() - open.at, wanted, goneLine });
    if (line !== null) close(line || undefined);
  });
  // The pads draw every frame while a game runs, but not in every state: look again each few seconds so the time limit
  // closes the box even on a still screen.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 5000);
    return () => window.clearInterval(id);
  }, [open]);

  return {
    question: open?.question ?? null,
    purpose: open?.purpose ?? null,
    /** A question arrived from the server. */
    start: (question: PublicQuestion, purpose: P | null = null) => {
      marking.current = false;
      setOpen({ question, purpose, at: Date.now() });
    },
    /** Closes the box (and says `line`, if given). */
    close,
    /** True while an answer is on its way or its right/wrong is showing: the box is then left for its own Done. */
    marking: (on: boolean) => {
      marking.current = on;
    },
    /**
     * The server refused the answer: closes the box (saying why) unless it was only busy or too soon, and returns the
     * error for the box to show. Use as `throw asked.refused(status, reason, error)`.
     */
    refused: (status: number, reason: string | undefined, error: string | undefined): Error => {
      const said = error ?? 'Try again.';
      if (answerAgainAfter(status, reason)) marking.current = false;
      else window.setTimeout(() => close(said), 0);
      return new Error(said);
    },
    /** Spread onto the QuestionModal: a Walk away button that closes the box without spending a skip. */
    walkAway: { onClose: () => close(), closeIsSkip: false, closeLabel: 'Walk away' } as const,
  };
}
