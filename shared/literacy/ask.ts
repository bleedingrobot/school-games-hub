/** What the `literacy` function and the games that ask in the browser say to each other (supabase/functions/literacy/handler.ts). */
import type { PublicQuestion } from '../maths/serverQuestions';
import type { LiteracyEnd } from './show';

export interface AskedQuestion extends PublicQuestion {
  /** The answer, sealed: only the server can open it. */
  token: string;
}

export interface MarkReply {
  correct: boolean;
  answer: number;
  /** After a wrong answer: the answer and why. */
  end?: LiteracyEnd;
  /** Shows a checked save how this answer went. */
  receipt: string;
}

/** What a receipt says. The server checks its stamp before a save is looked at (`receipts`, _shared/literacyTokens.ts). */
export const receiptRight = (receipt: string): boolean => receipt.split('.')[1] === '1';
/** A receipt's question, so a save can't use one answer twice. */
export const receiptId = (receipt: string): string => receipt.split('.')[0];
